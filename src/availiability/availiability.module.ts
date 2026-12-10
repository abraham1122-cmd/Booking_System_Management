


import { Module } from '@nestjs/common';

import { AvailiabilityController } from './availiability.controller.js';
import { AvailiabilityService } from './availiability.service.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';

@Module({
  imports: [VehiclesModule],
  controllers: [AvailiabilityController],
  providers: [AvailiabilityService],

  exports: [AvailiabilityService]
})
export class AvailabilityModule {}
