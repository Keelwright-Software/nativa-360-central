/** Base URL of the Nativa 360 API (`NEXT_PUBLIC_API_URL`, see .env.local.example). */
export function apiUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
  return `${base}${path}`;
}
