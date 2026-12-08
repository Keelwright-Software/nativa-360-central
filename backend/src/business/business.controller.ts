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
import { BUSINESS_OPENAPI_SCHEMA, type Business } from "./business.schema.js";
import { BusinessService } from "./business.service.js";

/** Methods /business accepts. Express answers HEAD with the GET handler. */
export const BUSINESS_ALLOW_HEADER = "GET, HEAD";

/** Seconds a client should wait before retrying when the database does not respond. */
export const BUSINESS_RETRY_AFTER_SECONDS = "30";

/** HU-01: public, read-only route. Editing goes through /admin/business (HU-32). */
@ApiTags("business")
@Controller("business")
export class BusinessController {
  constructor(private readonly business: BusinessService) {}

  /** 200 with the information; 404 if it is not registered; 503 if the database does not respond. */
  @Get()
  @ApiOperation({ summary: "Public business information (HU-01)" })
  @ApiOkResponse({ description: "Public business information.", schema: BUSINESS_OPENAPI_SCHEMA })
  @ApiNotFoundResponse({ description: "Business information has not been registered yet." })
  @ApiServiceUnavailableResponse({
    description:
      "The database does not respond and there is no cached copy. Includes the Retry-After header.",
  })
  async getBusinessData(@Res({ passthrough: true }) response: Response): Promise<Business> {
    try {
      return await this.business.getBusinessDataFromCache();
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        response.setHeader("Retry-After", BUSINESS_RETRY_AFTER_SECONDS);
      }
      throw error;
    }
  }

  /**
   * The route exists but is read-only: any other method gets 405 with the
   * Allow header (RFC 9110), not 404.
   */
  @All()
  @ApiExcludeEndpoint()
  rejectWriteMethods(@Res({ passthrough: true }) response: Response): never {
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
