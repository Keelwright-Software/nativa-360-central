import {
  BadRequestException,
  Controller,
  Get,
  Query,
  Res,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import type { Response } from "express";
import { API_VERSION } from "../common/api-version.js";
import { ApiErrorResponse, RETRY_AFTER_HEADER } from "../common/error-response.schema.js";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  PRODUCT_PAGE_OPENAPI_SCHEMA,
  productListQuerySchema,
  type ProductListQuery,
  type ProductPage,
} from "./products.schema.js";
import { ProductsService } from "./products.service.js";

/** A query string value as Express parses it: missing, once or repeated. */
type QueryValue = string | string[] | undefined;

/** Seconds a client should wait before retrying when the database does not respond. */
export const PRODUCTS_RETRY_AFTER_SECONDS = "30";

/** HU-02: public catalog. Only active products are listed (RN-02). */
@ApiTags("products")
@Controller({ path: "products", version: API_VERSION })
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  /** 200 with one page of active products; 400 if the pagination is invalid; 503 if the database does not respond. */
  @Get()
  @ApiOperation({
    summary: "Paginated catalog of active products (HU-02)",
    description:
      'Public, no session needed. Only active products (RN-02), sorted by name. `in_stock` is false when the product has no stock: the store shows it as "Agotado".',
  })
  @ApiQuery({ name: "page", required: false, schema: { type: "integer", minimum: 1, default: 1 } })
  @ApiQuery({
    name: "limit",
    required: false,
    schema: { type: "integer", minimum: 1, maximum: MAX_PAGE_SIZE, default: DEFAULT_PAGE_SIZE },
  })
  @ApiOkResponse({
    description: "One page of active products. A page past the last one has no items.",
    schema: PRODUCT_PAGE_OPENAPI_SCHEMA,
  })
  @ApiErrorResponse(
    400,
    "page or limit is not valid (for example page=0, page=abc or limit=500).",
    {
      statusCode: 400,
      error: "VALIDATION_ERROR",
      message: "La cantidad por página debe ser un número entre 1 y 100.",
      fields: { limit: "La cantidad por página debe ser un número entre 1 y 100." },
    },
  )
  @ApiErrorResponse(
    503,
    "The database does not respond.",
    {
      statusCode: 503,
      error: "SERVICE_UNAVAILABLE",
      message: "El catálogo no está disponible en este momento.",
    },
    RETRY_AFTER_HEADER,
  )
  async listProducts(
    @Query("page") page: QueryValue,
    @Query("limit") limit: QueryValue,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ProductPage> {
    const pagination = parsePagination(page, limit);
    try {
      return await this.products.listActiveProducts(pagination);
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        response.setHeader("Retry-After", PRODUCTS_RETRY_AFTER_SECONDS);
      }
      throw error;
    }
  }
}

/** Validates page and limit with Zod; invalid values answer 400 in the API error format. */
function parsePagination(page: QueryValue, limit: QueryValue): ProductListQuery {
  const result = productListQuerySchema.safeParse({ page, limit });
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0]);
    fields[field] ??= issue.message;
  }
  throw new BadRequestException({
    statusCode: 400,
    error: "VALIDATION_ERROR",
    message: Object.values(fields)[0] ?? "Los parámetros page y limit no son válidos.",
    fields,
  });
}
