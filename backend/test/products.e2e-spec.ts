import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { INestApplication } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types";
import { AppModule } from "./../src/app.module.js";
import { configureApp } from "./../src/app.setup.js";
import { PrismaService } from "./../src/prisma/prisma.service.js";
import type { ProductPage } from "./../src/products/products.schema.js";

interface Row {
  product_id: number;
  name: string;
  price: string;
  image_url: string | null;
  status: "active" | "inactive";
  inventory: { available_quantity: number } | null;
}

/** Background: 30 active products and 5 inactive ones. */
const ROWS: Row[] = Array.from({ length: 35 }, (_, index) => ({
  product_id: index + 1,
  name: `Producto ${String(index + 1).padStart(2, "0")}`,
  price: "5500.00",
  image_url: null,
  status: index < 30 ? "active" : "inactive",
  inventory: { available_quantity: index === 0 ? 0 : 3 },
}));

/**
 * The database is mocked: the test does not need Supabase. The fake applies
 * the status filter, offset and limit the service asks for.
 */
const failure = jest.fn<() => Error | undefined>();
function productCollection() {
  let status: string | undefined;
  let offset = 0;
  let limit = Number.POSITIVE_INFINITY;
  const matching = () => ROWS.filter((row) => status === undefined || row.status === status);
  const run = <T>(result: () => T): Promise<T> => {
    const error = failure();
    return error ? Promise.reject(error) : Promise.resolve(result());
  };
  const query = {
    where: (predicate: (product: { status: { eq: (value: string) => void } }) => void) => {
      predicate({
        status: {
          eq: (value) => {
            status = value;
          },
        },
      });
      return query;
    },
    select: () => query,
    include: () => query,
    orderBy: () => query,
    offset: (value: number) => {
      offset = value;
      return query;
    },
    limit: (value: number) => {
      limit = value;
      return query;
    },
    aggregate: () => run(() => ({ total: matching().length })),
    all: () =>
      // The extra status column is fine: the service only maps the card fields.
      run(() => matching().slice(offset, offset + limit)),
  };
  return query;
}
const prismaMock = {
  forAnon: () =>
    Promise.resolve({
      orm: {
        public: {
          Product: {
            where: (predicate: Parameters<ReturnType<typeof productCollection>["where"]>[0]) =>
              productCollection().where(predicate),
          },
        },
      },
    }),
};

describe("GET /v1/products (e2e, HU-02)", () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    failure.mockReset();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it("Positive: page 1 responds 200 with 20 active products, the total (30) and the pages (2)", async () => {
    const response = await request(app.getHttpServer())
      .get("/v1/products?page=1&limit=20")
      .expect(200);
    const body = response.body as ProductPage;

    expect(body.items).toHaveLength(20);
    expect(body).toMatchObject({ page: 1, limit: 20, total: 30, total_pages: 2 });
    expect(body.items[0]).toEqual({
      product_id: 1,
      name: "Producto 01",
      price: 5500,
      image_url: null,
      in_stock: false,
    });
  });

  it("Negative: none of the 5 inactive products is returned", async () => {
    const first = await request(app.getHttpServer()).get("/v1/products").expect(200);
    const second = await request(app.getHttpServer()).get("/v1/products?page=2").expect(200);

    const ids = [...(first.body as ProductPage).items, ...(second.body as ProductPage).items].map(
      (product) => product.product_id,
    );
    expect(ids).toHaveLength(30);
    expect(ids.some((id) => id > 30)).toBe(false);
  });

  it("Error: responds 503 with Retry-After when the database does not respond", async () => {
    failure.mockReturnValue(new Error("connection refused"));

    const response = await request(app.getHttpServer()).get("/v1/products").expect(503);

    expect(response.headers["retry-after"]).toBe("30");
    expect(response.body).toEqual({
      statusCode: 503,
      error: "SERVICE_UNAVAILABLE",
      message: "El catálogo no está disponible en este momento.",
    });
  });

  it("Validation: page=50&limit=20 responds 200 with an empty list", async () => {
    const response = await request(app.getHttpServer())
      .get("/v1/products?page=50&limit=20")
      .expect(200);

    expect(response.body).toEqual({ items: [], page: 50, limit: 20, total: 30, total_pages: 2 });
  });

  it.each([
    { page: "0", limit: "20", field: "page" },
    { page: "1", limit: "500", field: "limit" },
    { page: "abc", limit: "20", field: "page" },
  ])("Validation: page=$page&limit=$limit responds 400", async ({ page, limit, field }) => {
    const response = await request(app.getHttpServer())
      .get(`/v1/products?page=${page}&limit=${limit}`)
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      error: "VALIDATION_ERROR",
      message: expect.any(String),
      fields: { [field]: expect.any(String) },
    });
  });

  it("Versioning: the route without the version does not exist", async () => {
    await request(app.getHttpServer()).get("/products").expect(404);
  });
});
