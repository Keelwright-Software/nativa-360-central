import { describe, expect, it, jest } from "@jest/globals";
import { BadRequestException, ServiceUnavailableException } from "@nestjs/common";
import type { Response } from "express";
import { PrismaService } from "../prisma/prisma.service.js";
import { PRODUCTS_RETRY_AFTER_SECONDS, ProductsController } from "./products.controller.js";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  PRODUCT_PAGE_OPENAPI_SCHEMA,
} from "./products.schema.js";
import { ProductsService } from "./products.service.js";

interface Row {
  product_id: number;
  name: string;
  price: string;
  image_url: string | null;
  inventory: { available_quantity: number } | null;
}

/** 30 active products, sorted by name like the query; even ones are out of stock. */
const ACTIVE_ROWS: Row[] = Array.from({ length: 30 }, (_, index) => ({
  product_id: index + 1,
  name: `Producto ${String(index + 1).padStart(2, "0")}`,
  price: "5500.00",
  image_url: `https://example.com/${String(index + 1)}.jpg`,
  inventory: { available_quantity: index % 2 === 0 ? 4 : 0 },
}));

/**
 * Fake PrismaService for the catalog query. It applies offset and limit to
 * the active rows, like the database would.
 */
function fakePrisma(fail?: Error, rows: Row[] = ACTIVE_ROWS) {
  let offset = 0;
  let limit = Number.POSITIVE_INFINITY;
  const where = jest.fn();
  const select = jest.fn();
  const include = jest.fn();
  const orderBy = jest.fn();
  const query = {
    select: (...fields: string[]) => {
      select(...fields);
      return query;
    },
    include: (
      relation: string,
      branch: (inventory: { select: (field: string) => string }) => unknown,
    ) => {
      include(relation, branch({ select: (field: string) => field }));
      return query;
    },
    orderBy: (order: unknown) => {
      orderBy(order);
      return query;
    },
    offset: (value: number) => {
      offset = value;
      return query;
    },
    limit: (value: number) => {
      limit = value;
      return query;
    },
    all: () => (fail ? Promise.reject(fail) : Promise.resolve(rows.slice(offset, offset + limit))),
    aggregate: () => (fail ? Promise.reject(fail) : Promise.resolve({ total: rows.length })),
  };
  const Product = {
    where: (predicate: (product: { status: { eq: (value: string) => string } }) => string) => {
      where(predicate({ status: { eq: (value: string) => `status = ${value}` } }));
      return query;
    },
  };
  const forAnon = jest.fn(() => Promise.resolve({ orm: { public: { Product } } }));
  return { prisma: { forAnon } as unknown as PrismaService, forAnon, where, select, include };
}

function fakeResponse() {
  const setHeader = jest.fn();
  return { response: { setHeader } as unknown as Response, setHeader };
}

describe("ProductsService (HU-02)", () => {
  it("Positive: the first page has 20 active products, the total (30) and the pages (2)", async () => {
    const { prisma, forAnon, select, include } = fakePrisma();
    const service = new ProductsService(prisma);

    const page = await service.listActiveProducts({ page: 1, limit: 20 });

    expect(page.items).toHaveLength(20);
    expect(page).toMatchObject({ page: 1, limit: 20, total: 30, total_pages: 2 });
    expect(page.items[0]).toEqual({
      product_id: 1,
      name: "Producto 01",
      price: 5500,
      image_url: "https://example.com/1.jpg",
      in_stock: true,
    });
    // Public route: reads with the anon role, so RLS applies.
    expect(forAnon).toHaveBeenCalledTimes(1);
    // Only the card fields and the stock: no code, description or audit dates.
    expect(select).toHaveBeenCalledWith("product_id", "name", "price", "image_url");
    expect(include).toHaveBeenCalledWith("inventory", "available_quantity");
  });

  it("Positive: page 2 has the remaining 10 products", async () => {
    const { prisma } = fakePrisma();
    const service = new ProductsService(prisma);

    const page = await service.listActiveProducts({ page: 2, limit: 20 });

    expect(page.items.map((product) => product.product_id)).toEqual(
      ACTIVE_ROWS.slice(20).map((row) => row.product_id),
    );
  });

  it("Negative: only active products are queried (RN-02)", async () => {
    const { prisma, where } = fakePrisma();
    const service = new ProductsService(prisma);

    await service.listActiveProducts({ page: 1, limit: 20 });

    expect(where).toHaveBeenCalledWith("status = active");
  });

  it("Positive: products without stock or without an inventory row are not in stock", async () => {
    const rows = ACTIVE_ROWS.slice(0, 3).map((row, index) =>
      index === 2 ? { ...row, inventory: null } : row,
    );
    const { prisma } = fakePrisma(undefined, rows);
    const service = new ProductsService(prisma);

    const page = await service.listActiveProducts({ page: 1, limit: 3 });

    expect(page.items.map((product) => product.in_stock)).toEqual([true, false, false]);
  });

  it("Validation: a page past the last one answers an empty list", async () => {
    const { prisma } = fakePrisma();
    const service = new ProductsService(prisma);

    const page = await service.listActiveProducts({ page: 50, limit: 20 });

    expect(page).toEqual({ items: [], page: 50, limit: 20, total: 30, total_pages: 2 });
  });

  it("Error: responds 503 when the database does not respond", async () => {
    const { prisma } = fakePrisma(new Error("connection refused"));
    const service = new ProductsService(prisma);

    await expect(service.listActiveProducts({ page: 1, limit: 20 })).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});

describe("ProductsController (HU-02)", () => {
  it("Positive: without parameters it asks for the first page of 20", async () => {
    const { prisma } = fakePrisma();
    const service = new ProductsService(prisma);
    const list = jest.spyOn(service, "listActiveProducts");
    const controller = new ProductsController(service);

    await controller.listProducts({}, fakeResponse().response);

    expect(list).toHaveBeenCalledWith({ page: 1, limit: DEFAULT_PAGE_SIZE });
  });

  it.each([
    { page: "0", limit: "20", field: "page" },
    { page: "1", limit: "500", field: "limit" },
    { page: "abc", limit: "20", field: "page" },
    { page: "1.5", limit: "20", field: "page" },
    { page: "1", limit: "0", field: "limit" },
  ])("Validation: page=$page and limit=$limit respond 400", async ({ page, limit, field }) => {
    const { prisma, forAnon } = fakePrisma();
    const controller = new ProductsController(new ProductsService(prisma));

    const call = controller.listProducts({ page, limit }, fakeResponse().response);

    await expect(call).rejects.toBeInstanceOf(BadRequestException);
    const body = await call.catch((error: unknown) =>
      error instanceof BadRequestException ? error.getResponse() : error,
    );
    expect(body).toMatchObject({
      statusCode: 400,
      error: "VALIDATION_ERROR",
      fields: { [field]: expect.any(String) },
    });
    expect(forAnon).not.toHaveBeenCalled();
  });

  it("Error: the 503 carries the Retry-After header", async () => {
    const { prisma } = fakePrisma(new Error("connection refused"));
    const controller = new ProductsController(new ProductsService(prisma));
    const { response, setHeader } = fakeResponse();

    await expect(controller.listProducts({}, response)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(setHeader).toHaveBeenCalledWith("Retry-After", PRODUCTS_RETRY_AFTER_SECONDS);
  });

  it("Documents the response schema and the page size limit for /docs", () => {
    expect(PRODUCT_PAGE_OPENAPI_SCHEMA).toMatchObject({ type: "object" });
    expect(MAX_PAGE_SIZE).toBeLessThan(500);
  });
});
