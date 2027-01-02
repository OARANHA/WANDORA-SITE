import { readFile } from "node:fs/promises";

const TOKEN_RE = /^[A-Za-z0-9._~-]{24,4096}$/;
const INTERNAL_INTAKE_PATH = "/internal/v1/platform/intake/elus360-hire";
const PRIVATE_HTTP_HOSTS = new Set([
  "wandora-platform-admin",
  "127.0.0.1",
  "localhost",
  "[::1]",
]);

export type IntakeConfig = { url: string; token: string };

export async function readIntakeConfig(): Promise<IntakeConfig | null> {
  const rawUrl = process.env.WANDORA_HIRE_INTAKE_URL?.trim() ?? "";
  if (!rawUrl) return null;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  const privateHttp = parsed.protocol === "http:" && PRIVATE_HTTP_HOSTS.has(parsed.hostname);
  if (parsed.protocol !== "https:" && !privateHttp) return null;
  if (parsed.username || parsed.password || parsed.search || parsed.hash) return null;
  if (parsed.pathname !== INTERNAL_INTAKE_PATH) return null;

  let token = "";
  const tokenFile = process.env.WANDORA_HIRE_INTAKE_TOKEN_FILE?.trim() ?? "";
  if (tokenFile) {
    if (!tokenFile.startsWith("/")) return null;
    try {
      token = (await readFile(/*turbopackIgnore: true*/ tokenFile, "utf8")).trim();
    } catch {
      return null;
    }
  } else {
    token = process.env.WANDORA_HIRE_INTAKE_TOKEN?.trim() ?? "";
  }
  if (!TOKEN_RE.test(token)) return null;
  return { url: parsed.toString(), token };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || "local";
}

const buckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  max: number,
  windowMs: number,
): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  if (buckets.size > 2000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  if (current.count >= max) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
  current.count += 1;
  return { ok: true };
}
