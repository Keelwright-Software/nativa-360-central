import { applyDecorators } from "@nestjs/common";
import { ApiResponse, type ApiResponseSchemaHost } from "@nestjs/swagger";
import { z } from "zod";

/**
 * Error format shared by every route (docs/system-design.md, RNF-05). The
 * `message` is in Spanish because the frontends show it as it is; `fields`
 * only comes with validation errors, one message per invalid field.
 */
export const errorResponseSchema = z
  .object({
    statusCode: z.number().int().meta({ example: 400 }),
    error: z
      .string()
      .meta({ description: "Stable code to branch on.", example: "VALIDATION_ERROR" }),
    message: z.string().meta({ description: "Text for the user, in Spanish." }),
    fields: z.record(z.string(), z.string()).optional(),
  })
  .meta({ description: "Error response shared by every route." });

export type ErrorResponse = z.infer<typeof errorResponseSchema>;

/** Response headers as @nestjs/swagger describes them. */
type HeadersObject = NonNullable<ApiResponseSchemaHost["headers"]>;

/** The schema in OpenAPI 3.0 format; registered as `ErrorResponse` in the document. */
export const ERROR_RESPONSE_OPENAPI_SCHEMA = z.toJSONSchema(errorResponseSchema, {
  target: "openapi-3.0",
}) as ApiResponseSchemaHost["schema"];

/** `Retry-After` header of a 503: seconds to wait before trying again. */
export const RETRY_AFTER_HEADER: HeadersObject = {
  "Retry-After": {
    description: "Seconds to wait before trying again.",
    schema: { type: "integer", example: 30 },
  },
};

/** Documents an error response with the shared schema and a real example. */
export function ApiErrorResponse(
  status: number,
  description: string,
  example: ErrorResponse,
  headers?: HeadersObject,
): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiResponse({
      status,
      description,
      headers,
      schema: { allOf: [{ $ref: "#/components/schemas/ErrorResponse" }], example },
    }),
  );
}
