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

function copyDir(src, dest) {
  fs.cpSync(src, dest, { recursive: true });
}

function copyFile(src, dest) {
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
  copyDir(path.join(root, 'skills'), path.join(out, 'skills'));
  writeAgents(path.join(out, 'agents'));
}

function buildOpenCode() {
  const out = path.join(distRoot, 'opencode', 'fmstack');
  const agentsDoc = [
    '# fmstack (OpenCode)',
    '',
    'Read `docs/harness/opencode.md` once per session to map Cursor tool names in `fmstack` skills to OpenCode.',
    '',
    '- Entry point: `skills/fm-mode/SKILL.md`',
    '- Agents: `agents/fm-agent.md`, `agents/comment-sicko.md`',
    '',
  ].join('\n');

  writeText(path.join(out, 'AGENTS.md'), agentsDoc);
  copyFile(
    path.join(root, 'docs', 'harness', 'opencode.md'),
    path.join(out, 'docs', 'harness', 'opencode.md')
  );
  copyDir(path.join(root, 'skills'), path.join(out, 'skills'));
  writeAgents(path.join(out, 'agents'));
}

function buildVSCode() {
  const out = path.join(distRoot, 'vscode', 'fmstack');
  const copilotInstructions = [
    '# fmstack (VS Code / GitHub Copilot)',
    '',
    'Read `docs/harness/vscode.md` once per session to map Cursor tool names in `fmstack` skills to VS Code Copilot.',
    '',
    '- Entry point: `.github/skills/fm-mode/SKILL.md`',
    '- Agents: `.github/agents/fm-agent.agent.md`, `.github/agents/comment-sicko.agent.md`',
    '',
  ].join('\n');

  writeText(path.join(out, '.github', 'copilot-instructions.md'), copilotInstructions);
  copyFile(
    path.join(root, 'docs', 'harness', 'vscode.md'),
    path.join(out, 'docs', 'harness', 'vscode.md')
  );
  copyDir(path.join(root, 'skills'), path.join(out, '.github', 'skills'));
  writeAgents(path.join(out, '.github', 'agents'), '.agent.md');
}

fs.rmSync(distRoot, { recursive: true, force: true });
buildAntigravity();
buildOpenCode();
buildVSCode();

console.log('Built bundles in dist/: antigravity/fmstack, opencode/fmstack, vscode/fmstack');
