#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { copyFile } from './build-targets.mjs';

const root = path.resolve(import.meta.dirname, '..');
const distRoot = path.join(root, 'dist');

const VALID_ACTIONS = new Set(['install', 'update', 'uninstall']);
const TARGET_CHOICES = [
  { id: 'antigravity', label: 'Google Antigravity (IDE & agy CLI)' },
  { id: 'opencode', label: 'OpenCode' },
  { id: 'pi', label: 'Pi (pi.dev)' },
  { id: 'vscode', label: 'VS Code & GitHub Copilot' },
  { id: 'codex', label: 'OpenAI Codex (CLI & App)' },
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'cursor', label: 'Cursor' },
  { id: 'windsurf', label: 'Windsurf' },
  { id: 'gemini-cli', label: 'Gemini CLI' },
  { id: 'cline', label: 'Cline' },
  { id: 'roo-code', label: 'Roo Code' },
  { id: 'agents', label: 'Universal AGENTS.md (Kiro, Junie, Amp, Goose, Trae, Droid, Crush)' },
];
const ALL_TARGETS = TARGET_CHOICES.map((c) => c.id);
const VALID_TARGETS = [...ALL_TARGETS, 'copilot', 'all'];
const START_MARK = '<!-- fmstack:start -->';
const END_MARK = '<!-- fmstack:end -->';

function parseArgs(argv) {
  const args = argv.slice(2);
  let action = 'install';
  let actionSet = false;
  let target = null;
  let projectDir = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--project' || arg === '-p') {
      projectDir = args[++i];
      if (!projectDir) throw new Error('Missing directory after --project');
    } else if (arg === '--help' || arg === '-h') {
      return { help: true };
    } else if (!actionSet && !target && VALID_ACTIONS.has(arg.toLowerCase())) {
      action = arg.toLowerCase();
      actionSet = true;
    } else if (!target) {
      target = arg.toLowerCase();
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return { action, target, projectDir: projectDir ? path.resolve(projectDir) : null };
}

function replaceDir(src, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true, force: true });
}

function syncDirEntries(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    const srcEntry = path.join(src, entry);
    const destEntry = path.join(dest, entry);
    if (fs.statSync(srcEntry).isDirectory()) replaceDir(srcEntry, destEntry);
    else fs.copyFileSync(srcEntry, destEntry);
  }
}

function removeDirEntries(src, dest) {
  if (!fs.existsSync(dest)) return;
  for (const entry of fs.readdirSync(src)) {
    fs.rmSync(path.join(dest, entry), { recursive: true, force: true });
  }
  if (fs.readdirSync(dest).length === 0) fs.rmdirSync(dest);
}

