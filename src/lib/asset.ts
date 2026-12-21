/**
 * Prefix for files in /public. Empty locally; set to "/<repo-name>" by the GitHub Pages build,
 * where the site is served from https://<user>.github.io/<repo-name>/. Next.js adds it to links
 * and its own files automatically, but not to plain <img src> or CSS mask URLs, so use asset() for those.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE_PATH}${path}`;
