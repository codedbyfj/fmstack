# fmstack reference

Full catalog of playbooks, skills, examples, principles, and subagents bundled with `fmstack`. Back to [README](../README.md).

## Playbooks

When you run [`/fm-mode`](../skills/fm-mode/SKILL.md), it matches your task to one of these twenty-two playbooks:

| Playbook | For |
| --- | --- |
| [investigation](../skills/fm-mode/playbooks/investigation.md) | A read-only question: how does X work, why was Y built this way, are we sure. |
| [bug fix](../skills/fm-mode/playbooks/bug-fix.md) | Reproduce a defect, root-cause it, and fix with runtime evidence. |
| [perf](../skills/fm-mode/playbooks/perf-issue.md) | Trace a measured slowness and improve it against a baseline. |
| [hillclimb](../skills/fm-mode/playbooks/hillclimb.md) | Sustained improvement of one metric against a target, looping hypotheses with before/after measurement and one commit per accepted win. |
| [runtime forensics](../skills/fm-mode/playbooks/runtime-forensics.md) | Diagnose a live symptom (leak, idle-CPU spin, glitch) from instrumentation. |
| [trace forensics](../skills/fm-mode/playbooks/trace-forensics.md) | Diagnose a captured profiling artifact (cpuprofile, trace, spindump, heap snapshot). |
| [feature](../skills/fm-mode/playbooks/feature.md) | New or changed behavior, built from a named data shape. |
| [refactoring](../skills/fm-mode/playbooks/refactoring.md) | A behavior-preserving change to structure or shape. |
| [prototype](../skills/fm-mode/playbooks/prototype.md) | A throwaway sketch to settle a design or behavioral fork by observing it. |
| [visual parity](../skills/fm-mode/playbooks/visual-parity.md) | Pixel-exact UI equivalence between two implementations. |
| [authoring a skill](../skills/fm-mode/playbooks/authoring-a-skill.md) | Writing or editing a `SKILL.md`. |
| [eval](../skills/fm-mode/playbooks/eval.md) | Test how a skill or prompt change affects agent behavior, blinded. |
| [babysit](../skills/fm-mode/playbooks/babysit.md) | Drive a PR or stack to merge-ready: conflicts, review threads, CI. |
| [shipping](../skills/fm-mode/playbooks/shipping.md) | Independently verify a green stack, then land the contiguous verified run bottom-up. |
| [autonomous run](../skills/fm-mode/playbooks/autonomous-run.md) | Drive a long task to completion without stopping. |
| [autopilot-full](../skills/fm-mode/playbooks/autopilot-full.md) | Run independent PRs to merged with one owner per PR and swarm verification. |
| [autopilot-stack](../skills/fm-mode/playbooks/autopilot-stack.md) | `autopilot-full` without the merge: build and verify PRs for review. |
| [session pickup](../skills/fm-mode/playbooks/session-pickup.md) | Resume or take over a prior agent's in-flight work. |
| [pause safely](../skills/fm-mode/playbooks/pause-safely.md) | Suspend in-flight work cleanly so it can be resumed later. |
| [multi-phase plan](../skills/fm-mode/playbooks/multi-phase-plan.md) | Work that spans phases or stacked PRs. |
| [worktree cleanup](../skills/fm-mode/playbooks/worktree-cleanup.md) | Reclaim disk by pruning merged or abandoned worktrees and stale iOS simulators, safety-gated. |
| [opening a PR](../skills/fm-mode/playbooks/opening-a-pr.md) | Open a ready PR from small ordered commits with a conventional commits title and briefing body. |

## Skills

[`/fm-mode`](../skills/fm-mode/SKILL.md) runs most of these automatically. Invoke any skill directly when you need it:

