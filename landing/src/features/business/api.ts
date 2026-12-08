import { type Business, businessSchema, fallbackBusiness } from "./business";

/** The page is regenerated every 5 minutes: a change made in the admin shows up on its own. */
export const BUSINESS_REVALIDATE_SECONDS = 300;

/** If the API takes longer than this, the page continues with the fallback information. */
export const BUSINESS_TIMEOUT_MS = 5000;

/**
 * HU-01: reads `GET /business`. It never throws: if the API is not configured,
 * does not respond, or responds with an error or invalid data, it returns the
 * fallback and the page still loads, without technical messages.
 */
export async function getBusiness(apiUrl = process.env.NEXT_PUBLIC_API_URL): Promise<Business> {
  if (!apiUrl) return fallbackBusiness();

  try {
    const base = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
    const response = await fetch(new URL("business", base), {
      next: { revalidate: BUSINESS_REVALIDATE_SECONDS, tags: ["business"] },
      signal: AbortSignal.timeout(BUSINESS_TIMEOUT_MS),
    });
    if (!response.ok) return fallbackBusiness();

    const parsed = businessSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : fallbackBusiness();
  } catch {
    return fallbackBusiness();
  }
}
