import { Rule, Finding, ScannedFile } from "../types.js";

const SECRET_EXTENSIONS = /\.(js|jsx|ts|tsx|env|json)$/i;

interface SecretPattern {
  regex: RegExp;
  label: string;
}

const PREFIX_PATTERNS: SecretPattern[] = [
  { regex: /sk_live_[A-Za-z0-9]{4,}/, label: "Stripe secret key" },
  { regex: /pk_live_[A-Za-z0-9]{4,}/, label: "Stripe publishable key" },
  { regex: /AIza[A-Za-z0-9_-]{20,}/, label: "Google API key" },
  { regex: /AKIA[A-Z0-9]{12,}/, label: "AWS access key" },
];

const ASSIGNMENT_PATTERNS: SecretPattern[] = [
  { regex: /(?:password|passwd)\s*[:=]\s*["'`][^"'`]{4,}["'`]/i, label: "Hardcoded password" },
  { regex: /(?:secret|client_secret)\s*[:=]\s*["'`][^"'`]{4,}["'`]/i, label: "Hardcoded secret" },
  { regex: /(?:api_key|apiKey|api-key)\s*[:=]\s*["'`][^"'`]{4,}["'`]/i, label: "Hardcoded API key" },
  { regex: /(?:access_token|accessToken)\s*[:=]\s*["'`][^"'`]{4,}["'`]/i, label: "Hardcoded access token" },
];

const ALL_PATTERNS = [...PREFIX_PATTERNS, ...ASSIGNMENT_PATTERNS];

function maskValue(raw: string): string {
  if (raw.length <= 8) return raw.slice(0, 2) + "****";
  return raw.slice(0, 4) + "****" + raw.slice(-4);
}

function extractMatch(line: string, pattern: SecretPattern): string {
  const match = line.match(pattern.regex);
  if (!match) return "";
  return match[0];
}

export const exposedSecrets: Rule = {
  id: "EXPOSED_SECRETS",
  title: "Exposed Secrets",
  severity: "critical",

  detect(files: ScannedFile[]): Finding[] {
    const findings: Finding[] = [];

    for (const file of files) {
      if (!SECRET_EXTENSIONS.test(file.path)) continue;

      for (let i = 0; i < file.lines.length; i++) {
        const line = file.lines[i];

        for (const pattern of ALL_PATTERNS) {
          if (!pattern.regex.test(line)) continue;

          const raw = extractMatch(line, pattern);
          const masked = maskValue(raw);

          findings.push({
            id: "EXPOSED_SECRETS",
            title: `Exposed Secret — ${pattern.label}`,
            severity: "critical",
            file: file.path,
            line: i + 1,
            explanation: `A ${pattern.label.toLowerCase()} was found hardcoded in source code: ${masked}`,
            risk: "Secrets committed to source code can be extracted from git history, leaked in logs, or exposed in client bundles.",
            fix: "Move secrets to environment variables or a secrets manager. Add the file to .gitignore if it contains local overrides.",
          });

          break;
        }
      }
    }

    return findings;
  },
};
