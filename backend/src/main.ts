import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { apiReference } from "@scalar/nestjs-api-reference";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (allowedOrigins.length > 0) {
    app.enableCors({ origin: allowedOrigins });
  }

  const openApiConfig = new DocumentBuilder()
    .setTitle("Nativa 360 API")
    .setDescription("Nativa 360 API documentation")
    .setVersion("0.0.1")
    .addBearerAuth()
    .build();
  const openApiDocument = SwaggerModule.createDocument(app, openApiConfig);
  // The interactive reference is rendered with Scalar at /docs. @nestjs/swagger
  // only builds the OpenAPI document and serves it as JSON at /docs-json.
  SwaggerModule.setup("docs", app, openApiDocument, { swaggerUiEnabled: false });
  app.use(
    "/docs",
    apiReference({
      content: openApiDocument,
      // Only the API reference: no Scalar toolbar, deploy promos or AI chat.
      showDeveloperTools: "never",
      agent: { disabled: true },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
