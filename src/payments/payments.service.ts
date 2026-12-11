



import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import { payments } from './payments.store.js';

import {
  Payment,
  PaymentMethod,
  PaymentStatus,
} from './entities/payment.entity.js';

import { CreatePaymentDto } from './dto/create-payment.dto.js';

import { bookings } from '../bookings/bookings.store.js';
import { BookingStatus } from '../bookings/entities/booking.entity.js';

import { VehiclesService } from '../vehicles/vehicles.service.js';
import { UserRole } from '../users/entities/user.entity.js';

type AuthenticatedUser = {
  userId: number;
  email: string;
  role: UserRole;
};

@Injectable()
export class PaymentsService {
  constructor(
    private readonly vehiclesService: VehiclesService,
  ) {}

  // Find a booking
  private findBooking(bookingId: number) {
    const booking = bookings.find(
      (item) => item.id === bookingId,
    );

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  // Check whether a user can access a payment
  private checkPaymentAccess(
    payment: Payment,
    user: AuthenticatedUser,
  ): void {
    if (user.role === UserRole.ADMIN) {
      return;
    }

    const booking = this.findBooking(payment.bookingId);

    if (
      user.role === UserRole.RENTER &&
      booking.renterId === user.userId
    ) {
      return;
    }

    if (user.role === UserRole.OWNER) {
      const vehicle = this.vehiclesService.findOne(
        booking.vehicleId,
      );

      if (vehicle.ownerId === user.userId) {
        return;
      }
    }

    throw new ForbiddenException(
      'You cannot access this payment',
    );
  }

  // Get all payments according to role
  findAll(user: AuthenticatedUser): Payment[] {
    if (user.role === UserRole.ADMIN) {
      return payments;
    }

    if (user.role === UserRole.RENTER) {
      return payments.filter(
        (payment) => payment.renterId === user.userId,
      );
    }

    if (user.role === UserRole.OWNER) {
      return payments.filter((payment) => {
        const booking = bookings.find(
          (item) => item.id === payment.bookingId,
        );

        if (!booking) return false;

        const vehicle = this.vehiclesService.findOne(
          booking.vehicleId,
        );

        return vehicle.ownerId === user.userId;
      });
    }

    throw new ForbiddenException('Access denied');
  }

  // Get one payment
  findOne(id: number, user: AuthenticatedUser): Payment {
    const payment = payments.find(
      (item) => item.id === id,
    );

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    this.checkPaymentAccess(payment, user);

    return payment;
  }

  // Create payment
  create(
    dto: CreatePaymentDto,
    user: AuthenticatedUser,
  ): Payment {
    const booking = this.findBooking(dto.bookingId);

    // Only the renter who owns the booking can pay
    if (booking.renterId !== user.userId) {
      throw new ForbiddenException(
        'You can only pay for your own bookings',
      );
    }

    // Booking must be approved first
    if (booking.status !== BookingStatus.APPROVED) {
      throw new ConflictException(
        'Payment is only allowed for approved bookings',
      );
    }

    // Prevent duplicate pending or paid payments
    const existingPayment = payments.find(
      (payment) =>
        payment.bookingId === dto.bookingId &&
        (
          payment.status === PaymentStatus.PENDING ||
          payment.status === PaymentStatus.PAID
        ),
    );

    if (existingPayment) {
      throw new ConflictException(
        'A pending or completed payment already exists for this booking',
      );
    }

    // Get vehicle price
    const vehicle = this.vehiclesService.findOne(
      booking.vehicleId,
    );

    // Calculate rental duration
    const pickup = new Date(booking.pickupDate).getTime();
    const returning = new Date(booking.returnDate).getTime();

    const rentalDays = Math.ceil(
      (returning - pickup) / (1000 * 60 * 60 * 24),
    );

    if (!Number.isFinite(rentalDays) || rentalDays <= 0) {
      throw new ConflictException(
        'Invalid booking rental dates',
      );
    }

    // Calculate total payment
    const amount = rentalDays * vehicle.pricePerDay;

    const nextId =
      payments.length > 0
        ? Math.max(...payments.map((item) => item.id)) + 1
        : 1;

    const newPayment: Payment = {
      id: nextId,
      bookingId: booking.id,
      renterId: user.userId,
      amount,
      method: dto.method,
      status: PaymentStatus.PENDING,
      transactionReference: dto.transactionReference,
      createdAt: new Date().toISOString(),
    };

    payments.push(newPayment);

    return newPayment;
  }

  // Admin confirms payment


confirm(id: number): Payment {
  const payment = this.findPaymentById(id);

  if (payment.status !== PaymentStatus.PENDING) {
    throw new ConflictException(
      'Only pending payments can be confirmed',
    );
  }

  const booking = this.findBooking(payment.bookingId);

  if (booking.status !== BookingStatus.APPROVED) {
    throw new ConflictException(
      'Payment can only be confirmed for an approved booking',
    );
  }

  payment.status = PaymentStatus.PAID;

  return payment;
}


  // Admin marks payment as failed
  fail(id: number): Payment {
    const payment = this.findPaymentById(id);

    if (payment.status !== PaymentStatus.PENDING) {
      throw new ConflictException(
        'Only pending payments can be marked as failed',
      );
    }

    payment.status = PaymentStatus.FAILED;

    return payment;
  }

  // Admin refunds a paid payment
  refund(id: number): Payment {
    const payment = this.findPaymentById(id);

    if (payment.status !== PaymentStatus.PAID) {
      throw new ConflictException(
        'Only paid payments can be refunded',
      );
    }

    payment.status = PaymentStatus.REFUNDED;

    return payment;
  }

  // Find payment without user access check
  private findPaymentById(id: number): Payment {
    const payment = payments.find(
      (item) => item.id === id,
    );

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
}
