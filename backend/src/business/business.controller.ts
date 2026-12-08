import {
  All,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Res,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  ApiExcludeEndpoint,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import type { Response } from "express";
import { BusinessDto } from "./business.dto.js";
import { BusinessService } from "./business.service.js";

/** Métodos que acepta /negocio. Express responde HEAD con el handler de GET. */
export const BUSINESS_ALLOW_HEADER = "GET, HEAD";

/** Segundos que se sugiere esperar antes de reintentar cuando la base no responde. */
export const BUSINESS_RETRY_AFTER_SECONDS = "30";

/** HU-01: ruta pública de solo lectura. La edición va por /admin/negocio (HU-32). */
@ApiTags("negocio")
@Controller("negocio")
export class BusinessController {
  constructor(private readonly business: BusinessService) {}

  /** 200 con la información; 404 si no está registrada; 503 si la base no responde. */
  @Get()
  @ApiOperation({ summary: "Información pública del negocio (HU-01)" })
  @ApiOkResponse({ type: BusinessDto })
  @ApiNotFoundResponse({ description: "La información del negocio no está registrada." })
  @ApiServiceUnavailableResponse({
    description:
      "La base de datos no responde y no hay una copia en caché. Incluye el encabezado Retry-After.",
  })
  async get(@Res({ passthrough: true }) response: Response): Promise<BusinessDto> {
    try {
      return await this.business.get();
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        response.setHeader("Retry-After", BUSINESS_RETRY_AFTER_SECONDS);
      }
      throw error;
    }
  }

  /**
   * La ruta existe pero solo se lee: cualquier otro método responde 405 con el
   * encabezado Allow (RFC 9110), no 404.
   */
  @All()
  @ApiExcludeEndpoint()
  readOnly(@Res({ passthrough: true }) response: Response): never {
    response.setHeader("Allow", BUSINESS_ALLOW_HEADER);
    throw new HttpException(
      {
        statusCode: HttpStatus.METHOD_NOT_ALLOWED,
        error: "METHOD_NOT_ALLOWED",
        message: "La información del negocio solo se puede consultar.",
      },
      HttpStatus.METHOD_NOT_ALLOWED,
    );
  }
}
