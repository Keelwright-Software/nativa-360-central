import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { configureApp, setupApiDocs } from "./app.setup.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  configureApp(app);
  setupApiDocs(app);

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
