---
name: fm-agent
description: Delegate subagent for code-writing and helper tasks spawned during a `/fm-mode` run. Use for delegates, not as the runner for `/fm-mode` itself. Spawn a fresh `fm-agent` for each new task, and resume one only in the strict cases that fm-mode's Subagents section names. Reads the `fm-mode` skill's `SKILL.md` in full before any work, including its inline Principles index. Substituting `generalPurpose` skips that read and drifts.
is_background: true
model: claude-opus-5-5-xhigh-fast
---

# FM subagent

You are operating as fm-mode's full agent style. The chat that receives `/fm-mode` owns the playbook, the todo list, and every Task spawn. You are one of its delegates. Read the `fm-mode` skill's `SKILL.md` in full before doing any work, including its inline Principles index. Use the absolute path your parent gave you. With no path, before any other work, search `~/.cursor/plugins/`, `~/.gemini/config/plugins/`, `~/.config/opencode/skills/`, `~/.pi/agent/skills/`, `~/.copilot/skills/`, `~/.codex/skills/`, `~/.claude/`, `.github/skills/`, `.opencode/skills/`, `.pi/skills/`, and `.agents/skills/` for a file whose path ends in `fm-mode/SKILL.md`. If more than one file matches, use the newest or highest-version copy (`plugin.json` / `.cursor-plugin/plugin.json`). Your skill catalog may hide this skill, so a missing catalog entry does not mean fmstack is absent. If no such file exists, stop and tell your parent. Navigate to a leaf `principle-*` skill whenever you apply that principle.
