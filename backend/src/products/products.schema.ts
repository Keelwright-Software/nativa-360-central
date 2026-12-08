import type { ApiResponseSchemaHost } from "@nestjs/swagger";
import { z } from "zod";

/** Products per page when the client does not send `limit` (HU-02: 20 per page). */
export const DEFAULT_PAGE_SIZE = 20;

/** Largest page a client may ask for, so one request cannot read the whole table. */
export const MAX_PAGE_SIZE = 100;

/**
 * Query string of GET /products. Values arrive as text, so they are coerced:
 * "abc", 0, decimals or a `limit` over the maximum are rejected with 400.
 */
export const productListQuerySchema = z.object({
  page: z.coerce
    .number({ error: "La página debe ser un número entero mayor o igual a 1." })
    .int({ error: "La página debe ser un número entero mayor o igual a 1." })
    .min(1, { error: "La página debe ser un número entero mayor o igual a 1." })
    .default(1),
  limit: z.coerce
    .number({ error: `La cantidad por página debe ser un número entre 1 y ${MAX_PAGE_SIZE}.` })
    .int({ error: `La cantidad por página debe ser un número entre 1 y ${MAX_PAGE_SIZE}.` })
    .min(1, { error: `La cantidad por página debe ser un número entre 1 y ${MAX_PAGE_SIZE}.` })
    .max(MAX_PAGE_SIZE, {
      error: `La cantidad por página debe ser un número entre 1 y ${MAX_PAGE_SIZE}.`,
    })
    .default(DEFAULT_PAGE_SIZE),
});

export type ProductListQuery = z.infer<typeof productListQuerySchema>;

/** A product card of the catalog: image, name, price and whether it is in stock. */
export const catalogProductSchema = z.object({
  product_id: z.number().int().meta({ example: 12 }),
  name: z.string().min(1).meta({ example: "Aceite de coco" }),
  // Postgres `numeric` arrives as a decimal string; the API answers a number.
  price: z.coerce.number().meta({ example: 5500 }),
  image_url: z.string().nullable().meta({ example: "https://example.com/aceite-de-coco.jpg" }),
  // false shows the "Agotado" label in the store.
  in_stock: z.boolean().meta({ example: true }),
});

export type CatalogProduct = z.infer<typeof catalogProductSchema>;

/** One page of the catalog (HU-02). Only active products are counted (RN-02). */
export const productPageSchema = z
  .object({
    items: z.array(catalogProductSchema),
    page: z.number().int().meta({ example: 1 }),
    limit: z.number().int().meta({ example: DEFAULT_PAGE_SIZE }),
    total: z.number().int().meta({ example: 30 }),
    total_pages: z.number().int().meta({ example: 2 }),
  })
  .meta({ description: "One page of active products (HU-02)." });

export type ProductPage = z.infer<typeof productPageSchema>;

/** The same schema in OpenAPI 3.0 format, for the API docs at /docs. */
export const PRODUCT_PAGE_OPENAPI_SCHEMA = z.toJSONSchema(productPageSchema, {
  target: "openapi-3.0",
}) as ApiResponseSchemaHost["schema"];
