import { Rule, Finding, ScannedFile } from "../types.js";

const ADMIN_PATH = /[/\\](admin|admin-panel|admin-dashboard)[/\\.]|[/\\]admin\.(ts|js|mjs|cjs)$/i;

const ADMIN_ROUTE_PATTERNS = [
  /['"`]\/admin/i,
  /['"`]\/api\/admin/i,
  /['"`]\/dashboard\/admin/i,
];

const HANDLER_PATTERNS = [
  /export\s+(async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)/,
  /app\.(get|post|put|patch|delete)\s*\(/i,
  /router\.(get|post|put|patch|delete)\s*\(/i,
  /export\s+(default\s+)?(async\s+)?function\s+handler/i,
  /module\.exports\s*=/i,
];

const ADMIN_AUTH_PATTERNS = [
  /isAdmin/i,
  /requireAdmin/i,
  /verifyAdmin/i,
  /checkAdmin/i,
  /ensureAdmin/i,
  /adminOnly/i,
  /adminMiddleware/i,
  /role\s*===?\s*['"`]admin['"`]/i,
  /role\s*===?\s*['"`]ADMIN['"`]/,
  /\.role\s*===?\s*['"`]admin['"`]/i,
  /roles?\s*\.\s*includes\s*\(\s*['"`]admin['"`]/i,
  /hasRole\s*\(\s*['"`]admin['"`]/i,
  /hasPermission/i,
  /checkPermission/i,
  /requireRole/i,
  /authorize\s*\(\s*['"`]admin['"`]/i,
  /rbac/i,
  /accessControl/i,
];

function isAdminFile(file: ScannedFile): boolean {
  if (ADMIN_PATH.test(file.path)) return true;
  return file.lines.some((line) => ADMIN_ROUTE_PATTERNS.some((p) => p.test(line)));
}

function hasHandlers(file: ScannedFile): boolean {
  return file.lines.some((line) => HANDLER_PATTERNS.some((p) => p.test(line)));
}

function firstHandlerLine(file: ScannedFile): number {
  for (let i = 0; i < file.lines.length; i++) {
    if (HANDLER_PATTERNS.some((p) => p.test(file.lines[i]))) return i + 1;
  }
  return 1;
}

export const openAdminRoutes: Rule = {
  id: "OPEN_ADMIN_ROUTES",
  title: "Open Admin Routes",
  severity: "critical",

  detect(files: ScannedFile[]): Finding[] {
    const adminFiles = files.filter((f) => isAdminFile(f) && hasHandlers(f));

    if (adminFiles.length === 0) return [];

    const allFiles = files;
    const hasAdminAuth = allFiles.some((file) =>
      file.lines.some((line) => ADMIN_AUTH_PATTERNS.some((p) => p.test(line)))
    );

    if (hasAdminAuth) return [];

    const target = adminFiles[0];
    const line = firstHandlerLine(target);

    return [
      {
        id: "OPEN_ADMIN_ROUTES",
        title: "Open Admin Routes",
        severity: "critical",
        file: target.path,
        line,
        explanation:
          "Admin route handlers were detected without explicit admin role verification. Note: framework-level or external middleware protection may exist but was not detected in the source.",
        risk:
          "Admin routes appear unprotected. Any authenticated user — or anonymous attacker — may access administrative functions.",
        fix:
          "Add explicit role verification: check for admin role from session or JWT before executing the handler.",
      },
    ];
  },
};
