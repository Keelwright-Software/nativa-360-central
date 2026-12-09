import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types";
import { AppModule } from "./../src/app.module.js";
import { configureApp, setupApiDocs } from "./../src/app.setup.js";

interface OpenApiOperation {
  responses: Record<string, { headers?: Record<string, unknown> }>;
}
interface OpenApiDocument {
  info: { title: string; version: string };
  paths: Record<string, Record<string, OpenApiOperation>>;
  components: { schemas: Record<string, unknown> };
}

describe("API documentation (e2e)", () => {
  let app: INestApplication<App>;
  let document: OpenApiDocument;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    configureApp(app);
    setupApiDocs(app);
    await app.init();
    const response = await request(app.getHttpServer()).get("/docs-json").expect(200);
    document = response.body as OpenApiDocument;
  });

  afterAll(async () => {
    await app.close();
  });

  it("serves the Scalar reference with the store's brand at /docs", async () => {
    const response = await request(app.getHttpServer()).get("/docs").expect(200);

    expect(response.text).toContain("Nativa 360 API");
    expect(response.text).toContain("--scalar-color-accent: #0d3f9e");
  });

  it("Versioning: the public routes are under /v1, /health is not versioned", () => {
    expect(document.info.version).toBe("1.0.0");
    expect(Object.keys(document.paths)).toEqual(
      expect.arrayContaining(["/v1/business", "/v1/products", "/health"]),
    );
    expect(document.paths).not.toHaveProperty("/business");
    expect(document.paths).not.toHaveProperty("/products");
  });

  it("documents every response of GET /v1/products, with Retry-After on the 503", () => {
    const responses = document.paths["/v1/products"]?.get?.responses ?? {};

    expect(Object.keys(responses).sort((a, b) => a.localeCompare(b))).toEqual([
      "200",
      "400",
      "503",
    ]);
    expect(responses["503"]?.headers).toHaveProperty("Retry-After");
  });

  it("documents every response of GET /v1/business, with Retry-After on the 503", () => {
    const responses = document.paths["/v1/business"]?.get?.responses ?? {};

    expect(Object.keys(responses).sort((a, b) => a.localeCompare(b))).toEqual([
      "200",
      "404",
      "503",
    ]);
    expect(responses["503"]?.headers).toHaveProperty("Retry-After");
  });

  it("registers the shared ErrorResponse schema", () => {
    expect(document.components.schemas).toHaveProperty("ErrorResponse");
  });

  it("GET /health keeps working without a version", async () => {
    await request(app.getHttpServer()).get("/health").expect(200);
  });
});
