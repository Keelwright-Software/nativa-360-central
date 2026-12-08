import { describe, expect, it, jest } from "@jest/globals";
import {
  HttpException,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { Cache } from "cache-manager";
import { BusinessDto } from "./business.dto.js";
import { BUSINESS_CACHE_KEY, BUSINESS_CACHE_TTL_MS, BusinessService } from "./business.service.js";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Test } from "@nestjs/testing";
import { PrismaService } from "../prisma/prisma.service.js";
import type { Response } from "express";
import { BusinessController } from "./business.controller.js";
import { BusinessModule } from "./business.module.js";

const BUSINESS: BusinessDto = Object.assign(new BusinessDto(), {
  nombre: "Nativa 360",
  descripcion: "Productos naturales y suplementos.",
  direccion: "50 m este de la Municipalidad de Pérez Zeledón",
  telefono: "2771-0000",
  whatsapp: "8888-0000",
  correo: null,
  horario: "Lunes a viernes de 8:00 a. m. a 6:00 p. m.",
  instagram_url: "https://www.instagram.com/nativa360",
  facebook_url: null,
});

/** Caché en memoria con la misma interfaz que usa el servicio. */
function memoryCache(): Cache & { store: Map<string, unknown> } {
  const store = new Map<string, unknown>();
  return {
    store,
    get: jest.fn((key: string) => Promise.resolve(store.get(key))),
    set: jest.fn((key: string, value: unknown) => {
      store.set(key, value);
      return Promise.resolve(value);
    }),
  } as unknown as Cache & { store: Map<string, unknown> };
}

/** PrismaService falso: `first` decide qué devuelve la consulta. */
function fakePrisma(first: () => Promise<BusinessDto | null>) {
  const query = {
    // Ejecuta el criterio de orden con un campo falso, como lo haría Prisma.
    orderBy: jest.fn((order: (row: { negocio_id: { asc: () => string } }) => string) => {
      order({ negocio_id: { asc: () => "negocio_id asc" } });
      return query;
    }),
    first: jest.fn(first),
  };
  const select = jest.fn().mockReturnValue(query);
  const forAnon = jest.fn(() => Promise.resolve({ orm: { public: { Business: { select } } } }));
  return { prisma: { forAnon } as unknown as PrismaService, forAnon, select, query };
}

describe("BusinessService (HU-01)", () => {
  it("Positivo: devuelve la información del negocio", async () => {
    const { prisma, select, query } = fakePrisma(() => Promise.resolve(BUSINESS));
    const service = new BusinessService(prisma, memoryCache());

    await expect(service.get()).resolves.toEqual(BUSINESS);
    // Toma siempre la primera fila registrada.
    expect(query.orderBy).toHaveBeenCalledTimes(1);
    // Solo pide los campos públicos: sin ids ni fechas de auditoría.
    expect(select).toHaveBeenCalledWith(
      "nombre",
      "descripcion",
      "direccion",
      "telefono",
      "whatsapp",
      "correo",
      "horario",
      "instagram_url",
      "facebook_url",
    );
  });

  it("Positivo: la segunda consulta sale de la caché sin ir a la base", async () => {
    const { prisma, forAnon } = fakePrisma(() => Promise.resolve(BUSINESS));
    const cache = memoryCache();
    const service = new BusinessService(prisma, cache);

    await service.get();
    await expect(service.get()).resolves.toEqual(BUSINESS);

    expect(forAnon).toHaveBeenCalledTimes(1);
    expect(cache.set).toHaveBeenCalledWith(BUSINESS_CACHE_KEY, BUSINESS, BUSINESS_CACHE_TTL_MS);
  });

  it("Negativo: los campos opcionales sin datos llegan como null", async () => {
    const { prisma } = fakePrisma(() => Promise.resolve(BUSINESS));
    const service = new BusinessService(prisma, memoryCache());

    const business = await service.get();

    expect(business.facebook_url).toBeNull();
    expect(business.correo).toBeNull();
  });

  it("Error: sin base de datos y sin caché responde 503", async () => {
    const { prisma } = fakePrisma(() => Promise.reject(new Error("connection refused")));
    const service = new BusinessService(prisma, memoryCache());

    const error = await service.get().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as ServiceUnavailableException).getResponse()).toEqual({
      statusCode: 503,
      error: "SERVICE_UNAVAILABLE",
      message: "La información del negocio no está disponible en este momento.",
    });
  });

  it("Error: si la base cae pero hay una copia en caché, responde con la copia", async () => {
    const { prisma, forAnon } = fakePrisma(() => Promise.reject(new Error("connection refused")));
    const cache = memoryCache();
    cache.store.set(BUSINESS_CACHE_KEY, BUSINESS);
    const service = new BusinessService(prisma, cache);

    await expect(service.get()).resolves.toEqual(BUSINESS);
    expect(forAnon).not.toHaveBeenCalled();
  });

  it("Responde 404 si todavía no hay información registrada", async () => {
    const { prisma } = fakePrisma(() => Promise.resolve(null));
    const cache = memoryCache();
    const service = new BusinessService(prisma, cache);

    await expect(service.get()).rejects.toBeInstanceOf(NotFoundException);
    expect(cache.set).not.toHaveBeenCalled();
  });
});

