import { describe, expect, it, jest } from "@jest/globals";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import {
  HttpException,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { Test } from "@nestjs/testing";
import type { Cache } from "cache-manager";
import type { Response } from "express";
import { ZodError } from "zod";
import { PrismaService } from "../prisma/prisma.service.js";
import { BusinessController } from "./business.controller.js";
import { BusinessModule } from "./business.module.js";
import { BUSINESS_OPENAPI_SCHEMA, type Business } from "./business.schema.js";
import { BUSINESS_CACHE_KEY, BUSINESS_CACHE_TTL_MS, BusinessService } from "./business.service.js";

const BUSINESS: Business = {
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

/** In-memory cache with the same interface the service uses. */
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

/** Fake PrismaService: `first` decides what the query returns. */
function fakePrisma(first: () => Promise<unknown>) {
  const query = {
    // Runs the order callback with a fake field, as Prisma would.
    orderBy: jest.fn((order: (row: { business_id: { asc: () => string } }) => string) => {
      order({ business_id: { asc: () => "business_id asc" } });
      return query;
    }),
    first: jest.fn(first),
  };
  const select = jest.fn().mockReturnValue(query);
  const forAnon = jest.fn(() => Promise.resolve({ orm: { public: { Business: { select } } } }));
  return { prisma: { forAnon } as unknown as PrismaService, forAnon, select, query };
}

describe("BusinessService (HU-01)", () => {
  it("Positive: returns the business information", async () => {
    const { prisma, select, query } = fakePrisma(() => Promise.resolve(BUSINESS));
    const service = new BusinessService(prisma, memoryCache());

    await expect(service.getBusinessDataFromCache()).resolves.toEqual(BUSINESS);
    // Always takes the first registered row.
    expect(query.orderBy).toHaveBeenCalledTimes(1);
    // Only asks for the public fields: no ids or audit dates.
    expect(select).toHaveBeenCalledWith(
      "name",
      "description",
      "address",
      "phone",
      "whatsapp",
      "email",
      "opening_hours",
      "instagram_url",
      "facebook_url",
    );
  });

  it("Positive: the second request is served from the cache without hitting the database", async () => {
    const { prisma, forAnon } = fakePrisma(() => Promise.resolve(BUSINESS));
    const cache = memoryCache();
    const service = new BusinessService(prisma, cache);

    await service.getBusinessDataFromCache();
    await expect(service.getBusinessDataFromCache()).resolves.toEqual(BUSINESS);

    expect(forAnon).toHaveBeenCalledTimes(1);
    expect(cache.set).toHaveBeenCalledWith(BUSINESS_CACHE_KEY, BUSINESS, BUSINESS_CACHE_TTL_MS);
  });

  it("Negative: optional fields without data arrive as null", async () => {
    const { prisma } = fakePrisma(() => Promise.resolve(BUSINESS));
    const service = new BusinessService(prisma, memoryCache());

    const business = await service.getBusinessDataFromCache();

    expect(business.facebook_url).toBeNull();
    expect(business.email).toBeNull();
  });

  it("Validation: columns outside the schema never reach the response", async () => {
    const row = { ...BUSINESS, business_id: 1, created_at: new Date() };
    const { prisma } = fakePrisma(() => Promise.resolve(row));
    const service = new BusinessService(prisma, memoryCache());

    await expect(service.getBusinessDataFromCache()).resolves.toEqual(BUSINESS);
  });

  it("Validation: a row that breaks the schema is rejected and not cached", async () => {
    const { prisma } = fakePrisma(() => Promise.resolve({ ...BUSINESS, name: "" }));
    const cache = memoryCache();
    const service = new BusinessService(prisma, cache);

    await expect(service.getBusinessDataFromCache()).rejects.toBeInstanceOf(ZodError);
    expect(cache.set).not.toHaveBeenCalled();
  });

  it("Error: without database and without cache it responds 503", async () => {
    const { prisma } = fakePrisma(() => Promise.reject(new Error("connection refused")));
    const service = new BusinessService(prisma, memoryCache());

    const error = await service.getBusinessDataFromCache().catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as ServiceUnavailableException).getResponse()).toEqual({
      statusCode: 503,
      error: "SERVICE_UNAVAILABLE",
      message: "La información del negocio no está disponible en este momento.",
    });
  });

  it("Error: if the database is down but there is a cached copy, it responds with the copy", async () => {
    const { prisma, forAnon } = fakePrisma(() => Promise.reject(new Error("connection refused")));
    const cache = memoryCache();
    cache.store.set(BUSINESS_CACHE_KEY, BUSINESS);
    const service = new BusinessService(prisma, cache);

    await expect(service.getBusinessDataFromCache()).resolves.toEqual(BUSINESS);
    expect(forAnon).not.toHaveBeenCalled();
  });

  it("Responds 404 when no information has been registered yet", async () => {
    const { prisma } = fakePrisma(() => Promise.resolve(null));
    const cache = memoryCache();
    const service = new BusinessService(prisma, cache);

    await expect(service.getBusinessDataFromCache()).rejects.toBeInstanceOf(NotFoundException);
    expect(cache.set).not.toHaveBeenCalled();
  });
});

