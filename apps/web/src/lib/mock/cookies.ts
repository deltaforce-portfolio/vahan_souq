/**
 * Demo stand-in for the browser's cookie store.
 *
 * With the real API, login responses set cookies and JavaScript never sees the tokens:
 *   __Host-at   access JWT (10 min), HttpOnly · Secure · SameSite, Path=/
 *   __Secure-rt refresh token, HttpOnly · Secure · SameSite, Path=/api/v1/auth/token/refresh
 *   vs_csrf     CSRF token, readable by JS, echoed back in the X-CSRF-Token header
 * The demo API runs in the page, so it returns those cookies in a `__cookies` field instead. The transport
 * (lib/api/api.ts) moves them in here and strips the field, so UI code never touches a token, just as in production.
 */
export const CSRF_COOKIE = "vs_csrf";
const JAR_KEY = "vs-demo-cookies-v1";

export interface SetCookies {
  at?: string | null;
  rt?: string | null;
  csrf?: string | null;
}
interface Jar {
  at: string | null;
  rt: string | null;
}

export function readJar(): Jar {
  try {
    const raw = localStorage.getItem(JAR_KEY);
    if (raw) return { at: null, rt: null, ...(JSON.parse(raw) as Partial<Jar>) };
  } catch {
    /* storage unavailable: behave as a browser with no cookies */
  }
  return { at: null, rt: null };
}

function writeCsrfCookie(value: string | null) {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = value
    ? `${CSRF_COOKIE}=${encodeURIComponent(value)}; Path=/; SameSite=Strict${secure}`
    : `${CSRF_COOKIE}=; Path=/; Max-Age=0; SameSite=Strict${secure}`;
}

/** Applies a demo response's Set-Cookie stand-in, and returns the response body without it. */
export function applySetCookies<T>(res: T): T {
  if (!res || typeof res !== "object" || !("__cookies" in res)) return res;
  const { __cookies, ...body } = res as T & { __cookies: SetCookies };
  const jar = readJar();
  if (__cookies.at !== undefined) jar.at = __cookies.at;
  if (__cookies.rt !== undefined) jar.rt = __cookies.rt;
  try {
    if (jar.at || jar.rt) localStorage.setItem(JAR_KEY, JSON.stringify(jar));
    else localStorage.removeItem(JAR_KEY);
  } catch {
    /* ignore: the session then lasts until reload */
  }
  if (__cookies.csrf !== undefined) writeCsrfCookie(__cookies.csrf);
  return (Object.keys(body).length ? body : undefined) as T;
}

/** Reads a cookie the page is allowed to see (only the CSRF token is). */
export function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
}