function stripFmstackBlock(content) {
  const marked = new RegExp(`\\n?${START_MARK}[\\s\\S]*?${END_MARK}\\n?`, 'g');
  let cleaned = content.replace(marked, '\n');
  cleaned = cleaned.replace(/\n?# fmstack \([\s\S]*$/m, '');
  return cleaned.trim();
}

function mergeInstructionFile(srcFile, destFile) {
  const incoming = `${START_MARK}\n${fs.readFileSync(srcFile, 'utf8').trim()}\n${END_MARK}`;
  fs.mkdirSync(path.dirname(destFile), { recursive: true });

  if (!fs.existsSync(destFile)) {
    fs.writeFileSync(destFile, `${incoming}\n`, 'utf8');
    return;
  }

  const base = stripFmstackBlock(fs.readFileSync(destFile, 'utf8'));
  const next = base ? `${base}\n\n${incoming}\n` : `${incoming}\n`;
  fs.writeFileSync(destFile, next, 'utf8');
}

function unmergeInstructionFile(destFile) {
  if (!fs.existsSync(destFile)) return;
  const remaining = stripFmstackBlock(fs.readFileSync(destFile, 'utf8'));
  if (!remaining) fs.rmSync(destFile, { force: true });
  else fs.writeFileSync(destFile, `${remaining}\n`, 'utf8');
}

function buildInstallPlan(target, projectDir) {
  const home = os.homedir();
  const normalized = target === 'copilot' ? 'vscode' : target;
  const bundle = path.join(distRoot, normalized, 'fmstack');

  const plans = {
    antigravity: projectDir
      ? {
          bundle,
          entries: [
            { kind: 'shared-dir', src: 'skills', dest: path.join(projectDir, '.agents', 'skills') },
            { kind: 'file', src: 'docs/harness/antigravity.md', dest: path.join(projectDir, 'docs', 'harness', 'antigravity.md') },
          ],
          merges: [['rules/AGENTS.md', path.join(projectDir, 'AGENTS.md')]],
          next: `Open ${projectDir} in Antigravity IDE or run \`agy\` there and invoke /fm-mode.`,
        }
      : {
          bundle,
          entries: [{ kind: 'owned-dir', src: '.', dest: path.join(home, '.gemini', 'config', 'plugins', 'fmstack') }],
          merges: [],
          next: 'Restart or reload Antigravity IDE / `agy` CLI, then invoke /fm-mode.',
        },
    opencode: (() => {
      const dest = projectDir ?? path.join(home, '.config', 'opencode');
      const sub = projectDir ? '.opencode' : '';
      return {
        bundle,
        entries: [
          { kind: 'shared-dir', src: '.opencode/skills', dest: path.join(dest, sub, 'skills') },
          { kind: 'shared-dir', src: '.opencode/agents', dest: path.join(dest, sub, 'agents') },
          { kind: 'file', src: 'docs/harness/opencode.md', dest: path.join(dest, 'docs', 'harness', 'opencode.md') },
        ],
        merges: [['AGENTS.md', path.join(dest, 'AGENTS.md')]],
        next: `Run \`opencode\`${projectDir ? ` in ${projectDir}` : ''} and ask it to follow \`fm-mode\`.`,
      };
    })(),
    pi: (() => {
      const dest = projectDir ?? path.join(home, '.pi', 'agent');
      const sub = projectDir ? '.pi' : '';
      return {
        bundle,
        entries: [
          { kind: 'shared-dir', src: '.pi/skills', dest: path.join(dest, sub, 'skills') },
          { kind: 'shared-dir', src: '.pi/agents', dest: path.join(dest, sub, 'agents') },
          { kind: 'file', src: 'docs/harness/pi.md', dest: path.join(dest, 'docs', 'harness', 'pi.md') },
        ],
        merges: [['AGENTS.md', path.join(dest, 'AGENTS.md')]],
        next: `Run \`pi\`${projectDir ? ` in ${projectDir}` : ''} and invoke \`/skill:fm-mode\` (or ask it to follow \`fm-mode\`).`,
      };
    })(),
    vscode: (() => {
      const dest = projectDir ? path.join(projectDir, '.github') : path.join(home, '.copilot');
      const docsDest = projectDir ?? dest;
      return {
        bundle,
        entries: [
          { kind: 'shared-dir', src: '.github/skills', dest: path.join(dest, 'skills') },
          { kind: 'shared-dir', src: '.github/agents', dest: path.join(dest, 'agents') },
          { kind: 'file', src: 'docs/harness/vscode.md', dest: path.join(docsDest, 'docs', 'harness', 'vscode.md') },
        ],
        merges: [['.github/copilot-instructions.md', path.join(dest, 'copilot-instructions.md')]],
        next: projectDir
          ? `Open ${projectDir} in VS Code Copilot or run \`copilot\` there.`
          : 'Run `copilot` CLI (or pass `--project <dir>` for VS Code `.github/`).',
      };
    })(),
    codex: (() => {
      const dest = projectDir ?? path.join(home, '.codex');
      const skillsDest = projectDir ? path.join(dest, '.agents', 'skills') : path.join(dest, 'skills');
      return {
        bundle,
        entries: [
          { kind: 'shared-dir', src: '.agents/skills', dest: skillsDest },
          { kind: 'shared-dir', src: 'agents', dest: path.join(dest, 'agents') },
          { kind: 'file', src: 'docs/harness/codex.md', dest: path.join(dest, 'docs', 'harness', 'codex.md') },
        ],
        merges: [['AGENTS.md', path.join(dest, 'AGENTS.md')]],
        next: `Run \`codex\`${projectDir ? ` in ${projectDir}` : ''} and ask it to use \`fm-mode\`.`,
      };
    })(),
    'claude-code': (() => {
      const dest = projectDir ?? path.join(home, '.claude');
      return {
        bundle,
        entries: [
          { kind: 'shared-dir', src: 'skills', dest: path.join(dest, 'skills') },
          { kind: 'shared-dir', src: 'agents', dest: path.join(dest, 'agents') },
          { kind: 'file', src: 'docs/harness/claude-code.md', dest: path.join(dest, 'docs', 'harness', 'claude-code.md') },
        ],
        merges: [['CLAUDE.md', path.join(dest, 'CLAUDE.md')]],
        next: `Run \`claude\`${projectDir ? ` in ${projectDir}` : ''} and invoke \`/fm-mode\`.`,
      };
    })(),
  };

  const standardPlans = {
    cursor: [path.join(home, '.cursor'), '.cursor', 'Cursor'],
    windsurf: [path.join(home, '.codeium', 'windsurf'), '.windsurf', 'Windsurf'],
    'gemini-cli': [path.join(home, '.gemini'), '.gemini', 'Gemini CLI'],
    cline: [path.join(home, '.cline'), '.cline', 'Cline'],
    'roo-code': [path.join(home, '.roo'), '.roo', 'Roo Code'],
    agents: [path.join(home, '.agents'), '.agents', 'your agent tool'],
  };

  if (standardPlans[normalized]) {
    const [globalRoot, projectSub, label] = standardPlans[normalized];
    const dest = projectDir ? path.join(projectDir, projectSub) : globalRoot;
    const agentsDest = projectDir ? path.join(projectDir, 'AGENTS.md') : path.join(globalRoot, 'AGENTS.md');
    const skillsDest = normalized === 'agents' && !projectDir ? globalRoot : path.join(dest, 'skills');
    const entries = [{ kind: 'shared-dir', src: 'skills', dest: skillsDest }];
    if (normalized !== 'agents' || projectDir) {
      entries.push({ kind: 'shared-dir', src: 'agents', dest: path.join(dest, 'agents') });
    }
    return {
      bundle,
      entries,
      merges: [['AGENTS.md', agentsDest]],
      next: `Open ${projectDir ?? label} and invoke \`/fm-mode\`.`,
    };
  }

  return plans[normalized];
}

function applyPlan(action, name, plan, log = console.log) {
  if (action === 'uninstall') {
    for (const item of plan.entries) {
      const src = path.join(plan.bundle, item.src);
      if (item.kind === 'owned-dir') fs.rmSync(item.dest, { recursive: true, force: true });
      else if (item.kind === 'shared-dir' && fs.existsSync(src)) removeDirEntries(src, item.dest);
      else if (item.kind === 'file') fs.rmSync(item.dest, { force: true });
    }
    for (const [, dest] of plan.merges) {
      unmergeInstructionFile(dest);
    }
    log(`[${name}] ${getActionCopy(action).done} fmstack.`);
    return;
  }

  for (const item of plan.entries) {
    const src = path.join(plan.bundle, item.src);
    if (item.kind === 'owned-dir') replaceDir(src, item.dest);
    else if (item.kind === 'shared-dir') syncDirEntries(src, item.dest);
    else if (item.kind === 'file') copyFile(src, item.dest);
  }
  for (const [relSrc, dest] of plan.merges) {
    mergeInstructionFile(path.join(plan.bundle, relSrc), dest);
  }
  log(`[${name}] ${getActionCopy(action).done} -> ${plan.next}`);
}

function printUsage() {
  console.log('Usage: fmstack [install|update|uninstall] [target] [--project <dir>]');
  console.log(`Targets: ${VALID_TARGETS.join(', ')}`);
}

export function reducePromptState(state, key, choices = TARGET_CHOICES) {
  if (!key || state.status !== 'active') return state;

  const { name, ctrl } = key;
  if ((ctrl && name === 'c') || name === 'escape' || name === 'q') {
    return { ...state, status: 'cancelled' };
  }
  if (name === 'return' || name === 'enter') {
    return { ...state, status: 'confirmed' };
  }

  const count = choices.length;
  if (count === 0) return state;

  if (name === 'up' || name === 'k') {
    return { ...state, cursor: (state.cursor - 1 + count) % count };
  }
  if (name === 'down' || name === 'j') {
    return { ...state, cursor: (state.cursor + 1) % count };
  }
  if (name === 'space') {
    const id = choices[state.cursor].id;
    const selected = new Set(state.selected);
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    return { ...state, selected };
  }
  if (name === 'a') {
    const selected =
      state.selected.size === count
        ? new Set()
        : new Set(choices.map((choice) => choice.id));
    return { ...state, selected };
  }

  return state;
}

export const ACTION_COPY = {
  install: {
    prompt: 'Select IDEs/CLIs to install fmstack:',
    preparing: 'Preparing installation bundles...',
    progress: 'Installing',
    done: 'Installed',
  },
  update: {
    prompt: 'Select IDEs/CLIs to update fmstack:',
    preparing: 'Preparing update bundles...',
    progress: 'Updating',
    done: 'Updated',
  },
  uninstall: {
    prompt: 'Select IDEs/CLIs to uninstall fmstack:',
    preparing: 'Preparing uninstall manifest...',
    progress: 'Uninstalling',
    done: 'Uninstalled',
  },
};

export function getActionCopy(action) {
  return ACTION_COPY[action] ?? ACTION_COPY.install;
}

export const LOADING_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

export function formatLoadingLine(frameIndex, message, style, detail = '') {
  const frame = LOADING_FRAMES[((frameIndex % LOADING_FRAMES.length) + LOADING_FRAMES.length) % LOADING_FRAMES.length];
  const base = `  ${style.cyan(frame)} ${message}`;
  return detail ? `${base} ${style.dim(detail)}` : base;
}

export function formatOscProgress(mode, percent = 0) {
  if (mode === 'indeterminate') return '\x1b]9;4;3;0\x07';
  if (mode === 'progress') {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    return `\x1b]9;4;1;${clamped}\x07`;
  }
  if (mode === 'clear') return '\x1b]9;4;0;0\x07';
  return '';
}

export function createLoadingIndicator({ stream = process.stdout, useColor, intervalMs = 80 } = {}) {
  if (!stream.isTTY) {
    return {
      start() {},
      update() {},
      log(line) {
        stream.write(`${line}\n`);
      },
      stop() {},
    };
  }

  const colorEnabled = useColor ?? !process.env.NO_COLOR;
  const style = createStyler(Boolean(colorEnabled));
  let frameIndex = 0;
  let message = '';
  let detail = '';
  let timer = null;
  let active = false;

  const render = () => {
    const line = formatLoadingLine(frameIndex, message, style, detail);
    stream.write(`\r\x1b[2K${line}`);
  };

  return {
    start(nextMessage, nextDetail = '') {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      frameIndex = 0;
      message = nextMessage;
      detail = nextDetail;
      active = true;
      stream.write('\x1b[?25l');
      stream.write(formatOscProgress('indeterminate'));
      render();
      timer = setInterval(() => {
        frameIndex = (frameIndex + 1) % LOADING_FRAMES.length;
        render();
      }, intervalMs);
      timer.unref?.();
    },

    update(nextMessage, nextDetail = '', percent = null) {
      message = nextMessage;
      detail = nextDetail;
      if (percent !== null) {
        stream.write(formatOscProgress('progress', percent));
      }
      if (active) {
        render();
      }
    },

    log(text) {
      if (!active) {
        stream.write(`${text}\n`);
        return;
      }
      stream.write(`\r\x1b[2K${text}\n`);
      render();
    },

    stop() {
      if (!active) return;
      active = false;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      stream.write('\r\x1b[2K');
      stream.write(formatOscProgress('clear'));
      stream.write('\x1b[?25h');
    },
  };
}

function buildAllAsync() {
  const buildTargetsUrl = pathToFileURL(path.join(import.meta.dirname, 'build-targets.mjs')).href;
  const workerScript = `
    import { workerData } from 'node:worker_threads';
    const { buildAll } = await import(workerData.buildTargetsUrl);
    buildAll();
  `;
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerScript, {
      eval: true,
      workerData: { buildTargetsUrl },
    });
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`buildAll worker exited with code ${code}`));
    });
  });
}

