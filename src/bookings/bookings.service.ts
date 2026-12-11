


import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { bookings } from './bookings.store.js';

import {
  Booking,
  BookingStatus,
} from './entities/booking.entity.js';

import { CreateBookingDto } from './dto/create-booking.dto.js';

import { AvailiabilityService } from '../availiability/availiability.service.js';
import { VehiclesService } from '../vehicles/vehicles.service.js';

import { UserRole } from '../users/entities/user.entity.js';

import { payments } from '../payments/payments.store.js';
import { PaymentStatus } from '../payments/entities/payment.entity.js';

type AuthenticatedUser = {
  userId: number;
  email: string;
  role: UserRole;
};

@Injectable()
export class BookingsService {
  constructor(
    private readonly availabilityService: AvailiabilityService,
    private readonly vehiclesService: VehiclesService,
  ) {}

  // Get bookings according to user role
  findAllForUser(user: AuthenticatedUser): Booking[] {
    if (user.role === UserRole.ADMIN) {
      return bookings;
    }

    if (user.role === UserRole.RENTER) {
      return bookings.filter(
        (booking) => booking.renterId === user.userId,
      );
    }

    if (user.role === UserRole.OWNER) {
      return bookings.filter((booking) => {
        const vehicle = this.vehiclesService.findOne(
          booking.vehicleId,
        );

        return vehicle.ownerId === user.userId;
      });
    }

    throw new ForbiddenException('Access denied');
  }

  // Find one booking and verify access
  findOneForUser(
    id: number,
    user: AuthenticatedUser,
  ): Booking {
    const booking = bookings.find(
      (item) => item.id === id,
    );

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (user.role === UserRole.ADMIN) {
      return booking;
    }

    if (
      user.role === UserRole.RENTER &&
      booking.renterId === user.userId
    ) {
      return booking;
    }

    if (user.role === UserRole.OWNER) {
      const vehicle = this.vehiclesService.findOne(
        booking.vehicleId,
      );

      if (vehicle.ownerId === user.userId) {
        return booking;
      }
    }

    throw new ForbiddenException(
      'You cannot access this booking',
    );
  }

  // Create booking
  create(
    dto: CreateBookingDto,
    userId: number,
  ): Booking {
    // Check vehicle and dates before creating.
    this.availabilityService.checkAvailability(dto);

    const nextId =
      bookings.length > 0
        ? Math.max(...bookings.map((item) => item.id)) + 1
        : 1;

    const newBooking: Booking = {
      id: nextId,
      vehicleId: dto.vehicleId,
      renterId: userId,
      pickupDate: dto.pickupDate,
      returnDate: dto.returnDate,
      status: BookingStatus.PENDING,
    };

    bookings.push(newBooking);

    return newBooking;
  }

  // Approve booking
  approve(
    id: number,
    user: AuthenticatedUser,
  ): Booking {
    const booking = this.findOneForUser(id, user);

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException(
        'Only pending bookings can be approved',
      );
    }

    // Check dates again before approval.
    this.availabilityService.checkAvailability({
      vehicleId: booking.vehicleId,
      pickupDate: booking.pickupDate,
      returnDate: booking.returnDate,
    },
    booking.id,
);

    booking.status = BookingStatus.APPROVED;

    return booking;
  }

  // Reject booking
  reject(
    id: number,
    user: AuthenticatedUser,
  ): Booking {
    const booking = this.findOneForUser(id, user);

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException(
        'Only pending bookings can be rejected',
      );
    }

    booking.status = BookingStatus.REJECTED;

    return booking;
  }

  // Cancel booking
  cancel(
    id: number,
    user: AuthenticatedUser,
  ): Booking {
    const booking = this.findOneForUser(id, user);

    if (
      booking.status === BookingStatus.CANCELLED ||
      booking.status === BookingStatus.REJECTED ||
      booking.status === BookingStatus.COMPLETED
    ) {
      throw new ConflictException(
        'This booking cannot be cancelled',
      );
    }

    const relatedPayment = payments.find(
      (payment) => payment.bookingId === booking.id &&
        payment.status === PaymentStatus.PAID,
    );

    if (relatedPayment) {
      throw new ConflictException(
        'Refund the payment before cancelling this booking',
      );
    }

    // Close any pending payment when the booking is cancelled.
    payments
      .filter(
        (payment) =>
          payment.bookingId === booking.id &&
          payment.status === PaymentStatus.PENDING,
      )
      .forEach((payment) => {
        payment.status = PaymentStatus.FAILED;
      });

    booking.status = BookingStatus.CANCELLED;

    return booking;
  }

  // Complete booking after rental and confirmed payment.
  complete(
    id: number,
    user: AuthenticatedUser,
  ): Booking {
    const booking = this.findOneForUser(id, user);

    if (booking.status !== BookingStatus.APPROVED) {
      throw new ConflictException(
        'Only approved bookings can be completed',
      );
    }

    const paidPayment = payments.find(
      (payment) =>
        payment.bookingId === booking.id &&
        payment.status === PaymentStatus.PAID,
    );

    if (!paidPayment) {
      throw new ConflictException(
        'Booking cannot be completed before payment is confirmed',
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const returnDate = booking.returnDate.slice(0, 10);

    if (returnDate >= today) {
      throw new ConflictException(
        'Booking can only be completed after the return date',
      );
    }

    booking.status = BookingStatus.COMPLETED;

    return booking;
  }
}
