# fmstack in Google Antigravity

fmstack skills use Cursor names. In Google Antigravity, read this file once per session, then map each Cursor name in a skill with the tables below. `<fmstack>` means the folder that holds `skills/` and `docs/`. If a Cursor field has no row, drop it and say so.

## Tools

| Cursor | Google Antigravity |
| --- | --- |
| `Task` | `invoke_subagent` (or `swarm` only when the user explicitly invokes `/swarm`). |
| `AskQuestion` | `ask_question` |
| Open a todolist, or copy steps into the todolist tool | `update_steps` + `update_focus` |
| Run another fmstack skill (`/name` or "the **name** skill") | `read_file` `<fmstack>/skills/<name>/SKILL.md` and follow it. |
| `Grep`, `Glob` | `run_command` with `rg` (or PowerShell `Select-String` / `Get-ChildItem` on Windows). |

## Subagent fields

| Cursor | Google Antigravity |
| --- | --- |
| `subagent_type: generalPurpose` | `TypeName: "self"` |
| `fm-agent`, `comment-sicko` | Read `<fmstack>/agents/<name>.md` and pass its instructions in `Prompt` to `invoke_subagent` (`TypeName: "self"` or `"research"`). |
| The `model:` line in `fm-agent`'s file | It holds a Cursor slug. Map to Antigravity's `Model` enum (`inherit`, `pro`, `flash`, `flash_lite`) or omit for `inherit`. |
| `readonly: true` | `TypeName: "research"` |
| `readonly: false` | `TypeName: "self"` |
| `environment: "cloud"` | `Workspace: "branch"` (or `"share"`). |
| `environment: "local"` | `Workspace: "inherit"` (default). |
| `run_in_background: true` | Omit; `invoke_subagent` runs in the background by default and notifies on completion. |
| `resume` | `send_message` with the subagent's `conversationId`. |
| `file_attachments` | List the absolute paths in `Prompt`. |

## Models

| Cursor | Google Antigravity |
| --- | --- |
| `claude-opus-5-5-xhigh-fast`, `claude-fable-*` | `Model: "pro"` or `Model: "inherit"` |
| `claude-*-medium-*`, `gemini-*-high` | `Model: "flash"` or `Model: "inherit"` |
| `*-low*` | `Model: "flash_lite"` |
| `auto` or `inherit-parent` | `Model: "inherit"` |
| `~/.cursor/rules/fmstack-models.mdc` | `rules/AGENTS.md` inside the plugin (or `~/.gemini/config/plugins/fmstack/rules/AGENTS.md`). |

## Paths (IDE & `agy` CLI)

Both Antigravity IDE and the `agy` CLI share the same plugin/skill discovery paths:

| Cursor | Google Antigravity |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.agents/skills/`, `~/.gemini/config/skills/` |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | `~/.gemini/config/plugins/fmstack/`, `plugin.json` |
| `.cursor/rules/*.mdc`, always-applied rules | `rules/AGENTS.md` (plain markdown, no frontmatter), `AGENTS.md`, or `GEMINI.md` |

In headless or non-interactive `agy` CLI runs where `ask_question` is unavailable, ask clarifying questions in plain text (or state the assumption and proceed when unambiguous).

## Cursor-only features

Antigravity has no Bugbot or Cursor cloud dashboard. When a step needs one, write `Skipped in Antigravity: <step>. <reason>.` and continue.

| Cursor | Google Antigravity |
| --- | --- |
| Cursor Automations | Use Antigravity's `automation` skill / `schedule` tool when applicable, or skip with the one-line note. |
| Bugbot | Triage Bugbot comments on a GitHub PR as ordinary review threads with `gh`. |
| Built-in PR tool | Use `gh pr create` / `gh pr view`. |
