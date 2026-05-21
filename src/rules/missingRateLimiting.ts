import { Rule, Finding, ScannedFile } from "../types.js";

const BACKEND_EXTENSIONS = /\.(js|ts|mjs|cjs)$/i;

const ROUTE_PATTERNS = [
  /app\.(post|put|patch|delete)\s*\(/i,
  /router\.(post|put|patch|delete)\s*\(/i,
  /export\s+(async\s+)?function\s+(POST|PUT|PATCH|DELETE)/,
  /app\.(get|all)\s*\(\s*['"`]\/api\//i,
  /router\.(get|all)\s*\(\s*['"`]\/api\//i,
  /\/api\/chat/i,
  /\/api\/auth/i,
  /\/api\/login/i,
  /\/api\/register/i,
  /\/api\/signup/i,
  /\/api\/webhook/i,
];

const RATE_LIMIT_PATTERNS = [
  /express-rate-limit/i,
  /rateLimit\s*\(/i,
  /rate_limit/i,
  /rateLimiter/i,
  /RateLimiterMemory|RateLimiterRedis/i,
  /throttle/i,
  /slowDown\s*\(/i,
  /sliding.?window/i,
  /token.?bucket/i,
  /leaky.?bucket/i,
  /@upstash\/ratelimit/i,
  /Ratelimit/,
  /limiter\s*[:=]/i,
  /requestLimit/i,
  /too.?many.?requests/i,
  /429/,
];

function hasRoutePatterns(file: ScannedFile): { matched: boolean; line: number } {
  for (let i = 0; i < file.lines.length; i++) {
    if (ROUTE_PATTERNS.some((p) => p.test(file.lines[i]))) {
      return { matched: true, line: i + 1 };
    }
  }
  return { matched: false, line: 1 };
}

export const missingRateLimiting: Rule = {
  id: "MISSING_RATE_LIMITING",
  title: "Missing Rate Limiting",
  severity: "high",

  detect(files: ScannedFile[]): Finding[] {
    const backendFiles = files.filter((f) => BACKEND_EXTENSIONS.test(f.path));

    let routeFile: ScannedFile | null = null;
    let routeLine = 1;

    for (const file of backendFiles) {
      const result = hasRoutePatterns(file);
      if (result.matched) {
        routeFile = file;
        routeLine = result.line;
        break;
      }
    }

    if (!routeFile) return [];

    const hasRateLimiting = backendFiles.some((file) =>
      file.lines.some((line) => RATE_LIMIT_PATTERNS.some((p) => p.test(line)))
    );

    if (hasRateLimiting) return [];

    return [
      {
        id: "MISSING_RATE_LIMITING",
        title: "Missing Rate Limiting",
        severity: "high",
        file: routeFile.path,
        line: routeLine,
        explanation:
          "No application-level rate limiting was detected for public API endpoints. Note: infrastructure-level protection (e.g., CDN, API gateway, or cloud WAF) may still exist externally.",
        risk:
          "Without rate limiting, bots or attackers may abuse public endpoints through brute-force attempts, credential stuffing, or excessive requests — potentially generating significant API or infrastructure costs.",
        fix:
          "Add request throttling or rate limiting middleware (e.g., express-rate-limit, @upstash/ratelimit, or a custom sliding-window limiter) to public-facing routes.",
      },
    ];
  },
};
