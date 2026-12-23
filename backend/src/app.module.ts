import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { AppCacheModule } from "./cache/cache.module.js";
import { envValidationSchema } from "./config/env.validation.js";
import { HealthModule } from "./health/health.module.js";
import { BusinessModule } from "./business/business.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { ProductsModule } from "./products/products.module.js";
import { SupabaseModule } from "./supabase/supabase.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Doppler injects the variables: no .env file is read.
      ignoreEnvFile: true,
      validationSchema: envValidationSchema,
    }),
    AppCacheModule,
    PrismaModule,
    SupabaseModule,
    HealthModule,
    BusinessModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
