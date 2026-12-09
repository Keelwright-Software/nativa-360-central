import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import type { INestApplication } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";
import type { Cache } from "cache-manager";
import request from "supertest";
import type { App } from "supertest/types";
import { AppModule } from "./../src/app.module.js";
import { configureApp } from "./../src/app.setup.js";
import { PrismaService } from "./../src/prisma/prisma.service.js";

const BUSINESS = {
  name: "Nativa 360",
  description: "Productos naturales y suplementos.",
  address: "50 m este de la Municipalidad de Pérez Zeledón",
  phone: "2771-0000",
  whatsapp: "8888-0000",
  email: null,
  opening_hours: "Lunes a viernes: 8:00 a. m. a 6:00 p. m.",
  instagram_url: "https://www.instagram.com/nativa360",
  facebook_url: null,
};

/** The database is mocked: the test does not need Supabase. */
const first = jest.fn<() => Promise<typeof BUSINESS | null>>();
const query = { orderBy: () => query, first };
const prismaMock = {
  forAnon: () => Promise.resolve({ orm: { public: { Business: { select: () => query } } } }),
};

describe("GET /v1/business (e2e, HU-01)", () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    first.mockReset();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    await app.get<Cache>(CACHE_MANAGER).clear();
  });

  afterEach(async () => {
    await app.close();
  });

  it("Positive: responds 200 with the information, without authentication", async () => {
    first.mockResolvedValue(BUSINESS);

    const response = await request(app.getHttpServer()).get("/v1/business").expect(200);

    expect(response.body).toEqual(BUSINESS);
  });

  it("Positive: the second call is served from the cache", async () => {
    first.mockResolvedValue(BUSINESS);

    await request(app.getHttpServer()).get("/v1/business").expect(200);
    await request(app.getHttpServer()).get("/v1/business").expect(200);

    expect(first).toHaveBeenCalledTimes(1);
  });

  it("Negative: facebook_url arrives as null when it is not registered", async () => {
    first.mockResolvedValue(BUSINESS);

    const response = await request(app.getHttpServer()).get("/v1/business").expect(200);

    expect(response.body).toHaveProperty("facebook_url", null);
  });

  it("Error: responds 503 when the database does not respond and there is no cache", async () => {
    first.mockRejectedValue(new Error("connection refused"));

    const response = await request(app.getHttpServer()).get("/v1/business").expect(503);

    expect(response.headers["retry-after"]).toBe("30");
    expect(response.body).toEqual({
      statusCode: 503,
      error: "SERVICE_UNAVAILABLE",
      message: "La información del negocio no está disponible en este momento.",
    });
  });

  it("Responds 404 when the information has not been registered yet", async () => {
    first.mockResolvedValue(null);

    const response = await request(app.getHttpServer()).get("/v1/business").expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      error: "NOT_FOUND",
      message: "La información del negocio todavía no está registrada.",
    });
  });

  it("HEAD /business responds 200 without a body", async () => {
    first.mockResolvedValue(BUSINESS);

    const response = await request(app.getHttpServer()).head("/v1/business").expect(200);

    expect(response.text).toBeUndefined();
  });

  it.each(["put", "post", "patch", "delete"] as const)(
    "Validation: read-only (%s responds 405 with Allow)",
    async (method) => {
      const response = await request(app.getHttpServer())
        [method]("/v1/business")
        .send({ name: "Other" })
        .expect(405);

      expect(response.headers.allow).toBe("GET, HEAD");
      expect(response.body).toEqual({
        statusCode: 405,
        error: "METHOD_NOT_ALLOWED",
        message: "La información del negocio solo se puede consultar.",
      });
      expect(first).not.toHaveBeenCalled();
    },
  );
});
