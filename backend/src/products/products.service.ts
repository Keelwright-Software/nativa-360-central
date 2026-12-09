import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import type { CatalogProduct, ProductListQuery, ProductPage } from "./products.schema.js";

/** Prisma client bound to the anon role: what public routes read with. */
type AnonDb = Awaited<ReturnType<PrismaService["forAnon"]>>;

/**
 * HU-02 catalog query. Its row type comes from the Prisma contract, so the
 * columns, `price` (decimal string) and the inventory relation are typed.
 */
function queryCatalogPage(db: AnonDb, page: number, limit: number) {
  // RN-02 is also filtered here, so it holds even without the RLS policy.
  const activeProducts = db.orm.public.Product.where((product) => product.status.eq("active"));
  return Promise.all([
    activeProducts.aggregate((aggregate) => ({ total: aggregate.count() })),
    activeProducts
      .select("product_id", "name", "price", "image_url")
      .include("inventory", (inventory) => inventory.select("available_quantity"))
      .orderBy([(product) => product.name.asc(), (product) => product.product_id.asc()])
      .offset((page - 1) * limit)
      .limit(limit)
      .all(),
  ]);
}

/** One row of the catalog query, before shaping it for the response. */
type CatalogRow = Awaited<ReturnType<typeof queryCatalogPage>>[1][number];

/**
 * The response is the card, not the table: only these fields reach the client.
 * Postgres `numeric` arrives as a decimal string; the API answers a number.
 */
function toCatalogProduct(row: CatalogRow): CatalogProduct {
  return {
    product_id: row.product_id,
    name: row.name,
    price: Number(row.price),
    image_url: row.image_url,
    // A product without an inventory row has no stock.
    in_stock: (row.inventory?.available_quantity ?? 0) > 0,
  };
}

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * HU-02: one page of the catalog. Only active products (RN-02), sorted by
   * name. A page past the last one answers an empty list, not an error.
   */
  async listActiveProducts({ page, limit }: ProductListQuery): Promise<ProductPage> {
    const { total, rows } = await this.fetchPageFromDatabase(page, limit);

    return {
      items: rows.map(toCatalogProduct),
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
    };
  }

  private async fetchPageFromDatabase(
    page: number,
    limit: number,
  ): Promise<{ total: number; rows: CatalogRow[] }> {
    try {
      // anon role: RLS only lets it read active products and their stock.
      const db = await this.prisma.forAnon();
      const [{ total }, rows] = await queryCatalogPage(db, page, limit);
      return { total, rows };
    } catch (error) {
      this.logger.error(
        "Could not read the product catalog.",
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException({
        statusCode: 503,
        error: "SERVICE_UNAVAILABLE",
        message: "El catálogo no está disponible en este momento.",
      });
    }
  }
}
