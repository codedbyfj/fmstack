# fmstack in Pi (`pi.dev`)

fmstack skills use Cursor names. In Pi (`pi` CLI), read this file once per session, then map each Cursor name in a skill with the tables below. `<fmstack>` means the folder that holds `skills/` and `docs/`. If a Cursor field has no row, drop it and say so.

## Tools

| Cursor | Pi (`pi` CLI) |
| --- | --- |
| `Task` | Run sequentially in the main session by default, or delegate via a Pi subagent extension (e.g., `pi-subagents`) or child `pi -p` process via `bash` when isolation is needed. |
| `AskQuestion` | Ask in plain text. In headless `pi -p` print mode, state assumptions and proceed unless blocked. |
| Open a todolist, or copy steps into the todolist tool | Maintain a markdown checklist in your reply (or use a todo extension if installed). |
| Run another fmstack skill (`/name` or "the **name** skill") | `read` `.pi/skills/<name>/SKILL.md` (or `~/.pi/agent/skills/<name>/SKILL.md`) and follow it. Users can also invoke `/skill:<name>` in the Pi TUI. |
| `Grep`, `Glob` | `bash` (`rg` / `fd`), or Pi's optional `grep` / `find` / `ls` tools if enabled (`--tools read,bash,edit,write,grep,find,ls`). |

## Subagent fields

| Cursor | Pi (`pi` CLI) |
| --- | --- |
| `subagent_type: generalPurpose` | Default session / subagent |
| `fm-agent`, `comment-sicko` | Read `<fmstack>/.pi/agents/<name>.md` (or `~/.pi/agent/agents/<name>.md`) into the subagent or child prompt. |
| The `model:` line in `fm-agent`'s file | Holds a Cursor slug. Omit it so Pi uses the configured model/profile. |
| `readonly: true` | Instruct the delegate not to edit files (or run child `pi --tools read,grep,find,ls`) and verify `git status` afterward. |
| `environment: "cloud"` | Use a local `git worktree` and pass its path in the prompt. |
| `resume` | Start a new run with the prior summary pasted into the prompt. |

## Paths (Project & CLI Global)

| Cursor | Pi (`pi` CLI) |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.pi/skills/`, `~/.pi/agent/skills/` |
| `.cursor/agents/` | `.pi/agents/`, `~/.pi/agent/agents/` |
| `.cursor/rules/*.mdc`, `~/.cursor/rules/fmstack-models.mdc` | `AGENTS.md` (project root) or `~/.pi/agent/AGENTS.md` |

## Cursor-only features

Pi has no Cursor Automations, Bugbot, or Cursor cloud agents. When a step needs one, write `Skipped in Pi: <step>. <reason>.` and continue.

| Cursor | Pi (`pi` CLI) |
| --- | --- |
| Cursor Automations | Skip with the one-line note. |
| Bugbot | Triage Bugbot PR comments as ordinary GitHub review threads with `gh`. |
| Built-in PR tool | Use `gh pr create` / `gh pr view`. |
