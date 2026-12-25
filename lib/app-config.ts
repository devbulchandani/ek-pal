export const DEFAULT_APP_NAME = "Ek Pal";
export const DEFAULT_APP_URL = "http://localhost:3000";

/** Public, safe to expose: these two NEXT_PUBLIC_* values never hold secrets. */
export function getPublicAppName(): string {
  const value = process.env.NEXT_PUBLIC_APP_NAME?.trim();
  return value || DEFAULT_APP_NAME;
}

export function getPublicAppUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!raw) return DEFAULT_APP_URL;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return DEFAULT_APP_URL;
    }
    return url.toString().replace(/\/$/, "");
  } catch {
    return DEFAULT_APP_URL;
  }
}
