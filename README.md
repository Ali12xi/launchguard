# LaunchGuard

**Launch readiness scanner for AI-built apps.**
Detect critical security and architecture risks before going live.

> AI builders ship faster than they secure. LaunchGuard is the last check before you go live.

## Why LaunchGuard?

Tools like Cursor, Bolt, and Lovable make it possible to build full-stack apps in hours. But speed creates blind spots — hardcoded secrets, frontend-only auth, unprotected admin panels, missing rate limits.

LaunchGuard scans your project and returns a launch readiness verdict: what's safe, what's risky, and what will get you breached.

No AI calls. No cloud. No dependencies beyond your terminal. Just fast, deterministic, rule-based detection.

## Quick Start

```bash
npx launchguard scan ./your-project
```

Or install globally:

```bash
npm install -g launchguard
launchguard scan ./your-project
```

## What It Detects

| Rule | Severity | What it catches |
|------|----------|----------------|
| **Frontend-Only Auth** | Critical | Auth logic in the browser with no server-side validation |
| **Exposed Secrets** | Critical | Hardcoded API keys, tokens, passwords in source files |
| **Open Admin Routes** | Critical | Admin endpoints with no role verification |
| **Missing Rate Limiting** | High | Public API routes with no throttling or rate limiting |

## Example Output

```
  ██╗      █████╗ ██╗   ██╗███╗   ██╗ ██████╗██╗  ██╗
  ██║     ██╔══██╗██║   ██║████╗  ██║██╔════╝██║  ██║
  ██║     ███████║██║   ██║██╔██╗ ██║██║     ███████║
  ██║     ██╔══██║██║   ██║██║╚██╗██║██║     ██╔══██║
  ███████╗██║  ██║╚██████╔╝██║ ╚████║╚██████╗██║  ██║
  ╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝╚═╝  ╚═╝

  v1.0.0  │  May 21, 2026, 14:30:00  │  ./my-project

════════════════════════════════════════════════════════════════

  🛑  DO NOT LAUNCH

  Launch Readiness:  ████░░░░░░░░░░░░░░░░  20%

════════════════════════════════════════════════════════════════

  🔴 CRITICAL (2 findings)
  ────────────────────────────────────────────────────────────────

  1.  Frontend-Only Authentication
      src/auth.js:12

      Explanation
      Authentication appears to exist only in the frontend.

      Risk
      Attackers can bypass the UI and directly access protected endpoints.

      Fix
      Add server-side session or token validation middleware.

  2.  Exposed Secret — Stripe secret key
      src/config.ts:3

      Explanation
      A stripe secret key was found hardcoded in source code: sk_l****p7dc

      Risk
      Secrets committed to source code can be extracted from git history.

      Fix
      Move secrets to environment variables or a secrets manager.

────────────────────────────────────────────────────────────────

  📊  Scan Summary

  Files scanned:   42
  Scan duration:   12ms
  Total findings:  2
  Breakdown:      2 critical

════════════════════════════════════════════════════════════════

  📋  Next Steps

  →  2 critical findings must be fixed before launch.
     These are exploitable vulnerabilities or severe architectural gaps.
```

<!-- ## Screenshots -->
<!-- ![LaunchGuard scan output](screenshots/scan-output.png) -->

## Adding Custom Rules

Create a new file in `src/rules/`:

```ts
import { Rule, Finding, ScannedFile } from "../types.js";

export const yourRule: Rule = {
  id: "YOUR_RULE_ID",
  title: "Human-Readable Title",
  severity: "high",
  detect(files: ScannedFile[]): Finding[] {
    // detection logic
    return [];
  },
};
```

Register it in `src/scanner.ts` inside the `ALL_RULES` array.

## Scoring

| Severity | Score Penalty |
|----------|--------------|
| Critical | -40 |
| High | -20 |
| Medium | -10 |
| Low | -5 |

Score starts at 100. Exit code is `1` if any critical findings exist — useful for CI/CD gates.

## Philosophy

Most security tools are built for security teams. LaunchGuard is built for builders — solo devs, indie hackers, and small teams shipping AI-generated apps who need a sanity check before going live.

It doesn't replace a full security audit. It catches the things that get you breached in the first week.

## License

MIT
