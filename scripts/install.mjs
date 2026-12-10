#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildAll } from './build-targets.mjs';

const root = path.resolve(import.meta.dirname, '..');
const distRoot = path.join(root, 'dist');

const VALID_ACTIONS = new Set(['install', 'update', 'uninstall']);
const VALID_TARGETS = ['antigravity', 'opencode', 'vscode', 'copilot', 'codex', 'claude-code', 'all'];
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

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function removeFile(dest) {
  fs.rmSync(dest, { force: true });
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

  return plans[normalized];
}

function applyPlan(action, name, plan) {
  if (action === 'uninstall') {
    for (const item of plan.entries) {
      const src = path.join(plan.bundle, item.src);
      if (item.kind === 'owned-dir') fs.rmSync(item.dest, { recursive: true, force: true });
      else if (item.kind === 'shared-dir' && fs.existsSync(src)) removeDirEntries(src, item.dest);
      else if (item.kind === 'file') removeFile(item.dest);
    }
    for (const [, dest] of plan.merges) {
      unmergeInstructionFile(dest);
    }
    console.log(`[${name}] Uninstalled fmstack.`);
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
  console.log(`[${name}] ${action === 'update' ? 'Updated' : 'Installed'} -> ${plan.next}`);
}

function printUsage() {
  console.log('Usage: fmstack [install|update|uninstall] <target> [--project <dir>]');
  console.log(`Targets: ${VALID_TARGETS.join(', ')}`);
}

try {
  const parsed = parseArgs(process.argv);
  if (parsed.help || !parsed.target || !VALID_TARGETS.includes(parsed.target)) {
    printUsage();
    process.exit(parsed.help ? 0 : 1);
  }

  buildAll();

  const targets =
    parsed.target === 'all'
      ? ['antigravity', 'opencode', 'vscode', 'codex', 'claude-code']
      : [parsed.target];

  for (const t of targets) {
    applyPlan(parsed.action, t, buildInstallPlan(t, parsed.projectDir));
  }
} catch (err) {
  console.error(`Command failed: ${err.message}`);
  printUsage();
  process.exit(1);
}
