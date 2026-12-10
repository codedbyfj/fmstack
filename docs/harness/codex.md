# fmstack in OpenAI Codex (CLI & App)

fmstack skills use Cursor names. In Codex (`codex` CLI, `codex exec`, or Codex App), read this file once per session, then map each Cursor name in a skill with the tables below. `<fmstack>` means the folder that holds `skills/` and `docs/`. If a Cursor field has no row, drop it and say so.

## Tools

| Cursor | OpenAI Codex |
| --- | --- |
| `Task` | Spawn subagent / parallel task when supported, or run sequentially in the main session if subagents are disabled. |
| `AskQuestion` | Ask in plain text. In headless `codex exec` mode, state assumptions and proceed unless blocked. |
| Open a todolist, or copy steps into the todolist tool | `update_plan` (or maintain a markdown checklist in your reply). |
| Run another fmstack skill (`/name` or "the **name** skill") | Read `.agents/skills/<name>/SKILL.md` (or `~/.codex/skills/<name>/SKILL.md`) and follow it. |
| `Grep`, `Glob` | `rg` / `fd` (or PowerShell `Select-String` / `Get-ChildItem` on Windows). |

## Subagent fields

| Cursor | OpenAI Codex |
| --- | --- |
| `subagent_type: generalPurpose` | Default subagent |
| `fm-agent`, `comment-sicko` | Read `<fmstack>/agents/<name>.md` into the subagent prompt. |
| The `model:` line in `fm-agent`'s file | Holds a Cursor slug. Omit it so Codex uses the configured CLI/profile model. |
| `readonly: true` | Instruct the subagent not to edit files and verify `git status` afterward. |
| `environment: "cloud"` | Use a local `git worktree` and pass its path in the prompt. |
| `resume` | Start a new subagent run with the prior summary pasted into the prompt. |

## Paths (Project & CLI Global)

| Cursor | OpenAI Codex |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.agents/skills/`, `~/.codex/skills/` |
| `.cursor/agents/` | `agents/` (read into prompt) |
| `.cursor/rules/*.mdc`, `~/.cursor/rules/fmstack-models.mdc` | `AGENTS.md` (project root) or `~/.codex/AGENTS.md` (global CLI) |

## Cursor-only features

Codex has no Cursor Automations, Bugbot, or Cursor cloud agents. When a step needs one, write `Skipped in Codex: <step>. <reason>.` and continue.

| Cursor | OpenAI Codex |
| --- | --- |
| Cursor Automations | Skip with the one-line note. |
| Bugbot | Triage Bugbot PR comments as ordinary GitHub review threads with `gh`. |
| Built-in PR tool | Use `gh pr create` / `gh pr view`. |