function createStyler(enabled) {
  const wrap = (code) => (text) => (enabled ? `\x1b[${code}m${text}\x1b[0m` : text);
  return {
    bold: wrap('1'),
    dim: wrap('2'),
    green: wrap('32'),
    cyan: wrap('36'),
  };
}

function formatPromptLines(state, action, choices, style) {
  const lines = [getActionCopy(action).prompt, ''];

  choices.forEach((choice, i) => {
    const isCursor = i === state.cursor;
    const isSelected = state.selected.has(choice.id);
    const pointer = isCursor ? style.cyan('❯') : ' ';
    const box = isSelected ? style.green('[x]') : style.dim('[ ]');
    const idText = isCursor ? style.bold(choice.id.padEnd(13)) : choice.id.padEnd(13);
    lines.push(`  ${pointer} ${box} ${idText} ${choice.label}`);
  });

  lines.push('');
  lines.push(
    `  ${style.dim('[↑/↓] move  [Space] toggle  [a] all  [Enter] confirm  [Esc/q] cancel')}  (${state.selected.size} selected)`
  );
  return lines;
}

async function promptTargets(action = 'install') {
  const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
  const style = createStyler(useColor);
  let state = { cursor: 0, selected: new Set(), status: 'active' };
  let renderedLines = 0;

  const render = () => {
    if (renderedLines > 0) {
      process.stdout.write(`\x1b[${renderedLines}A`);
    }
    const lines = formatPromptLines(state, action, TARGET_CHOICES, style);
    for (const line of lines) {
      process.stdout.write(`\r\x1b[2K${line}\n`);
    }
    renderedLines = lines.length;
  };

  readline.emitKeypressEvents(process.stdin);
  const wasRaw = Boolean(process.stdin.isRaw);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdout.write('\x1b[?25l');

  try {
    render();
    await new Promise((resolve) => {
      const onKeypress = (_str, key) => {
        const next = reducePromptState(state, key, TARGET_CHOICES);
        if (next === state) return;
        state = next;
        if (state.status !== 'active') {
          process.stdin.off('keypress', onKeypress);
          resolve();
          return;
        }
        render();
      };
      process.stdin.on('keypress', onKeypress);
    });
  } finally {
    process.stdout.write('\x1b[?25h');
    process.stdin.setRawMode(wasRaw);
    process.stdin.pause();
  }

  if (state.status === 'cancelled' || state.selected.size === 0) return [];
  return TARGET_CHOICES.map((c) => c.id).filter((id) => state.selected.has(id));
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  try {
    const parsed = parseArgs(process.argv);
    if (parsed.help) {
      printUsage();
      process.exit(0);
    }

    let targets;
    if (!parsed.target) {
      if (!process.stdin.isTTY || !process.stdout.isTTY) {
        printUsage();
        process.exit(1);
      }
      targets = await promptTargets(parsed.action);
      if (targets.length === 0) {
        console.log('Cancelled.');
        process.exit(0);
      }
    } else if (!VALID_TARGETS.includes(parsed.target)) {
      printUsage();
      process.exit(1);
    } else {
      targets = parsed.target === 'all' ? ALL_TARGETS : [parsed.target];
    }

    const copy = getActionCopy(parsed.action);
    const spinner = createLoadingIndicator();
    try {
      spinner.start(
        copy.preparing,
        `${targets.length} target${targets.length === 1 ? '' : 's'}`
      );
      await buildAllAsync();

      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const percent = Math.round((i / targets.length) * 100);
        spinner.update(`${copy.progress} ${t}...`, `${i + 1}/${targets.length}`, percent);
        applyPlan(parsed.action, t, buildInstallPlan(t, parsed.projectDir), spinner.log);
      }
    } finally {
      spinner.stop();
    }
  } catch (err) {
    console.error(`Command failed: ${err.message}`);
    printUsage();
    process.exit(1);
  }
}
