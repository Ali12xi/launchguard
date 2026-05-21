export type Severity = "critical" | "high" | "medium" | "low";

export interface Finding {
  id: string;
  title: string;
  severity: Severity;
  file: string;
  line: number;
  explanation: string;
  risk: string;
  fix: string;
}

export interface ScanResult {
  score: number;
  findings: Finding[];
  projectPath: string;
  filesScanned: number;
  durationMs: number;
}

export interface ScannedFile {
  path: string;
  content: string;
  lines: string[];
}

export interface Rule {
  id: string;
  title: string;
  severity: Severity;
  detect(files: ScannedFile[]): Finding[];
}
