// Vitest stub for the "server-only" package — Next.js's webpack build
// aliases this to a no-op for server bundles; outside that build (here,
// under Vitest) the real package throws unconditionally. This mirrors
// that no-op so lib modules that import "server-only" (a real, correct
// guard against accidental client-bundle imports in the app) stay
// testable without weakening the guard in actual app code.
export {};
