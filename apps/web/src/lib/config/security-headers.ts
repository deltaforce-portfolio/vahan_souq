/**
 * Response headers for the web app (next.config.ts → headers()). A static export has no server, so it can't send them.
 *
 * Scripts and styles keep 'unsafe-inline': pages are prerendered, so a per-request nonce isn't possible, and Next streams
 * its data in inline scripts. The policy still blocks scripts, frames, plugins and form posts to or from other sites.
 *
 * When the media CDN, the API on another host, analytics or a payment page arrive, add their origin to the one directive
 * that needs it (img-src, connect-src, script-src or form-action). Don't widen default-src.
 */
interface Options {
  /** `next dev` needs eval for fast refresh and a websocket for hot reload. */
  dev?: boolean;
  /** The public site runs on https; plain http (localhost) must not be upgraded. */
  https?: boolean;
}

export function contentSecurityPolicy({ dev = false, https = false }: Options = {}): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:", // data: and blob: are previews of photos a dealer has just picked
    "media-src 'self' blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws: wss:" : ""}`,
    "manifest-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(https ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export function securityHeaders(options: Options = {}): { key: string; value: string }[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    // Other sites see only our address, never the page or its query (searches, reset and activation links).
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    // One year. Add includeSubDomains / preload only once every subdomain is known to be on https.
    ...(options.https ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
  ];
}
