


import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { VehiclesService } from '../vehicles/vehicles.service.js';
import { bookings } from '../bookings/bookings.store.js';

import {
  BookingStatus,
} from '../bookings/entities/booking.entity.js';

import { CheckAvailabilityDto } from './dto/check-availiability.dto.js';

@Injectable()
export class AvailiabilityService {
  constructor(
    private readonly vehiclesService: VehiclesService,
  ) {}

  checkAvailability(dto: CheckAvailabilityDto,
    excludeBookingId?: number
  ) {
    const pickup = new Date(dto.pickupDate).getTime();
    const returning = new Date(dto.returnDate).getTime();

    if (
      !Number.isFinite(pickup) ||
      !Number.isFinite(returning) ||
      pickup >= returning
    ) {
      throw new ConflictException(
        'Return date must be after pickup date',
      );
    }

    const today = new Date().toISOString().slice(0, 10);

    if (dto.pickupDate.slice(0, 10) < today) {
      throw new ConflictException(
        'Pickup date cannot be in the past',
      );
    }

    const vehicle = this.vehiclesService.findOne(
      dto.vehicleId,
    );

    if (!vehicle.isAvailable) {
      throw new ConflictException(
        'This vehicle is currently unavailable',
      );
    }

    // These statuses block another reservation.
    const activeStatuses = [
      BookingStatus.PENDING,
      BookingStatus.UNDER_REVIEW,
      BookingStatus.ACCEPTED,
      BookingStatus.APPROVED,
    ];

    const hasConflict = bookings.some((booking) => {

      if(booking.id === excludeBookingId){
        return false
      }
     
      if (
        booking.vehicleId !== dto.vehicleId ||
        !activeStatuses.includes(booking.status)
      ) {
        return false;
      }

      const existingPickup = new Date(
        booking.pickupDate,
      ).getTime();

      const existingReturn = new Date(
        booking.returnDate,
      ).getTime();

      // Check whether the date ranges overlap.
      return (
        pickup < existingReturn &&
        returning > existingPickup
      );
    });

    if (hasConflict) {
      throw new ConflictException(
        'This vehicle is already booked for the selected dates',
      );
    }

    return {
      vehicleId: dto.vehicleId,
      pickupDate: dto.pickupDate,
      returnDate: dto.returnDate,
      available: true,
      message: 'Vehicle is available for these dates',
    };
  }
}