const BUSINESS_WITHOUT_CONTACT: BusinessDto = Object.assign(new BusinessDto(), {
  nombre: "Nativa 360",
  descripcion: null,
  direccion: "50 m este de la Municipalidad de Pérez Zeledón",
  telefono: null,
  whatsapp: null,
  correo: null,
  horario: null,
  instagram_url: null,
  facebook_url: null,
});

/** Respuesta de Express falsa: solo guarda los encabezados. */
function fakeResponse(): Response & { headers: Record<string, string> } {
  const headers: Record<string, string> = {};
  return {
    headers,
    setHeader: (name: string, value: string) => {
      headers[name] = value;
    },
  } as unknown as Response & { headers: Record<string, string> };
}

async function controllerWith(get: () => Promise<BusinessDto>): Promise<BusinessController> {
  const moduleRef = await Test.createTestingModule({ imports: [BusinessModule] })
    .overrideProvider(BusinessService)
    .useValue({ get })
    .overrideProvider(PrismaService)
    .useValue({})
    .overrideProvider(CACHE_MANAGER)
    .useValue({})
    .compile();
  return moduleRef.get(BusinessController);
}

describe("BusinessController (HU-01)", () => {
  it("GET /negocio delega en el servicio y devuelve su resultado (200)", async () => {
    const get = jest.fn(() => Promise.resolve(BUSINESS_WITHOUT_CONTACT));
    const controller = await controllerWith(get);
    const response = fakeResponse();

    await expect(controller.get(response)).resolves.toEqual(BUSINESS_WITHOUT_CONTACT);
    expect(get).toHaveBeenCalledTimes(1);
    expect(response.headers).toEqual({});
  });

  it("503 agrega Retry-After para que el cliente sepa cuándo reintentar", async () => {
    const controller = await controllerWith(() =>
      Promise.reject(new ServiceUnavailableException()),
    );
    const response = fakeResponse();

    await expect(controller.get(response)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(response.headers).toEqual({ "Retry-After": "30" });
  });

  it("otros errores pasan sin encabezados extra", async () => {
    const controller = await controllerWith(() => Promise.reject(new Error("inesperado")));
    const response = fakeResponse();

    await expect(controller.get(response)).rejects.toThrow("inesperado");
    expect(response.headers).toEqual({});
  });

  it("cualquier otro método responde 405 con el encabezado Allow", async () => {
    const controller = await controllerWith(() => Promise.resolve(BUSINESS_WITHOUT_CONTACT));
    const response = fakeResponse();

    const error = (() => {
      try {
        controller.readOnly(response);
      } catch (caught) {
        return caught;
      }
    })();

    expect(error).toBeInstanceOf(HttpException);
    expect((error as HttpException).getStatus()).toBe(HttpStatus.METHOD_NOT_ALLOWED);
    expect(response.headers).toEqual({ Allow: "GET, HEAD" });
  });
});
