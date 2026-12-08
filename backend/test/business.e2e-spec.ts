import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import type { INestApplication } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";
import type { Cache } from "cache-manager";
import request from "supertest";
import type { App } from "supertest/types";
import { AppModule } from "./../src/app.module.js";
import { PrismaService } from "./../src/prisma/prisma.service.js";

const BUSINESS = {
  nombre: "Nativa 360",
  descripcion: "Productos naturales y suplementos.",
  direccion: "50 m este de la Municipalidad de Pérez Zeledón",
  telefono: "2771-0000",
  whatsapp: "8888-0000",
  correo: null,
  horario: "Lunes a viernes de 8:00 a. m. a 6:00 p. m.",
  instagram_url: "https://www.instagram.com/nativa360",
  facebook_url: null,
};

/** La base se simula: el test no necesita Supabase. */
const first = jest.fn<() => Promise<typeof BUSINESS | null>>();
const query = { orderBy: () => query, first };
const prismaMock = {
  forAnon: () => Promise.resolve({ orm: { public: { Business: { select: () => query } } } }),
};

describe("GET /negocio (e2e, HU-01)", () => {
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
    await app.init();
    await app.get<Cache>(CACHE_MANAGER).clear();
  });

  afterEach(async () => {
    await app.close();
  });

  it("Positivo: responde 200 con la información, sin autenticación", async () => {
    first.mockResolvedValue(BUSINESS);

    const response = await request(app.getHttpServer()).get("/negocio").expect(200);

    expect(response.body).toEqual(BUSINESS);
  });

  it("Positivo: la segunda llamada sale de la caché", async () => {
    first.mockResolvedValue(BUSINESS);

    await request(app.getHttpServer()).get("/negocio").expect(200);
    await request(app.getHttpServer()).get("/negocio").expect(200);

    expect(first).toHaveBeenCalledTimes(1);
  });

  it("Negativo: facebook_url llega como null cuando no está registrado", async () => {
    first.mockResolvedValue(BUSINESS);

    const response = await request(app.getHttpServer()).get("/negocio").expect(200);

    expect(response.body).toHaveProperty("facebook_url", null);
  });

  it("Error: responde 503 si la base no responde y no hay caché", async () => {
    first.mockRejectedValue(new Error("connection refused"));

    const response = await request(app.getHttpServer()).get("/negocio").expect(503);

    expect(response.headers["retry-after"]).toBe("30");
    expect(response.body).toEqual({
      statusCode: 503,
      error: "SERVICE_UNAVAILABLE",
      message: "La información del negocio no está disponible en este momento.",
    });
  });

  it("Responde 404 si la información todavía no está registrada", async () => {
    first.mockResolvedValue(null);

    const response = await request(app.getHttpServer()).get("/negocio").expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      error: "NOT_FOUND",
      message: "La información del negocio todavía no está registrada.",
    });
  });

  it("HEAD /negocio responde 200 sin cuerpo", async () => {
    first.mockResolvedValue(BUSINESS);

    const response = await request(app.getHttpServer()).head("/negocio").expect(200);

    expect(response.text).toBeUndefined();
  });

  it.each(["put", "post", "patch", "delete"] as const)(
    "Validación: solo se lee (%s responde 405 con Allow)",
    async (method) => {
      const response = await request(app.getHttpServer())
        [method]("/negocio")
        .send({ nombre: "Otro" })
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
