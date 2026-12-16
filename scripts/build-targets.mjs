import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const distRoot = path.join(root, 'dist');

/**
 * Strip Cursor-only frontmatter keys (`model`, `is_background`) from agent markdown.
 */
function stripCursorAgentFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return content;

  const keptLines = match[1]
    .split(/\r?\n/)
    .filter((line) => !/^(model|is_background):/.test(line.trim()));

  return `---\n${keptLines.join('\n')}\n---\n${match[2]}`;
}

export function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function writeText(dest, content) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, 'utf8');
}

function writeAgents(destDir, suffix = '.md') {
  const agentsSrc = path.join(root, 'agents');
  for (const file of fs.readdirSync(agentsSrc)) {
    if (!file.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(agentsSrc, file), 'utf8');
    const outName = suffix === '.md' ? file : file.replace(/\.md$/, suffix);
    writeText(path.join(destDir, outName), stripCursorAgentFrontmatter(raw));
  }
}

function buildAntigravity() {
  const out = path.join(distRoot, 'antigravity', 'fmstack');
  copyFile(path.join(root, 'plugin.json'), path.join(out, 'plugin.json'));
  copyFile(path.join(root, 'README.md'), path.join(out, 'README.md'));
  copyFile(path.join(root, 'assets', 'logo.png'), path.join(out, 'assets', 'logo.png'));
  copyFile(path.join(root, 'rules', 'AGENTS.md'), path.join(out, 'rules', 'AGENTS.md'));
  copyFile(
    path.join(root, 'docs', 'harness', 'antigravity.md'),
    path.join(out, 'docs', 'harness', 'antigravity.md')
  );
  fs.cpSync(path.join(root, 'skills'), path.join(out, 'skills'), { recursive: true });
  writeAgents(path.join(out, 'agents'));
}

function buildVSCode() {
  const out = path.join(distRoot, 'vscode', 'fmstack');
  const copilotInstructions = [
    '# fmstack (VS Code & GitHub Copilot CLI)',
    '',
    'Read `docs/harness/vscode.md` once per session to map Cursor tool names in `fmstack` skills to VS Code / Copilot CLI.',
    '',
    '- Entry point: `.github/skills/fm-mode/SKILL.md` (or `~/.copilot/skills/fm-mode/SKILL.md`)',
    '- Agents: `.github/agents/fm-agent.agent.md`, `.github/agents/comment-sicko.agent.md`',
    '',
  ].join('\n');

  writeText(path.join(out, '.github', 'copilot-instructions.md'), copilotInstructions);
  copyFile(
    path.join(root, 'docs', 'harness', 'vscode.md'),
    path.join(out, 'docs', 'harness', 'vscode.md')
  );
  fs.cpSync(path.join(root, 'skills'), path.join(out, '.github', 'skills'), { recursive: true });
  writeAgents(path.join(out, '.github', 'agents'), '.agent.md');
}

function buildStandardBundle({
  target,
  label,
  docFile = 'AGENTS.md',
  harnessDoc = null,
  skillsRelPath = 'skills',
  agentsRelPath = 'agents',
  entryHint = `\`${skillsRelPath}/fm-mode/SKILL.md\``,
}) {
  const out = path.join(distRoot, target, 'fmstack');
  const lines = [`# fmstack (${label})`, ''];
  if (harnessDoc) {
    lines.push(`Read \`docs/harness/${harnessDoc}\` once per session to map Cursor tool names in \`fmstack\` skills.`);
    copyFile(path.join(root, 'docs', 'harness', harnessDoc), path.join(out, 'docs', 'harness', harnessDoc));
  } else {
    lines.push('Uses standard `SKILL.md` and `AGENTS.md` conventions.');
  }
  lines.push(
    '',
    `- Entry point: ${entryHint}`,
    `- Agents: \`${agentsRelPath}/fm-agent.md\`, \`${agentsRelPath}/comment-sicko.md\``,
    ''
  );

  writeText(path.join(out, docFile), lines.join('\n'));
  fs.cpSync(path.join(root, 'skills'), path.join(out, skillsRelPath), { recursive: true });
  writeAgents(path.join(out, agentsRelPath));
}

const STANDARD_TARGETS = [
  {
    target: 'opencode',
    label: 'OpenCode IDE & CLI',
    harnessDoc: 'opencode.md',
    skillsRelPath: '.opencode/skills',
    agentsRelPath: '.opencode/agents',
    entryHint: '`.opencode/skills/fm-mode/SKILL.md` (or `~/.config/opencode/skills/fm-mode/SKILL.md`)',
  },
  {
    target: 'pi',
    label: 'Pi (pi.dev)',
    harnessDoc: 'pi.md',
    skillsRelPath: '.pi/skills',
    agentsRelPath: '.pi/agents',
    entryHint: '`.pi/skills/fm-mode/SKILL.md` (or `~/.pi/agent/skills/fm-mode/SKILL.md`)',
  },
  {
    target: 'codex',
    label: 'OpenAI Codex CLI & App',
    harnessDoc: 'codex.md',
    skillsRelPath: '.agents/skills',
    entryHint: '`.agents/skills/fm-mode/SKILL.md` (or `~/.codex/skills/fm-mode/SKILL.md`)',
  },
  {
    target: 'claude-code',
    label: 'Claude Code CLI',
    docFile: 'CLAUDE.md',
    harnessDoc: 'claude-code.md',
  },
  { target: 'cursor', label: 'Cursor' },
  { target: 'windsurf', label: 'Windsurf' },
  { target: 'gemini-cli', label: 'Gemini CLI' },
  { target: 'cline', label: 'Cline' },
  { target: 'roo-code', label: 'Roo Code' },
  { target: 'agents', label: 'Universal AGENTS.md (Kiro, Junie, Amp, Goose, Trae, Droid, Crush)' },
];

export function buildAll() {
  fs.rmSync(distRoot, { recursive: true, force: true });
  buildAntigravity();
  buildVSCode();
  for (const spec of STANDARD_TARGETS) {
    buildStandardBundle(spec);
  }
}

if (import.meta.main) {
  buildAll();
  console.log(
    'Built bundles in dist/: antigravity, opencode, pi, vscode, codex, claude-code, cursor, windsurf, gemini-cli, cline, roo-code, agents'
  );
  console.log(
    'Install with: node scripts/install.mjs <target|all> [--project <dir>]'
  );
}
