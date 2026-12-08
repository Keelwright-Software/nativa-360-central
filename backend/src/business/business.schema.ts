import type { ApiResponseSchemaHost } from "@nestjs/swagger";
import { z } from "zod";

/**
 * Optional text field: it arrives as `null` when it is not registered. Examples
 * are real store data, so they stay in Spanish like the content the API returns.
 */
const optionalText = (example: string | null) => z.string().nullable().meta({ example });

/**
 * Public business information (HU-01). Optional fields arrive as `null` when
 * they are not registered, so the landing can hide them.
 */
export const businessSchema = z
  .object({
    name: z.string().min(1).meta({ example: "Nativa 360" }),
    description: optionalText("Productos naturales y suplementos."),
    address: optionalText("50 m este de la Municipalidad de Pérez Zeledón"),
    phone: optionalText("2771-0000"),
    whatsapp: optionalText("8888-0000"),
    email: optionalText("info@nativa360.example"),
    opening_hours: optionalText("Lunes a viernes: 8:00 a. m. a 6:00 p. m."),
    instagram_url: optionalText("https://www.instagram.com/nativa360"),
    facebook_url: optionalText(null),
  })
  .meta({ description: "Public business information (HU-01)." });

export type Business = z.infer<typeof businessSchema>;

/** The same schema in OpenAPI 3.0 format, for the API docs at /docs. */
export const BUSINESS_OPENAPI_SCHEMA = z.toJSONSchema(businessSchema, {
  target: "openapi-3.0",
}) as ApiResponseSchemaHost["schema"];
