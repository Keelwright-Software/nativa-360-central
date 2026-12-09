import { CACHE_MANAGER } from "@nestjs/cache-manager";
import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { Cache } from "cache-manager";
import { PrismaService } from "../prisma/prisma.service.js";
import { businessSchema, type Business } from "./business.schema.js";

/** Cache key for the business information. HU-32 invalidates it on edit. */
export const BUSINESS_CACHE_KEY = "business";

/** Business information rarely changes: one minute avoids a database read on every visit. */
export const BUSINESS_CACHE_TTL_MS = 60_000;

/** Prisma client bound to the anon role: what public routes read with. */
type AnonDb = Awaited<ReturnType<PrismaService["forAnon"]>>;

/** HU-01 query: the first registered row, with only the public fields. */
function queryBusiness(db: AnonDb) {
  return db.orm.public.Business.select(
    "name",
    "description",
    "address",
    "phone",
    "whatsapp",
    "email",
    "opening_hours",
    "instagram_url",
    "facebook_url",
  )
    .orderBy((business) => business.business_id.asc())
    .first();
}

/** Row as the Prisma contract types it (`null` when the table is empty). */
type BusinessRow = NonNullable<Awaited<ReturnType<typeof queryBusiness>>>;

@Injectable()
export class BusinessService {
  private readonly logger = new Logger(BusinessService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  /**
   * HU-01: public business information. Returns the cached copy while it is
   * fresh; otherwise reads it from the database and caches it.
   */
  async getBusinessDataFromCache(): Promise<Business> {
    const cached = await this.cache.get<Business>(BUSINESS_CACHE_KEY);
    if (cached) return cached;

    const row = await this.fetchBusinessDataFromDatabase();
    if (!row) {
      throw new NotFoundException({
        statusCode: 404,
        error: "NOT_FOUND",
        message: "La información del negocio todavía no está registrada.",
      });
    }

    // The response contract is the Zod schema, not the table: extra or
    // malformed columns never reach the client.
    const business = businessSchema.parse(row);
    await this.cache.set(BUSINESS_CACHE_KEY, business, BUSINESS_CACHE_TTL_MS);
    return business;
  }

  private async fetchBusinessDataFromDatabase(): Promise<BusinessRow | null> {
    try {
      // anon role: the table's RLS policy only lets it read.
      const db = await this.prisma.forAnon();
      return await queryBusiness(db);
    } catch (error) {
      this.logger.error(
        "Could not read the business information.",
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException({
        statusCode: 503,
        error: "SERVICE_UNAVAILABLE",
        message: "La información del negocio no está disponible en este momento.",
      });
    }
  }
}
