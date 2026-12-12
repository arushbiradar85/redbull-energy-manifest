# OpenCode Session Shutdown Watcher Design

**Date:** 2026-12-13

## Intent

Once the OpenCode sessions working in this project have finished, shut down the Windows laptop after a two-minute grace period. The grace period lets a newly active session cancel an imminent shutdown.

## Goals

- Watch the shared OpenCode service's active-session API.
- Treat sessions as complete when no session in this project remains active.
- Start a visible 120-second Windows shutdown countdown only after all work is complete.
- Cancel the countdown if active work resumes.
- Log watcher decisions so the last observed state is auditable.
- Fail safely: do not shut down if the OpenCode API cannot be reached or its response is invalid.

## Non-goals

- Do not force-close applications or kill OpenCode.
- Do not modify OpenCode session state.
- Do not install a Windows Scheduled Task.
- Do not start the watcher or schedule the shutdown automatically when the script is created.

## Constraints and decisions

- Platform: Windows PowerShell.
- API: OpenCode V2 `/api/session/active`, with the server URL discovered from the installed `opencode-cli.exe` service status.
- Scope: sessions whose project directory is the current OpenCode Testings project.
- Exemption: the session that launches/coordinates the watcher is excluded so the watcher cannot wait on itself.
- Polling interval: 10 seconds.
- Shutdown mechanism: `shutdown.exe /s /t 120`, which displays Windows' native countdown and permits cancellation with `shutdown.exe /a`.
- Duplicate protection: a named Windows mutex prevents multiple watcher instances from running simultaneously.

## Approaches considered

1. **Standalone PowerShell watcher (selected):** Small, dependency-free, uses the documented OpenCode API, and provides both countdown and cancellation behavior.
2. **Windows Scheduled Task:** More persistent, but adds system configuration beyond the requested one-off behavior.
3. **Node/TypeScript watcher:** Matches the repository stack, but introduces unnecessary runtime and dependency overhead for a one-file Windows utility.

## Behavior

1. Resolve the OpenCode server URL and current project directory.
2. Acquire the single-watcher mutex; exit if another watcher is already active.
3. Every 10 seconds, request the active-session list.
4. Filter the list to sessions in the current project, excluding the coordinating session.
5. If any eligible session is active:
   - If a shutdown countdown is active, cancel it with `shutdown.exe /a`.
   - Log that the countdown was cancelled and continue polling.
6. If no eligible session is active:
   - If no countdown is active, start `shutdown.exe /s /t 120`.
   - If a countdown is already active, leave it unchanged.
7. On API failure or malformed responses, log the error and never initiate shutdown.
8. Handle Ctrl+C and process termination without issuing an unintended shutdown.

## Files

- `scripts/watch-opencode-and-shutdown.ps1`: watcher implementation and command-line parameters.
- `scripts/README.md`: concise usage, cancellation, logging, and troubleshooting instructions.

## Verification

- Use a dry-run/test mode that reports the decision without invoking `shutdown.exe`.
- Test the active-session, all-complete, API-failure, and countdown-cancellation branches.
- Run PowerShell syntax validation.
- Review the generated log to confirm the watcher recognizes the expected active and idle states.
