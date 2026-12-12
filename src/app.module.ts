import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersService } from './users/users.service.js';
import { UsersController } from './users/users.controller.js';
import { UsersModule } from './users/users.module.js';
import { VehiclesModule } from './vehicles/vehicles.module.js';
import { PaymentsController } from './payments/payments.controller.js';
import { PaymentsService } from './payments/payments.service.js';
import { PaymentsModule } from './payments/payments.module.js';
import { AvailiabilityController } from './availiability/availiability.controller.js';
import { AvailiabilityService } from './availiability/availiability.service.js';
import { AvailabilityModule } from './availiability/availiability.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { AiModule } from './ai/ai.module.js';

import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration.js';
import { validationSchema } from './config/validation.schema.js';
import { LoggerMiddleware } from './common/middleware/logger/logger.middleware.js';
import { NestModule } from '@nestjs/common';
import { MiddlewareConsumer } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [

    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
      envFilePath: '.env'
    }),

   ThrottlerModule.forRoot([{

    ttl: 60000,
    limit: 10,
   }]),

    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'sw-booking-system-management',
    }),
    AuthModule,
    UsersModule,
    VehiclesModule,
    PaymentsModule,
    AvailabilityModule,
    BookingsModule,
    AiModule,
  ],
  controllers: [AppController, UsersController, PaymentsController, AvailiabilityController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    
    AppService, UsersService, PaymentsService, AvailiabilityService

  ],
})
export class AppModule implements NestModule{

  configure(consumer: MiddlewareConsumer) {
    consumer
    .apply(LoggerMiddleware)
    .forRoutes("*")
  }
}
