import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildAll } from './build-targets.mjs';

const root = path.resolve(import.meta.dirname, '..');
const distRoot = path.join(root, 'dist');

const VALID_TARGETS = ['antigravity', 'opencode', 'vscode', 'copilot', 'codex', 'claude-code', 'all'];

function parseArgs(argv) {
  const args = argv.slice(2);
  let target = null;
  let projectDir = null;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--project' || arg === '-p') {
      projectDir = args[++i];
      if (!projectDir) throw new Error('Missing directory after --project');
    } else if (arg === '--help' || arg === '-h') {
      return { help: true };
    } else if (!target) {
      target = arg.toLowerCase();
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return { target, projectDir: projectDir ? path.resolve(projectDir) : null };
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true, force: true });
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

/**
 * Append fmstack instructions to an existing rule file without overwriting user rules.
 */
function mergeInstructionFile(srcFile, destFile) {
  const incoming = fs.readFileSync(srcFile, 'utf8').trim();
  fs.mkdirSync(path.dirname(destFile), { recursive: true });

  if (!fs.existsSync(destFile)) {
    fs.writeFileSync(destFile, `${incoming}\n`, 'utf8');
    return;
  }

  const existing = fs.readFileSync(destFile, 'utf8');
  if (existing.includes('# fmstack')) return;
  fs.writeFileSync(destFile, `${existing.trimEnd()}\n\n${incoming}\n`, 'utf8');
}

function buildInstallPlan(target, projectDir) {
  const home = os.homedir();
  const normalized = target === 'copilot' ? 'vscode' : target;
  const bundle = path.join(distRoot, normalized, 'fmstack');

  const plans = {
    antigravity: projectDir
      ? {
          bundle,
          copies: [
            ['skills', path.join(projectDir, '.agents', 'skills')],
            ['docs/harness/antigravity.md', path.join(projectDir, 'docs', 'harness', 'antigravity.md')],
          ],
          merges: [['rules/AGENTS.md', path.join(projectDir, 'AGENTS.md')]],
          next: `Open ${projectDir} in Antigravity IDE or run \`agy\` there and invoke /fm-mode.`,
        }
      : {
          bundle,
          copies: [['.', path.join(home, '.gemini', 'config', 'plugins', 'fmstack')]],
          merges: [],
          next: 'Restart or reload Antigravity IDE / `agy` CLI, then invoke /fm-mode.',
        },
    opencode: (() => {
      const dest = projectDir ?? path.join(home, '.config', 'opencode');
      const sub = projectDir ? '.opencode' : '';
      return {
        bundle,
        copies: [
          ['.opencode/skills', path.join(dest, sub, 'skills')],
          ['.opencode/agents', path.join(dest, sub, 'agents')],
          ['docs/harness/opencode.md', path.join(dest, 'docs', 'harness', 'opencode.md')],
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
        copies: [
          ['.github/skills', path.join(dest, 'skills')],
          ['.github/agents', path.join(dest, 'agents')],
          ['docs/harness/vscode.md', path.join(docsDest, 'docs', 'harness', 'vscode.md')],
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
        copies: [
          ['.agents/skills', skillsDest],
          ['agents', path.join(dest, 'agents')],
          ['docs/harness/codex.md', path.join(dest, 'docs', 'harness', 'codex.md')],
        ],
        merges: [['AGENTS.md', path.join(dest, 'AGENTS.md')]],
        next: `Run \`codex\`${projectDir ? ` in ${projectDir}` : ''} and ask it to use \`fm-mode\`.`,
      };
    })(),
    'claude-code': (() => {
      const dest = projectDir ?? path.join(home, '.claude');
      return {
        bundle,
        copies: [
          ['skills', path.join(dest, 'skills')],
          ['agents', path.join(dest, 'agents')],
          ['docs/harness/claude-code.md', path.join(dest, 'docs', 'harness', 'claude-code.md')],
        ],
        merges: [['CLAUDE.md', path.join(dest, 'CLAUDE.md')]],
        next: `Run \`claude\`${projectDir ? ` in ${projectDir}` : ''} and invoke \`/fm-mode\`.`,
      };
    })(),
  };

  return plans[normalized];
}

function applyPlan(name, plan) {
  if (!fs.existsSync(plan.bundle)) buildAll();

  for (const [relSrc, dest] of plan.copies) {
    const src = path.join(plan.bundle, relSrc);
    if (fs.statSync(src).isDirectory()) copyDir(src, dest);
    else copyFile(src, dest);
  }
  for (const [relSrc, dest] of plan.merges) {
    mergeInstructionFile(path.join(plan.bundle, relSrc), dest);
  }
  console.log(`[${name}] Installed -> ${plan.next}`);
}

function printUsage() {
  console.log('Usage: node scripts/install.mjs <target> [--project <dir>]');
  console.log(`Targets: ${VALID_TARGETS.join(', ')}`);
}

try {
  const parsed = parseArgs(process.argv);
  if (parsed.help || !parsed.target || !VALID_TARGETS.includes(parsed.target)) {
    printUsage();
    process.exit(parsed.help ? 0 : 1);
  }

  const targets =
    parsed.target === 'all'
      ? ['antigravity', 'opencode', 'vscode', 'codex', 'claude-code']
      : [parsed.target];

  for (const t of targets) {
    applyPlan(t, buildInstallPlan(t, parsed.projectDir));
  }
} catch (err) {
  console.error(`Install failed: ${err.message}`);
  printUsage();
  process.exit(1);
}
