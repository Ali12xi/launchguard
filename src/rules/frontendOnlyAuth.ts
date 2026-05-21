import { Rule, Finding, ScannedFile } from "../types.js";
import {
  FRONTEND_AUTH_STORAGE,
  FRONTEND_AUTH_GUARDS,
  BACKEND_VALIDATION,
} from "../utils/patterns.js";

const FRONTEND_EXTENSIONS = /\.(js|jsx|ts|tsx|vue|svelte)$/i;
const BACKEND_EXTENSIONS = /\.(js|ts|mjs|cjs|py|go|rb|java|php|cs)$/i;

function matchesAnyPattern(line: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(line));
}

function firstMatchLine(lines: string[], patterns: RegExp[]): number {
  for (let i = 0; i < lines.length; i++) {
    if (matchesAnyPattern(lines[i], patterns)) return i + 1;
  }
  return 1;
}

function isFrontendFile(filePath: string): boolean {
  const lower = filePath.toLowerCase();
  return (
    FRONTEND_EXTENSIONS.test(filePath) &&
    (lower.includes("/src/") ||
      lower.includes("/app/") ||
      lower.includes("/pages/") ||
      lower.includes("/components/") ||
      lower.includes("/views/") ||
      lower.includes("/client/") ||
      lower.includes("/frontend/") ||
      !lower.includes("/server/") &&
      !lower.includes("/api/") &&
      !lower.includes("/routes/") &&
      !lower.includes("/middleware/") &&
      !lower.includes("/controllers/"))
  );
}

function isBackendFile(filePath: string): boolean {
  const lower = filePath.toLowerCase();
  return (
    BACKEND_EXTENSIONS.test(filePath) &&
    (lower.includes("/server/") ||
      lower.includes("/api/") ||
      lower.includes("/routes/") ||
      lower.includes("/middleware/") ||
      lower.includes("/controllers/") ||
      lower.includes("/backend/") ||
      lower.endsWith("server.js") ||
      lower.endsWith("server.ts") ||
      lower.endsWith("app.js") ||
      lower.endsWith("app.ts") ||
      lower.endsWith("index.js") ||
      lower.endsWith("index.ts"))
  );
}

export const frontendOnlyAuth: Rule = {
  id: "FRONTEND_ONLY_AUTH",
  title: "Frontend-Only Authentication",
  severity: "critical",

  detect(files: ScannedFile[]): Finding[] {
    const frontendFiles = files.filter((f) => isFrontendFile(f.path));
    const backendFiles = files.filter((f) => isBackendFile(f.path));

    let frontendAuthFile: ScannedFile | null = null;
    let frontendAuthLine = 1;

    for (const file of frontendFiles) {
      const hasStorage = file.lines.some((line) =>
        matchesAnyPattern(line, FRONTEND_AUTH_STORAGE)
      );
      const hasGuard = file.lines.some((line) =>
        matchesAnyPattern(line, FRONTEND_AUTH_GUARDS)
      );

      if (hasStorage || hasGuard) {
        frontendAuthFile = file;
        frontendAuthLine = firstMatchLine(file.lines, [
          ...FRONTEND_AUTH_STORAGE,
          ...FRONTEND_AUTH_GUARDS,
        ]);
        break;
      }
    }

    if (!frontendAuthFile) return [];

    const hasBackendValidation = backendFiles.some((file) =>
      file.lines.some((line) =>
        matchesAnyPattern(line, BACKEND_VALIDATION)
      )
    );

    if (hasBackendValidation) return [];

    return [
      {
        id: "FRONTEND_ONLY_AUTH",
        title: "Frontend-Only Authentication",
        severity: "critical",
        file: frontendAuthFile.path,
        line: frontendAuthLine,
        explanation:
          "Authentication appears to exist only in the frontend. No server-side token or session validation was detected.",
        risk:
          "Attackers can bypass the UI and directly access protected endpoints without any credentials.",
        fix:
          "Add server-side session or token validation middleware (e.g., jwt.verify, passport, or custom auth middleware) to every protected route.",
      },
    ];
  },
};
