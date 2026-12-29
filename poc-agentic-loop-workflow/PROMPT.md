# For developers to read:

## How to Loop

1. To run `loop.ps1`:
   (a) New Session: `.\poc-agentic-loop-workflow\loop.ps1 -New -Model "gpt-6.2-sol" -ReasoningEffort medium`
   (b) Existing Session: `.\poc-agentic-loop-workflow\loop.ps1 -Existing -SessionId "01a2b858-4e49-79e0-8fde-e5011726afe9" -Model "gpt-6.2-sol" -ReasoningEffort medium`

(\*) `/status` to view Codex Session ID.

FYI: Specialised loop for improving and enhancing UI/UX, not implementing core features.

---

# For agents to read:

## Goal

To iteratively improve and enhance the frontend UI/UX of the software production as a polished and ready to be published app for consumers.

## Constraints

- Omit from using git in your work. In any circumstances possible, you are not allowed to use git.
- Omit from implementing critical, large scale, or core features in your work. You are only allowed to implement small scale features that help in polishing the UI/UX. Examples of allowed work to be done is adjusting widget parameters (e.g. borderRadius), animations, shadows, and backgrounds. These are the suggested examples, but not limited to.
- Do not alter the main design, features, and ideas of the current implementation. Never introduce drastic or major changes. I repeat that never introduce drastic changes.

## Phase 1: UI/UX

- Deploy 3 subagents that are expert in UI/UX design.
- Each of the subagents goes through the app to find potential improvements in terms of the UI/UX using the emulator (`flutter emulators --launch Pixel_9`).
- Then, they draft up all of their proposed ideas and exchange with each other to provide additional suggestions.
- Finally, they discuss and should reach a consensus on what should be decided to be presented as proposed UI/UX changes in a written document e.g. `ui-ux-proposal-01` (stored in `.agents\agentic-loop-workflow (POC)\ui-ux-proposal`).

## Phase 2: Technical Plan

- An expert software engineer principal subagent is deployed to review the relevant `ui-ux-proposal` to transform it into a technical plan that can be implemented by the software development team (plan is stored in `.agents\agentic-loop-workflow (POC)\technical-plan` as e.g. `technical-plan-01`).

## Phase 3: Execution

- The software development team consists of 2 expert software engineer subagents that specialise in frontend development that always prioritises the user's experience.
- Pair-programming methodology is enforced upon the subagents to do the implementations according to the technical plan. They implement, review, and verify their implementations.
- Implementations are then reviewed by the software engineer principal subagent to ensure coding best practices (especially the folder/file structure of this project) for feature efficiency and effectiveness.

## Phase 4: Review

- The UI/UX subagents review each of the changes and feedback to the software engineer principal subagent on any issues found.
- Once everyone reaches a consensus, the proposal and plan is official closed for the current improvement iteration.

## Phase 5: Loop Iteration

- Upon completion of an iteration, loop back to `Phase 1` to start a new iteration.

---

# Manual Prompt
