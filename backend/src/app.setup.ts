import { type INestApplication, VersioningType } from "@nestjs/common";
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import { API_VERSION } from "./common/api-version.js";
import { ERROR_RESPONSE_OPENAPI_SCHEMA } from "./common/error-response.schema.js";

/**
 * API versioning by URI (`/v1/business`, `/v1/products`): the version is
 * visible in every URL, easy to cache and to call from the frontends. A
 * breaking change ships as `/v2` while `/v1` keeps working. `/health` and `/`
 * are not versioned: they describe the server, not the API contract.
 */
export function configureApp(app: INestApplication): void {
  app.enableVersioning({ type: VersioningType.URI });

  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (allowedOrigins.length > 0) {
    app.enableCors({ origin: allowedOrigins });
  }
}

/** OpenAPI document of the API, shared by /docs (Scalar) and /docs-json. */
export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle("Nativa 360 API")
    .setDescription(
      [
        "Public API of **Nativa 360**, the macrobiotic store in Pérez Zeledón.",
        "",
        "- Every route is versioned in the URL: the current version is `v1`.",
        "- Errors always share the `ErrorResponse` format. Its `message` is in Spanish because the store and the landing show it as it is.",
        "- When the database does not respond the API answers `503` with a `Retry-After` header (seconds).",
      ].join("\n"),
    )
    .setVersion(`${API_VERSION}.0.0`)
    .addTag("business", "Business information shown by the landing page (HU-01).")
    .addTag("products", "Product catalog of the online store (HU-02).")
    .addTag("health", "Server status, not versioned.")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  document.components = {
    ...document.components,
    schemas: { ...document.components?.schemas, ErrorResponse: ERROR_RESPONSE_OPENAPI_SCHEMA },
  };
  return document;
}

/**
 * Brand of the store (same colors and font as the e-com and the landing):
 * blue as the main color, white background and green only as an accent.
 */
const SCALAR_BRAND_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Gabarito:wght@400;500;600;700&display=swap");
.light-mode {
  --scalar-font: "Gabarito", system-ui, sans-serif;
  --scalar-color-1: #0e1b33;
  --scalar-color-2: #4d5b73;
  --scalar-color-3: #6b7891;
  --scalar-color-accent: #0d3f9e;
  --scalar-background-1: #ffffff;
  --scalar-background-2: #eff3fa;
  --scalar-background-3: #e3eaf6;
  --scalar-background-accent: #e3eaf6;
  --scalar-border-color: #cfd9ea;
  --scalar-color-green: #2a7743;
  --scalar-color-red: #a8281c;
  --scalar-color-orange: #875a08;
  --scalar-color-blue: #0d3f9e;
  --scalar-button-1: #0d3f9e;
  --scalar-button-1-hover: #08296b;
  --scalar-button-1-color: #ffffff;
  --scalar-sidebar-background-1: #0d3f9e;
  --scalar-sidebar-color-1: #ffffff;
  --scalar-sidebar-color-2: #d6e0f5;
  --scalar-sidebar-color-active: #ffffff;
  --scalar-sidebar-item-hover-background: #08296b;
  --scalar-sidebar-item-hover-color: #ffffff;
  --scalar-sidebar-item-active-background: #08296b;
  --scalar-sidebar-border-color: #08296b;
  --scalar-sidebar-search-background: #08296b;
  --scalar-sidebar-search-color: #ffffff;
  --scalar-sidebar-search-border-color: #08296b;
  --scalar-radius: 0;
  --scalar-radius-lg: 0;
  --scalar-radius-xl: 0;
}
`;

/** Interactive reference with Scalar at /docs; the raw document at /docs-json. */
export function setupApiDocs(app: INestApplication): void {
  const document = buildOpenApiDocument(app);
  // @nestjs/swagger only serves the OpenAPI JSON; Scalar renders the reference.
  SwaggerModule.setup("docs", app, document, { swaggerUiEnabled: false });
  app.use(
    "/docs",
    apiReference({
      content: document,
      metaData: { title: "Nativa 360 API" },
      theme: "none",
      customCss: SCALAR_BRAND_CSS,
      // The store is light (white background, blue): the docs follow it.
      forceDarkModeState: "light",
      hideDarkModeToggle: true,
      // Only the API reference: no Scalar toolbar, deploy promos or AI chat.
      showDeveloperTools: "never",
      agent: { disabled: true },
    }),
  );
}
