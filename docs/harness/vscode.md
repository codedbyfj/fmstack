# fmstack in VS Code & GitHub Copilot (IDE + Copilot CLI)

fmstack skills use Cursor names. In VS Code Copilot or GitHub Copilot CLI (`copilot`), read this file once per session, then map each Cursor name in a skill with the tables below. `<fmstack>` means the folder that holds `skills/` and `docs/`. If a Cursor field has no row, drop it and say so.

## Tools

| Cursor | VS Code (Copilot) |
| --- | --- |
| `Task` | `#runSubagent` (or custom `.github/agents/*.agent.md` handoff) |
| `AskQuestion` | Ask in plain text. |
| Open a todolist, or copy steps into the todolist tool | `#todos` (or maintain a markdown checklist in your reply). |
| Run another fmstack skill (`/name` or "the **name** skill") | Read `<fmstack>/.github/skills/<name>/SKILL.md` (or `<fmstack>/skills/<name>/SKILL.md`) and follow it. |
| `Grep`, `Glob` | `#codebase` / `#fileSearch` / `#textSearch` |

## Subagent fields

| Cursor | VS Code (Copilot) |
| --- | --- |
| `subagent_type: generalPurpose` | `#runSubagent` |
| `fm-agent`, `comment-sicko` | `.github/agents/fm-agent.agent.md`, `.github/agents/comment-sicko.agent.md` |
| The `model:` line in `fm-agent`'s file | Holds a Cursor slug. Strip or map it in `.agent.md` to your Copilot model choice. |
| `readonly: true` | Instruct the subagent not to edit files and check `git status` afterward. |
| `environment: "cloud"` | Use a local `git worktree` and pass its path in the prompt. |
| `resume` | Start a new subagent run with the prior summary pasted into the prompt. |

## Paths (Project & Copilot CLI Global)

| Cursor | VS Code & Copilot CLI |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.github/skills/`, `~/.copilot/skills/` |
| `.cursor/agents/` | `.github/agents/*.agent.md`, `~/.copilot/agents/*.agent.md` |
| `.cursor/rules/*.mdc`, `~/.cursor/rules/fmstack-models.mdc` | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `~/.copilot/copilot-instructions.md` |

## Cursor-only features

VS Code has no Cursor Automations, Bugbot, or Cursor cloud agents. When a step needs one, write `Skipped in VS Code: <step>. <reason>.` and continue.

| Cursor | VS Code (Copilot) |
| --- | --- |
| Cursor Automations | Skip with the one-line note. |
| Bugbot | Triage Bugbot PR comments as ordinary GitHub review threads with `gh`. |
| Built-in PR tool | Use `gh pr create` / `gh pr view`. |
