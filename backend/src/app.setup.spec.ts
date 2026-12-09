import { afterEach, describe, expect, it, jest } from "@jest/globals";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { AppModule } from "./app.module.js";
import { buildOpenApiDocument, configureApp, setupApiDocs } from "./app.setup.js";

async function createApp(): Promise<INestApplication> {
  const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();
  return moduleFixture.createNestApplication();
}

describe("app setup", () => {
  let app: INestApplication | undefined;

  afterEach(async () => {
    jest.restoreAllMocks();
    delete process.env.ALLOWED_ORIGINS;
    await app?.close();
    app = undefined;
  });

  it("enables CORS only for the configured origins", async () => {
    process.env.ALLOWED_ORIGINS = "https://tienda.example, https://nativa.example";
    app = await createApp();
    const enableCors = jest.spyOn(app, "enableCors");

    configureApp(app);

    expect(enableCors).toHaveBeenCalledWith({
      origin: ["https://tienda.example", "https://nativa.example"],
    });
  });

  it("does not enable CORS when no origin is configured", async () => {
    app = await createApp();
    const enableCors = jest.spyOn(app, "enableCors");

    configureApp(app);

    expect(enableCors).not.toHaveBeenCalled();
  });

  it("Versioning: the OpenAPI document lists the routes under /v1", async () => {
    app = await createApp();
    configureApp(app);

    const document = buildOpenApiDocument(app);

    expect(document.info.version).toBe("1.0.0");
    expect(Object.keys(document.paths)).toEqual(
      expect.arrayContaining(["/v1/business", "/v1/products", "/health"]),
    );
    expect(document.components?.schemas).toHaveProperty("ErrorResponse");
  });

  it("mounts the Scalar reference at /docs", async () => {
    app = await createApp();
    const use = jest.spyOn(app, "use");

    setupApiDocs(app);

    expect(use).toHaveBeenCalledWith("/docs", expect.any(Function));
  });
});
