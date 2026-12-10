# fmstack in OpenCode

fmstack skills use Cursor names. In OpenCode, read this file once per session, then map each Cursor name in a skill with the tables below. `<fmstack>` means the folder that holds `skills/` and `docs/`. If a Cursor field has no row, drop it and say so.

## Tools

| Cursor | OpenCode |
| --- | --- |
| `Task` | `task` (subagent invocation) |
| `AskQuestion` | Ask in plain text. |
| Open a todolist, or copy steps into the todolist tool | `todowrite` |
| Run another fmstack skill (`/name` or "the **name** skill") | `read` `.opencode/skills/<name>/SKILL.md` (or `~/.config/opencode/skills/<name>/SKILL.md`) and follow it. |
| `Grep`, `Glob` | `grep`, `glob` |

## Subagent fields

| Cursor | OpenCode |
| --- | --- |
| `subagent_type: generalPurpose` | Default general-purpose subagent |
| `fm-agent`, `comment-sicko` | `.opencode/agents/<name>.md` (or read `<fmstack>/agents/<name>.md` into the task prompt). |
| The `model:` line in `fm-agent`'s file | Holds a Cursor slug. Omit it so OpenCode uses the configured provider/model, or map to your OpenCode `provider/model` ID. |
| `readonly: true` | Instruct the subagent not to edit files and verify `git status` afterward. |
| `environment: "cloud"` | Use a local `git worktree` and pass its path in the task prompt. |
| `run_in_background: true` | Omit if not supported by the current OpenCode session. |
| `resume` | Spawn a new task and paste the prior result into its prompt. |

## Paths (Project & `opencode` CLI Global)

| Cursor | OpenCode |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.opencode/skills/`, `~/.config/opencode/skills/` |
| `.cursor/agents/` | `.opencode/agents/`, `~/.config/opencode/agents/` |
| `.cursor/rules/*.mdc`, `~/.cursor/rules/fmstack-models.mdc` | `AGENTS.md` (project root) or `~/.config/opencode/AGENTS.md` |

In headless `opencode run` CLI sessions, ask in plain text only when blocked; otherwise state assumptions and proceed.

## Cursor-only features

OpenCode has no Cursor Automations, Bugbot, or Cursor cloud agents. When a step needs one, write `Skipped in OpenCode: <step>. <reason>.` and continue.

| Cursor | OpenCode |
| --- | --- |
| Cursor Automations | Skip with the one-line note. |
| Bugbot | Triage Bugbot PR comments as ordinary GitHub review threads with `gh`. |
| Built-in PR tool | Use `gh pr create` / `gh pr view`. |
