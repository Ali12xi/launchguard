// Frontend auth storage patterns
export const FRONTEND_AUTH_STORAGE = [
  /localStorage\s*\.\s*(getItem|setItem|removeItem)\s*\(\s*['"`][^'"`]*(token|auth|session|jwt|user)[^'"`]*['"`]/i,
  /sessionStorage\s*\.\s*(getItem|setItem|removeItem)\s*\(\s*['"`][^'"`]*(token|auth|session|jwt|user)[^'"`]*['"`]/i,
  /localStorage\s*\[\s*['"`][^'"`]*(token|auth|session|jwt)[^'"`]*['"`]\s*\]/i,
  /sessionStorage\s*\[\s*['"`][^'"`]*(token|auth|session|jwt)[^'"`]*['"`]\s*\]/i,
];

// Frontend auth guard patterns
export const FRONTEND_AUTH_GUARDS = [
  /isLoggedIn|isAuthenticated|isAuthorized/i,
  /redirect\s*\(\s*['"`][^'"`]*login[^'"`]*['"`]\s*\)/i,
  /router\s*\.\s*(push|replace|navigate)\s*\(\s*['"`][^'"`]*login[^'"`]*['"`]/i,
  /ProtectedRoute|RequireAuth|AuthGuard|PrivateRoute/i,
  /useAuth\s*\(\s*\)|useSession\s*\(\s*\)/i,
  /\bif\s*\(\s*!?\s*(user|auth|token|session)\s*\)/i,
];

// Backend validation patterns
export const BACKEND_VALIDATION = [
  /jwt\s*\.\s*verify\s*\(/i,
  /verifyToken|validateToken|decodeToken/i,
  /passport\s*\.\s*(authenticate|use)\s*\(/i,
  /requireAuth|authMiddleware|isAuthenticated|verifyJWT/i,
  /session\s*\.\s*(user|userId|isAuthenticated)/i,
  /req\s*\.\s*(user|session|isAuthenticated)/i,
  /bearerStrategy|jwtStrategy|localStrategy/i,
  /app\s*\.\s*use\s*\([^)]*auth/i,
  /router\s*\.\s*(get|post|put|patch|delete)\s*\([^,]+,\s*[a-zA-Z]*[Aa]uth/i,
  /middleware.*auth|auth.*middleware/i,
  /checkAuth|ensureAuth|authenticate/i,
];
