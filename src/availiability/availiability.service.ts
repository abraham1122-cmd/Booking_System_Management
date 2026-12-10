// import { Injectable } from '@nestjs/common';

// @Injectable()
// export class AvailiabilityService {}



import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { VehiclesService } from '../vehicles/vehicles.service.js';
import { bookings } from '../bookings/bookings.store.js';
import { BookingStatus } from '../bookings/entities/booking.entity.js';

import { CheckAvailabilityDto } from './dto/check-availiability.dto.js';

@Injectable()
export class AvailiabilityService {
  constructor(
    private readonly vehiclesService: VehiclesService,
  ) {}

  checkAvailability(query: CheckAvailabilityDto) {
    const {
      vehicleId,
      pickupDate,
      returnDate,
    } = query;

    // 1. Validate the date range
    const pickupTime = new Date(pickupDate).getTime();
    const returnTime = new Date(returnDate).getTime();

    if (pickupTime >= returnTime) {
      throw new BadRequestException(
        'Return date must be after pickup date',
      );
    }

    // 2. Check whether the vehicle exists
    const vehicle = this.vehiclesService.findOne(vehicleId);

    // 3. Check whether the vehicle is listed as available
    if (!vehicle.isAvailable) {
      return {
        vehicleId,
        available: false,
        message: 'Vehicle is currently unavailable',
      };
    }

    // 4. Find bookings that block availability
    const activeBookings = bookings.filter(
      (booking) =>
        booking.vehicleId === vehicleId &&
        [
          BookingStatus.PENDING,
          BookingStatus.UNDER_REVIEW,
          BookingStatus.ACCEPTED,
          BookingStatus.APPROVED,
        ].includes(booking.status),
    );

    // 5. Check for overlapping dates
    const hasConflict = activeBookings.some((booking) => {
      const existingPickup = new Date(
        booking.pickupDate,
      ).getTime();

      const existingReturn = new Date(
        booking.returnDate,
      ).getTime();

      return (
        pickupTime < existingReturn &&
        returnTime > existingPickup
      );
    });

    // 6. Return availability result
    return {
      vehicleId,
      pickupDate,
      returnDate,
      available: !hasConflict,
      message: hasConflict
        ? 'Vehicle is already booked for these dates'
        : 'Vehicle is available for the requested dates',
    };
  }
}