| Skill | Use it when |
| --- | --- |
| [`/fm-mode`](../skills/fm-mode/SKILL.md) | Default entry point for any non-trivial task. |
| [`/fm-help`](../skills/fm-help/SKILL.md) | You are new to fmstack or unsure which skill, playbook, or principle fits. |
| [`/in-your-own-words`](../skills/in-your-own-words/SKILL.md) | You want the agent to play back your goal and the problem before it starts. |
| [`/sharpen`](../skills/sharpen/SKILL.md) | You want a prompt made deeper before you send it. |
| [`/reframe`](../skills/reframe/SKILL.md) | You cannot name what you are building and want expert terms and a rewritten brief. |
| [`/how`](../skills/how/SKILL.md) | You want a walkthrough of how a subsystem works. |
| [`/why`](../skills/why/SKILL.md) | You want to know why something was built this way, answered from commits and PRs. |
| [`/recall`](../skills/recall/SKILL.md) | You are resuming work and want a tight current-state brief from recent context. |
| [`/ketchup`](../skills/ketchup/SKILL.md) | You want what changed in the chat since your last message, plus decisions waiting on you. |
| [`/ketchup-video`](../skills/ketchup-video/SKILL.md) | You want the `/ketchup` catch-up as a short subtitled video of slides. |
| [`/blast-radius`](../skills/blast-radius/SKILL.md) | You want to know what else a small-looking change could break, proven by running code. |
| [`/architect`](../skills/architect/SKILL.md) | You are writing code across a function boundary and want types and module shape settled first. |
| [`/arena`](../skills/arena/SKILL.md) | You want N parallel attempts at the same thing to compare and combine. |
| [`/swarm`](../skills/swarm/SKILL.md) | You want N parallel workers across slices or races, then one aggregated report. |
| [`/interrogate`](../skills/interrogate/SKILL.md) | You have a diff and want different models to try to break it with proof. |
| [`/automate-me`](../skills/automate-me/SKILL.md) | You want your own `-mode` skill drafted from how you work. |
| [`/make-bot-ui`](../skills/make-bot-ui/SKILL.md) | You want a dashboard whose buttons trigger a bot over a webhook. |
| [`/better-interface`](../skills/better-interface/SKILL.md) | You want a screen, flow, or interface reviewed across accessibility, layout, writing, typography, color, UI polish, and motion. |
| [`/better-ui`](../skills/better-ui/SKILL.md) | You want to polish surfaces and icons with exact radius, alignment, shadow, and state values. |
| [`/better-motion`](../skills/better-motion/SKILL.md) | You want to decide what should animate and build it with exact durations and easing. |
| [`/better-typography`](../skills/better-typography/SKILL.md) | You want to set or review type scales, spacing, wrapping, truncation, and punctuation. |
| [`/better-colors`](../skills/better-colors/SKILL.md) | You want to build or check palettes, semantic tokens, and contrast. |
| [`/better-accessibility`](../skills/better-accessibility/SKILL.md) | You want to review keyboard/focus behavior, ARIA, accessible names, forms, and zoom against WCAG 2.2. |
| [`/better-layout`](../skills/better-layout/SKILL.md) | You want to set grouping, alignment, reading order, and responsive structure. |
| [`/better-writing`](../skills/better-writing/SKILL.md) | You want to write or review interface copy. |
| [`/interface-review`](../skills/interface-review/SKILL.md) | You want to review a branch, PR, or uncommitted change for interface regressions. |
| [`/explain-interface`](../skills/explain-interface/SKILL.md) | You want an explanation of how a website, visual effect, or animation was built. |
| [`/setup-fmstack`](../skills/setup-fmstack/SKILL.md) | You want to pick which models fmstack uses per role. |
| [`/reflect`](../skills/reflect/SKILL.md) | A long task landed and you want the recipe captured as a skill edit. |
| [`/correct`](../skills/correct/SKILL.md) | You keep correcting agents for the same mistake class and want structural fixes. |
| [`/no-prose`](../skills/no-prose/SKILL.md) | You want to cut agent-facing markdown bloat. |
| [`/teach`](../skills/teach/SKILL.md) | You want a plain, diagram-by-diagram explanation of a change or subsystem. |
| [`/tdd`](../skills/tdd/SKILL.md) | You are fixing a bug with a cheap local test path: write the failing test first. |
| [`/benchmark-checklist`](../skills/benchmark-checklist/SKILL.md) | You ran a benchmark and want to vet the number before reporting or acting on it. |
| [`/no-comments`](../skills/no-comments/SKILL.md) | Strip comments before review via Comment Sicko. |
| [`/typescript-best-practices`](../skills/typescript-best-practices/SKILL.md) | You are reading or editing TypeScript. |
| [`/figure-it-out`](../skills/figure-it-out/SKILL.md) | No bundled playbook fits and you need a rigorous, auditable playbook designed. |
| [`/show-me-your-work`](../skills/show-me-your-work/SKILL.md) | You want a reviewable TSV decision trail. |
| [`/create-verification-skill`](../skills/create-verification-skill/SKILL.md) | Your project has no scripted way to prove app behavior. |
| [`/maintain-verification-skill`](../skills/maintain-verification-skill/SKILL.md) | Your verify skill's feature map has drifted from the app. |
| [`/create-formal-verification-skill`](../skills/create-formal-verification-skill/SKILL.md) | Tests cannot reach a race, retry, state machine, parser, or unsafe-code bug. |
| [`/maintain-formal-verification-skill`](../skills/maintain-formal-verification-skill/SKILL.md) | Code covered by formal verification has changed since its last check. |
| [`/statechart`](../skills/statechart/SKILL.md) | You want a TLA+ model or Lean 4 proof rendered as a Mermaid diagram. |
| [`/unslop`](../skills/unslop/SKILL.md) | Remove AI tells from writing. |
| [`/bro`](../skills/bro/SKILL.md) | Restate the last message in plain human language with no jargon. |
| [`/technical-writing`](../skills/technical-writing/SKILL.md) | Layered doc standard for docs, RFCs, READMEs, PR descriptions, and commit messages. |

