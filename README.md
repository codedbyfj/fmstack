# fmstack

**fmstack** brings rigorous, anti-slop engineering workflows, 24 core principles, and multi-agent playbooks to **Google Antigravity**, **OpenCode**, **Pi**, **VS Code & Copilot CLI**, **OpenAI Codex**, **Claude Code**, and **Cursor**.

The goal is less, higher-quality, runtime-verified code across any AI coding harness.

*(Forked from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan under the MIT License. UI/interface skills vendored from [jakubkrehel/skills](https://github.com/jakubkrehel/skills) by Jakub Krehel under the MIT License.)*

## Install

**Via `npx`** (Node.js 22+; does not modify `package.json`)

```bash
npx fmstack                    # interactive target picker
npx fmstack <target>
npx fmstack update <target>
npx fmstack uninstall <target>
```

**From a local clone**

```bash
node scripts/install.mjs <target>
node scripts/install.mjs update <target>
node scripts/install.mjs uninstall <target>
node scripts/build-targets.mjs   # build dist/ bundles only
```

Pass `--project <dir>` to install into one repository instead of your global config.

| Harness | Global destination | Project destination (`--project <dir>`) | Adapter guide |
| --- | --- | --- | --- |
| **Google Antigravity** (`agy` CLI & IDE) | `~/.gemini/config/plugins/fmstack/` | `<dir>/.agents/skills/` | [antigravity.md](./docs/harness/antigravity.md) |
| **OpenCode** | `~/.config/opencode/` | `<dir>/.opencode/` + `AGENTS.md` | [opencode.md](./docs/harness/opencode.md) |
| **Pi** | `~/.pi/agent/` | `<dir>/.pi/` + `AGENTS.md` | [pi.md](./docs/harness/pi.md) |
| **VS Code & Copilot CLI** | `~/.copilot/` | `<dir>/.github/` | [vscode.md](./docs/harness/vscode.md) |
| **OpenAI Codex** | `~/.codex/` | `<dir>/.agents/skills/` + `AGENTS.md` | [codex.md](./docs/harness/codex.md) |
| **Claude Code** | `~/.claude/` | `<dir>/CLAUDE.md` + `skills/` | [claude-code.md](./docs/harness/claude-code.md) |
| **Cursor** | `~/.cursor/skills/` (or `/add-plugin fmstack`) | `<dir>/.cursor/skills/` + `AGENTS.md` | — |
| **Windsurf, Gemini CLI, Cline, Roo Code, `agents`** | See `node scripts/install.mjs --help` | `<dir>/.<harness>/skills/` | — |

## Get started

1. Run [`/setup-fmstack`](./skills/setup-fmstack/SKILL.md) to pick a reasoning budget and map models per role.
2. Invoke [`/fm-mode`](./skills/fm-mode/SKILL.md) before any non-trivial task. It selects a playbook and calls the supporting skills as needed.

New here? Read the [fmstack guide](./docs/guide/README.md) or ask [`/fm-help`](./skills/fm-help/SKILL.md).

```text
/fm-mode reproduce the scroll drift bug, find the root cause, and fix it with runtime proof.
```

## Customize

- Run [`/setup-fmstack`](./skills/setup-fmstack/SKILL.md) anytime to change default models per role.
- Run [`/automate-me`](./skills/automate-me/SKILL.md) to generate your own `<name>-mode` skill from how you work.

## Reference

See [docs/reference.md](./docs/reference.md) for the full list of:

- 22 playbooks
- 70 skills and usage examples
- 24 engineering principles
- Custom subagents (`fm-agent`, `comment-sicko`) and harness notes

## License

MIT
