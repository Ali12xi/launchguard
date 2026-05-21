import chalk, { type ChalkInstance } from "chalk";
import { ScanResult, Finding, Severity } from "./types.js";
import { relative } from "path";

const VERSION = "1.0.0";

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"];

const SEVERITY_COLORS: Record<Severity, ChalkInstance> = {
  critical: chalk.red.bold,
  high: chalk.hex("#FF8800").bold,
  medium: chalk.yellow.bold,
  low: chalk.gray.bold,
};

const SEVERITY_DOTS: Record<Severity, string> = {
  critical: "\u{1F534}",
  high: "\u{1F7E0}",
  medium: "\u{1F7E1}",
  low: "\u{1F535}",
};

const SEVERITY_LABELS: Record<Severity, string> = {
  critical: "CRITICAL",
  high: "HIGH",
  medium: "MEDIUM",
  low: "LOW",
};

const DIVIDER = chalk.dim("─".repeat(64));
const THICK_DIVIDER = chalk.dim("═".repeat(64));

function timestamp(): string {
  const now = new Date();
  return now.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function renderHeader(projectPath: string): string {
  const lines = [
    "",
    chalk.bold.cyan("  ██╗      █████╗ ██╗   ██╗███╗   ██╗ ██████╗██╗  ██╗"),
    chalk.bold.cyan("  ██║     ██╔══██╗██║   ██║████╗  ██║██╔════╝██║  ██║"),
    chalk.bold.cyan("  ██║     ███████║██║   ██║██╔██╗ ██║██║     ███████║"),
    chalk.bold.cyan("  ██║     ██╔══██║██║   ██║██║╚██╗██║██║     ██╔══██║"),
    chalk.bold.cyan("  ███████╗██║  ██║╚██████╔╝██║ ╚████║╚██████╗██║  ██║"),
    chalk.bold.cyan("  ╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝╚═╝  ╚═╝"),
    "",
    `  ${chalk.dim("v" + VERSION)}  ${chalk.dim("│")}  ${chalk.dim(timestamp())}  ${chalk.dim("│")}  ${chalk.dim(projectPath)}`,
    "",
    THICK_DIVIDER,
  ];
  return lines.join("\n");
}

function renderVerdict(score: number): string {
  let verdictText: string;
  let bar: string;

  if (score >= 80) {
    verdictText = chalk.green.bold("  ✅  READY TO LAUNCH");
    bar = renderScoreBar(score, chalk.green);
  } else if (score >= 50) {
    verdictText = chalk.yellow.bold("  ⚠️   NEEDS ATTENTION");
    bar = renderScoreBar(score, chalk.yellow);
  } else {
    verdictText = chalk.red.bold("  \u{1F6D1}  DO NOT LAUNCH");
    bar = renderScoreBar(score, chalk.red);
  }

  const lines = [
    "",
    verdictText,
    "",
    `  ${chalk.bold("Launch Readiness:")}  ${bar}  ${chalk.bold(score + "%")}`,
    "",
    THICK_DIVIDER,
  ];
  return lines.join("\n");
}

function renderScoreBar(score: number, color: ChalkInstance): string {
  const total = 20;
  const filled = Math.round((score / 100) * total);
  const empty = total - filled;
  return color("█".repeat(filled)) + chalk.dim("░".repeat(empty));
}

function countBySeverity(findings: Finding[]): Record<Severity, number> {
  const counts: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;
  return counts;
}

function renderSeverityHeader(severity: Severity, count: number): string {
  const dot = SEVERITY_DOTS[severity];
  const color = SEVERITY_COLORS[severity];
  const label = SEVERITY_LABELS[severity];
  return `${dot} ${color(`${label} (${count} finding${count > 1 ? "s" : ""})`)}`;
}

function renderFinding(finding: Finding, projectPath: string, index: number): string {
  const color = SEVERITY_COLORS[finding.severity];
  const relPath = relative(projectPath, finding.file);

  const lines = [
    "",
    `  ${color((index + 1) + ".")}  ${chalk.bold(finding.title)}`,
    `      ${chalk.dim(relPath + ":" + finding.line)}`,
    "",
    `      ${chalk.bold("Explanation")}`,
    `      ${finding.explanation}`,
    "",
    `      ${chalk.bold("Risk")}`,
    `      ${finding.risk}`,
    "",
    `      ${chalk.bold("Fix")}`,
    `      ${finding.fix}`,
  ];

  return lines.join("\n");
}

function renderNextSteps(counts: Record<Severity, number>): string {
  const lines: string[] = [
    "",
    THICK_DIVIDER,
    "",
    `  ${chalk.bold.white("\u{1F4CB}  Next Steps")}`,
    "",
  ];

  if (counts.critical > 0) {
    lines.push(
      `  ${chalk.red("→")}  ${chalk.red.bold(counts.critical + " critical")} finding${counts.critical > 1 ? "s" : ""} must be fixed ${chalk.red.bold("before launch")}.`
    );
    lines.push(`     These are exploitable vulnerabilities or severe architectural gaps.`);
    lines.push("");
  }

  if (counts.high > 0) {
    lines.push(
      `  ${chalk.hex("#FF8800")("→")}  ${chalk.hex("#FF8800").bold(counts.high + " high")} finding${counts.high > 1 ? "s" : ""} should be fixed ${chalk.hex("#FF8800").bold("this week")}.`
    );
    lines.push(`     These represent meaningful risk under real-world traffic.`);
    lines.push("");
  }

  if (counts.medium > 0) {
    lines.push(
      `  ${chalk.yellow("→")}  ${chalk.yellow.bold(counts.medium + " medium")} finding${counts.medium > 1 ? "s" : ""} — schedule a review soon.`
    );
    lines.push("");
  }

  if (counts.low > 0) {
    lines.push(
      `  ${chalk.dim("→")}  ${chalk.dim(counts.low + " low")} finding${counts.low > 1 ? "s" : ""} — address when convenient.`
    );
    lines.push("");
  }

  if (counts.critical === 0 && counts.high === 0 && counts.medium === 0 && counts.low === 0) {
    lines.push(`  ${chalk.green("✔")}  No action items. Ship it!`);
    lines.push("");
  }

  return lines.join("\n");
}

function renderStats(result: ScanResult, counts: Record<Severity, number>): string {
  const lines = [
    DIVIDER,
    "",
    `  ${chalk.bold.white("\u{1F4CA}  Scan Summary")}`,
    "",
    `  ${chalk.dim("Files scanned:")}   ${result.filesScanned}`,
    `  ${chalk.dim("Scan duration:")}   ${result.durationMs}ms`,
    `  ${chalk.dim("Total findings:")}  ${result.findings.length}`,
  ];

  const parts: string[] = [];
  for (const sev of SEVERITY_ORDER) {
    if (counts[sev] > 0) {
      parts.push(SEVERITY_COLORS[sev](`${counts[sev]} ${sev}`));
    }
  }
  if (parts.length > 0) {
    lines.push(`  ${chalk.dim("Breakdown:")}      ${parts.join(chalk.dim("  │  "))}`);
  }

  lines.push("");

  return lines.join("\n");
}

export function printReport(result: ScanResult): void {
  const { score, findings, projectPath } = result;
  const counts = countBySeverity(findings);

  console.log(renderHeader(projectPath));
  console.log(renderVerdict(score));

  if (findings.length === 0) {
    console.log("");
    console.log(chalk.green.bold("  ✨  No issues detected. Your project looks launch-ready!"));
    console.log(renderStats(result, counts));
    console.log(renderNextSteps(counts));
    console.log("");
    return;
  }

  let findingIndex = 0;
  for (const severity of SEVERITY_ORDER) {
    const group = findings.filter((f) => f.severity === severity);
    if (group.length === 0) continue;

    console.log("");
    console.log(`  ${renderSeverityHeader(severity, group.length)}`);
    console.log(`  ${DIVIDER}`);

    for (const finding of group) {
      console.log(renderFinding(finding, projectPath, findingIndex));
      findingIndex++;
    }

    console.log("");
  }

  console.log(renderStats(result, counts));
  console.log(renderNextSteps(counts));
  console.log("");
}
