


import { Module } from '@nestjs/common';

import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';

import { AuthModule } from '../auth/auth.module.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';
import { AvailabilityModule } from '../availiability/availiability.module.js';

@Module({
  imports: [
    AuthModule,
    VehiclesModule,
    AvailabilityModule,
  ],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}