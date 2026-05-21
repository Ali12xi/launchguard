import { Rule, ScanResult, ScannedFile, Finding, Severity } from "./types.js";
import { frontendOnlyAuth } from "./rules/frontendOnlyAuth.js";
import { exposedSecrets } from "./rules/exposedSecrets.js";
import { missingRateLimiting } from "./rules/missingRateLimiting.js";
import { openAdminRoutes } from "./rules/openAdminRoutes.js";

const ALL_RULES: Rule[] = [
  frontendOnlyAuth,
  exposedSecrets,
  missingRateLimiting,
  openAdminRoutes,
];

const SEVERITY_WEIGHTS: Record<Severity, number> = {
  critical: 40,
  high: 20,
  medium: 10,
  low: 5,
};

function calculateScore(findings: Finding[]): number {
  const totalPenalty = findings.reduce(
    (sum, f) => sum + (SEVERITY_WEIGHTS[f.severity] ?? 0),
    0
  );
  return Math.max(0, 100 - totalPenalty);
}

export function runScan(files: ScannedFile[], projectPath: string): ScanResult {
  const start = performance.now();
  const findings: Finding[] = [];

  for (const rule of ALL_RULES) {
    const ruleFindings = rule.detect(files);
    findings.push(...ruleFindings);
  }

  const score = calculateScore(findings);
  const durationMs = Math.round(performance.now() - start);

  return { score, findings, projectPath, filesScanned: files.length, durationMs };
}
