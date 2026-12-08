import {
  BadRequestException,
  Controller,
  Get,
  Query,
  Res,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import type { Response } from "express";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  PRODUCT_PAGE_OPENAPI_SCHEMA,
  productListQuerySchema,
  type ProductListQuery,
  type ProductPage,
} from "./products.schema.js";
import { ProductsService } from "./products.service.js";

/** Seconds a client should wait before retrying when the database does not respond. */
export const PRODUCTS_RETRY_AFTER_SECONDS = "30";

/** HU-02: public catalog. Only active products are listed (RN-02). */
@ApiTags("products")
@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  /** 200 with one page of active products; 400 if the pagination is invalid; 503 if the database does not respond. */
  @Get()
  @ApiOperation({ summary: "Paginated catalog of active products (HU-02)" })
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
  @ApiBadRequestResponse({ description: "page or limit is not valid." })
  @ApiServiceUnavailableResponse({
    description: "The database does not respond. Includes the Retry-After header.",
  })
  async listProducts(
    @Query() query: Record<string, unknown>,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ProductPage> {
    const pagination = parsePagination(query);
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
function parsePagination(query: Record<string, unknown>): ProductListQuery {
  const result = productListQuerySchema.safeParse({ page: query.page, limit: query.limit });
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
