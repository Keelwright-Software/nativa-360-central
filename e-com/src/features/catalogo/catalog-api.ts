import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { apiUrl } from "@/shared/lib/api";

/** HU-02: the catalog shows 20 products per page. */
export const PAGE_SIZE = 20;

/** If the API takes longer than this, the catalog shows the connection error. */
const REQUEST_TIMEOUT_MS = 5000;

const catalogProductSchema = z.object({
  product_id: z.number(),
  name: z.string(),
  price: z.number(),
  image_url: z.string().nullable(),
  in_stock: z.boolean(),
});

const catalogPageSchema = z.object({
  items: z.array(catalogProductSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  total_pages: z.number(),
});

export type CatalogProduct = z.infer<typeof catalogProductSchema>;
export type CatalogPage = z.infer<typeof catalogPageSchema>;

/** GET /v1/products (HU-02 API): one page of active products. */
export async function fetchCatalogPage(page: number): Promise<CatalogPage> {
  const response = await fetch(apiUrl(`/v1/products?page=${page}&limit=${PAGE_SIZE}`), {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`GET /v1/products responded ${response.status}`);
  }
  return catalogPageSchema.parse(await response.json());
}

/** Shared by the server (prefetch) and the browser, so both use the same cache key. */
export function catalogQueryOptions(page: number) {
  return queryOptions({
    queryKey: ["catalog", page],
    queryFn: () => fetchCatalogPage(page),
    // The page arrives already loaded from the server: no need to ask again right away.
    staleTime: 60_000,
    retry: 1,
  });
}

/**
 * Page number from the `?pagina=` of the address. Anything that is not a
 * whole number of at least 1 opens the first page.
 */
export function pageFromSearchParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const page = Number(raw);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}
