# Helti design

The `designer` agent (`.claude/agents/designer.md`) reads and updates this file in every design session. Keep it current and short.

## Penpot

- Instance: design.penpot.app (the hosted Penpot MCP server, connected in Claude Code through `/mcp`)
- Design file: _not set yet_
- Design system library: _not set yet_. If none exists, build it from the code tokens below.
- To work on designs: open the file in Penpot, open the **Penpot MCP** plugin, and click **Connect**.

## Design system

The code is the source of truth. Penpot mirrors it.

| Area | Code | Penpot |
| --- | --- | --- |
| Colors (light and dark) | `src/constants/theme.ts` → `Colors` | Library colors and tokens `color.<scheme>.<name>` |
| Spacing | `Spacing` (2, 4, 8, 16, 24, 32, 64) | Spacing tokens `spacing.<name>` |
| Radius | `Radius` (input 10, button 10, surface 12, feedback 8) | Border-radius tokens `radius.<name>` |
| Typography | `Typography` (display, title, heading, body, label, caption, button). Font: Spline Sans, then Inter | Library typographies with the same names |
| Components | `src/components/helti/` | Components `AppButton` (primary, secondary, text), `AppTextInput`, `AppText`, `AppFeedback` (info, success, warning, error), `AppScreen` |

## Decisions

- 2026-12-18: Visual direction: the existing black and white palette plus **one accent color** for actions and progress. The accent value is still to be proposed and approved.
- 2026-12-18: Every screen is designed in **light and dark**, at **iPhone 393×852** and **Android 412×915**.
- 2026-12-18: First round of screens:
  - Core workout flow: home, starting a workout, the active logger with sets and a rest timer, and the summary.
  - Routines: list, detail and builder.
  - Exercises and progress: exercise library, exercise detail with history, workout history and body measurements.
  - Sign-in and onboarding: sign-in, sign-up, password reset, plus onboarding for units and date of birth.

## Screens

_None yet._

## Open questions

- Which accent color to use.
- Which Penpot file and library to use.

## Changes the code still needs

_None yet._
