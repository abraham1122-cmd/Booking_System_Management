

import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { BookingsController } from './bookings.controller.js';
import { AvailabilityModule } from '../availiability/availiability.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';


@Module({
  imports: [
    AvailabilityModule,
    AuthModule,
    VehiclesModule
   
  ],

  providers: [BookingsService,
    VehiclesService
  ],
  controllers: [BookingsController]
})
export class BookingsModule {}