## Examples

```text
bug fix:           /fm-mode this pr has a subtle bug where the scroll drifts every 750ms even
                   when idle. repro first, then fix and verify.
perf:              /fm-mode a big list takes a second or two to load even though we virtualize.
                   run a cpu trace and tell me why.
feature:           /fm-mode build a small feature behind a feature flag. verify it really works.
prototype:         /fm-mode build two prototypes of the markdown renderer so we can compare.
                   spawn an agent for each.
multi-phase:       /fm-mode open source these skills as a plugin. nothing internal leaks, work
                   in a temp dir, show me the dependency graph first.
overnight run:     /fm-mode i'm going to bed. land the stack even if ci flakes. i want
                   everything merged by morning.
babysit:           /fm-mode check on pr 123. anything outstanding?
visual parity:     /fm-mode the row spacing is too tall when this flag is on. the second image
                   is correct. repro and fix until it matches.
figure it out:     /fm-mode i'm stepping away. migrate every caller from the synchronous store
                   to the new async one, keeping behavior identical. i want to trust it was done
                   right when i'm back.
how:               /how do we cancel runs? do we have an n+1 when we look up every run to cancel?
why:               /why is this feature flag not on yet?
architect:         design this instrumentation to be high signal with no false positives. /architect
                   this first.
arena:             /arena take my prompt to the arena verbatim. i want to compare their proposals
                   with yours.
swarm:             /swarm check every package under packages/ against its check.sh. one worker per
                   package. one report.
interrogate:       /interrogate review this pr.
tdd:               /tdd implement
unslop:            can we unslop and tighten the new changes?
reflect:           /reflect that took too long. capture what we learned so the next run doesn't
                   repeat it.
correct:           /correct
no-prose:          /no-prose
show-me-your-work: /show-me-your-work keep a decision trail i can review when i'm back.
automate-me:       /automate-me
help:              /fm-help which skill should i use to review this branch?
```

## Subagents

- [`fm-agent`](../agents/fm-agent.md): Delegate wrapper spawned during `/fm-mode` runs. Reads `fm-mode` in full (including the inline principles index) before starting work. Do not spawn it to run the playbook itself.
- [`comment-sicko`](../agents/comment-sicko.md): Read-only comment reviewer, usually invoked via [`/no-comments`](../skills/no-comments/SKILL.md).

## Principles

Twenty-four short skills, one principle each. `fm-mode` indexes them inline at task start.

