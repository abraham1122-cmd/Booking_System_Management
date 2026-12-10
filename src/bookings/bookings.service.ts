


import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { bookings } from './bookings.store.js';
import {
  Booking,
  BookingStatus,
} from './entities/booking.entity.js';

import { CreateBookingDto } from './dto/create-booking.dto.js';
import { AvailiabilityService } from '../availiability/availiability.service.js';

@Injectable()
export class BookingsService {
  constructor(
    private readonly availabilityService: AvailiabilityService,
  ) {}

  findAll(): Booking[] {
    return bookings;
  }

  findOne(id: number): Booking {
    const booking = bookings.find((item) => item.id === id);

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  create(dto: CreateBookingDto): Booking {
    const availability =
      this.availabilityService.checkAvailability(dto);

    if (!availability.available) {
      throw new ConflictException(availability.message);
    }

    const nextId =
      bookings.length > 0
        ? Math.max(...bookings.map((booking) => booking.id)) + 1
        : 1;

    const newBooking: Booking = {
      id: nextId,
      vehicleId: dto.vehicleId,
      renterId: dto.renterId,
      pickupDate: dto.pickupDate,
      returnDate: dto.returnDate,
      status: BookingStatus.PENDING,
    };

    bookings.push(newBooking);

    return newBooking;
  }

  cancel(id: number): Booking {
    const booking = this.findOne(id);

    if (
      booking.status === BookingStatus.CANCELLED ||
      booking.status === BookingStatus.COMPLETED ||
      booking.status === BookingStatus.REJECTED
    ) {
      throw new ConflictException(
        'This booking cannot be cancelled',
      );
    }

    booking.status = BookingStatus.CANCELLED;

    return booking;
  }




/////////

  approve(id: number): Booking {
  const booking = this.findOne(id);

  if (booking.status !== BookingStatus.PENDING) {
    throw new ConflictException(
      'Only pending bookings can be approved',
    );
  }

  booking.status = BookingStatus.APPROVED;

  return booking;
}

reject(id: number): Booking {
  const booking = this.findOne(id);

  if (booking.status !== BookingStatus.PENDING) {
    throw new ConflictException(
      'Only pending bookings can be rejected',
    );
  }

  booking.status = BookingStatus.REJECTED;

  return booking;
}
}