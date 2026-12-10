

import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { BookingsController } from './bookings.controller.js';
import { AvailabilityModule } from '../availiability/availiability.module.js';


@Module({
  imports: [
    AvailabilityModule
  ],
  
  providers: [BookingsService],
  controllers: [BookingsController]
})
export class BookingsModule {}