describe("Business schema (HU-01)", () => {
  it("documents every public field in the OpenAPI schema, with only name required to have text", () => {
    expect(BUSINESS_OPENAPI_SCHEMA).toMatchObject({
      type: "object",
      properties: {
        name: { type: "string", minLength: 1 },
        opening_hours: { type: "string", nullable: true },
      },
    });
    expect(Object.keys(BUSINESS_OPENAPI_SCHEMA.properties ?? {})).toEqual(Object.keys(BUSINESS));
  });
});

const BUSINESS_WITHOUT_CONTACT: Business = {
  name: "Nativa 360",
  description: null,
  address: "50 m este de la Municipalidad de Pérez Zeledón",
  phone: null,
  whatsapp: null,
  email: null,
  opening_hours: null,
  instagram_url: null,
  facebook_url: null,
};

/** Fake Express response: it only stores the headers. */
function fakeResponse(): Response & { headers: Record<string, string> } {
  const headers: Record<string, string> = {};
  return {
    headers,
    setHeader: (name: string, value: string) => {
      headers[name] = value;
    },
  } as unknown as Response & { headers: Record<string, string> };
}

async function controllerWith(
  getBusinessDataFromCache: () => Promise<Business>,
): Promise<BusinessController> {
  const moduleRef = await Test.createTestingModule({ imports: [BusinessModule] })
    .overrideProvider(BusinessService)
    .useValue({ getBusinessDataFromCache })
    .overrideProvider(PrismaService)
    .useValue({})
    .overrideProvider(CACHE_MANAGER)
    .useValue({})
    .compile();
  return moduleRef.get(BusinessController);
}

describe("BusinessController (HU-01)", () => {
  it("GET /business delegates to the service and returns its result (200)", async () => {
    const getBusinessData = jest.fn(() => Promise.resolve(BUSINESS_WITHOUT_CONTACT));
    const controller = await controllerWith(getBusinessData);
    const response = fakeResponse();

    await expect(controller.getBusinessData(response)).resolves.toEqual(BUSINESS_WITHOUT_CONTACT);
    expect(getBusinessData).toHaveBeenCalledTimes(1);
    expect(response.headers).toEqual({});
  });

  it("503 adds Retry-After so the client knows when to retry", async () => {
    const controller = await controllerWith(() =>
      Promise.reject(new ServiceUnavailableException()),
    );
    const response = fakeResponse();

    await expect(controller.getBusinessData(response)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(response.headers).toEqual({ "Retry-After": "30" });
  });

  it("other errors pass through without extra headers", async () => {
    const controller = await controllerWith(() => Promise.reject(new Error("unexpected")));
    const response = fakeResponse();

    await expect(controller.getBusinessData(response)).rejects.toThrow("unexpected");
    expect(response.headers).toEqual({});
  });

  it("any other method responds 405 with the Allow header", async () => {
    const controller = await controllerWith(() => Promise.resolve(BUSINESS_WITHOUT_CONTACT));
    const response = fakeResponse();

    const error = (() => {
      try {
        controller.rejectWriteMethods(response);
      } catch (caught) {
        return caught;
      }
    })();

    expect(error).toBeInstanceOf(HttpException);
    expect((error as HttpException).getStatus()).toBe(HttpStatus.METHOD_NOT_ALLOWED);
    expect(response.headers).toEqual({ Allow: "GET, HEAD" });
  });
});
