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
import type { BusinessDto } from "./business.dto.js";

/** Clave de la información del negocio en la caché. HU-32 la invalida al editar. */
export const BUSINESS_CACHE_KEY = "business";

/** La información del negocio casi no cambia: un minuto evita ir a la base en cada visita. */
export const BUSINESS_CACHE_TTL_MS = 60_000;

@Injectable()
export class BusinessService {
  private readonly logger = new Logger(BusinessService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  /** HU-01: información pública del negocio, desde la caché si está fresca. */
  async get(): Promise<BusinessDto> {
    const cached = await this.cache.get<BusinessDto>(BUSINESS_CACHE_KEY);
    if (cached) return cached;

    const business = await this.readFromDatabase();
    if (!business) {
      throw new NotFoundException({
        statusCode: 404,
        error: "NOT_FOUND",
        message: "La información del negocio todavía no está registrada.",
      });
    }

    await this.cache.set(BUSINESS_CACHE_KEY, business, BUSINESS_CACHE_TTL_MS);
    return business;
  }

  private async readFromDatabase(): Promise<BusinessDto | null> {
    try {
      // Rol anon: la política RLS de la tabla solo le permite leer.
      const db = await this.prisma.forAnon();
      return await db.orm.public.Business.select(
        "nombre",
        "descripcion",
        "direccion",
        "telefono",
        "whatsapp",
        "correo",
        "horario",
        "instagram_url",
        "facebook_url",
      )
        .orderBy((business) => business.negocio_id.asc())
        .first();
    } catch (error) {
      this.logger.error(
        "No se pudo leer la información del negocio.",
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