| Principle | Group | Rule |
| --- | --- | --- |
| [laziness-protocol](../skills/principle-laziness-protocol/SKILL.md) | core | Bias toward deletion and the smallest change that solves the problem. |
| [foundational-thinking](../skills/principle-foundational-thinking/SKILL.md) | core | Get core types and data structures right before writing logic. |
| [redesign-from-first-principles](../skills/principle-redesign-from-first-principles/SKILL.md) | core | Redesign as if the requirement had been foundational from day one. |
| [attack-the-premise](../skills/principle-attack-the-premise/SKILL.md) | core | When two or more fixes sharing one premise fail the same gate, test the premise directly. |
| [subtract-before-you-add](../skills/principle-subtract-before-you-add/SKILL.md) | core | Remove dead weight first, then build on the simpler base. |
| [minimize-reader-load](../skills/principle-minimize-reader-load/SKILL.md) | core | Count layers and hidden state; collapse one-caller wrappers and shrink mutable scope. |
| [outcome-oriented-execution](../skills/principle-outcome-oriented-execution/SKILL.md) | core | Converge on the target architecture; do not preserve throwaway compatibility code. |
| [experience-first](../skills/principle-experience-first/SKILL.md) | core | Choose user delight over implementation convenience. |
| [exhaust-the-design-space](../skills/principle-exhaust-the-design-space/SKILL.md) | core | Build 2-3 competing prototypes and compare before committing. |
| [build-the-lever](../skills/principle-build-the-lever/SKILL.md) | core | Build the tool that does or proves the work instead of doing it by hand. |
| [model-the-domain](../skills/principle-model-the-domain/SKILL.md) | architecture | Encode the domain in a structure instead of scattered conditionals. |
| [boundary-discipline](../skills/principle-boundary-discipline/SKILL.md) | architecture | Concentrate guards at system boundaries; trust internal types. |
| [type-system-discipline](../skills/principle-type-system-discipline/SKILL.md) | architecture | Make illegal states unrepresentable and parse external data at boundaries. |
| [make-operations-idempotent](../skills/principle-make-operations-idempotent/SKILL.md) | architecture | Converge to the same end state regardless of partial prior runs. |
| [migrate-callers-then-delete-legacy-apis](../skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | architecture | Migrate callers and delete the old API in the same wave. |
| [separate-before-serializing-shared-state](../skills/principle-separate-before-serializing-shared-state/SKILL.md) | architecture | Eliminate sharing first; serialize only when one shared writer is a real invariant. |
| [prove-it-works](../skills/principle-prove-it-works/SKILL.md) | verification | Verify against the real artifact, not a proxy or "it compiles". |
| [fix-root-causes](../skills/principle-fix-root-causes/SKILL.md) | verification | Trace each symptom back to the first place the system went wrong and fix it there. |
| [sequence-verifiable-units](../skills/principle-sequence-verifiable-units/SKILL.md) | verification | Break work into small units that each end in a verifiable check. |
| [test-behavior-not-implementation](../skills/principle-test-behavior-not-implementation/SKILL.md) | verification | Assert what users can observe, not internal implementation. |
| [explain-the-number](../skills/principle-explain-the-number/SKILL.md) | verification | Vet measured numbers before trusting, reporting, or acting on them. |
| [guard-the-context-window](../skills/principle-guard-the-context-window/SKILL.md) | delegation | Route bulk to subagents; keep summaries in the main thread. |
| [never-block-on-the-human](../skills/principle-never-block-on-the-human/SKILL.md) | delegation | Proceed on reversible work; reserve confirmation for irreversible actions. |
| [encode-lessons-in-structure](../skills/principle-encode-lessons-in-structure/SKILL.md) | meta | Encode the rule as a lint, metadata flag, runtime check, or script instead of more text. |

## Harness notes

- **Cursor extras not shipped here.** `/deslop`, `control-cli`, and `control-ui` ship in Cursor's `cursor-team-kit` plugin. `/create-skill` and `/autopilot` are Cursor built-ins.
- **Cursor custom mode.** Pick `/fm-mode` from the `/` menu and press `Option+Enter` (macOS) or `Alt+Enter` (Windows) to keep it active across turns. It pairs well with Cursor's `/loop` command.
- **Cursor automations.** Optional `automations/benny/` templates are included in the source repository only. Point Cursor at `automations/benny/FOR_AGENTS.md`.
- **Why no planning skill.** Most harnesses already include a built-in plan mode; `/fm-mode` covers structured plans when needed.
