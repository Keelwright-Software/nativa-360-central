import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  catalogProductSchema,
  type ProductListQuery,
  type ProductPage,
} from "./products.schema.js";

/** Row as the catalog query returns it, before shaping it for the response. */
interface CatalogRow {
  product_id: unknown;
  name: unknown;
  price: unknown;
  image_url: unknown;
  inventory: { available_quantity: number } | null;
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
      // The response contract is the Zod schema, not the table.
      items: rows.map((row) =>
        catalogProductSchema.parse({
          product_id: row.product_id,
          name: row.name,
          price: row.price,
          image_url: row.image_url,
          // A product without an inventory row has no stock.
          in_stock: (row.inventory?.available_quantity ?? 0) > 0,
        }),
      ),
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
      // RN-02 is also filtered here, so it holds even without the RLS policy.
      const activeProducts = db.orm.public.Product.where((product) => product.status.eq("active"));

      const [{ total }, rows] = await Promise.all([
        activeProducts.aggregate((aggregate) => ({ total: aggregate.count() })),
        activeProducts
          .select("product_id", "name", "price", "image_url")
          .include("inventory", (inventory) => inventory.select("available_quantity"))
          .orderBy([(product) => product.name.asc(), (product) => product.product_id.asc()])
          .offset((page - 1) * limit)
          .limit(limit)
          .all(),
      ]);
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
