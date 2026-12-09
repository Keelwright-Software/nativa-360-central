import { z } from "zod";

/**
 * Response of `GET /v1/business` (HU-01). Fields without data arrive as `null`.
 * Field names match the API and the `business` table.
 */
export const businessSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable(),
  address: z.string().nullable(),
  phone: z.string().nullable(),
  whatsapp: z.string().nullable(),
  email: z.string().nullable(),
  opening_hours: z.string().nullable(),
  instagram_url: z.string().nullable(),
  facebook_url: z.string().nullable(),
});

export type Business = z.infer<typeof businessSchema>;

/** Store address from the SRS; it is shown even when the API does not respond. */
export const FALLBACK_ADDRESS = "50 m este de la Municipalidad de Pérez Zeledón";

/**
 * Minimum information when the API does not respond (RNF-03): name, address
 * and, if configured, the phone from `FALLBACK_PHONE`. Everything else is hidden.
 */
export function fallbackBusiness(phone = process.env.FALLBACK_PHONE): Business {
  const trimmedPhone = phone?.trim() ?? "";
  return {
    name: "Nativa 360",
    description: null,
    address: FALLBACK_ADDRESS,
    phone: trimmedPhone.length > 0 ? trimmedPhone : null,
    whatsapp: null,
    email: null,
    opening_hours: null,
    instagram_url: null,
    facebook_url: null,
  };
}

/** `tel:` link with the Costa Rica country code, to call from a phone. */
export function phoneLink(phone: string): string {
  return `tel:+506${phone.replace(/\D/g, "")}`;
}

/** Google map without an API key, centered on the store address. */
export function mapEmbedUrl(address: string): string {
  const query = encodeURIComponent(`${address}, Pérez Zeledón, Costa Rica`);
  return `https://www.google.com/maps?q=${query}&output=embed`;
}
