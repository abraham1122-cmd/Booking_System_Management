


// import {
//   Injectable,
//   NotFoundException,
//   ConflictException,
// } from '@nestjs/common';

// import { bookings } from './bookings.store.js';
// import {
//   Booking,
//   BookingStatus,
// } from './entities/booking.entity.js';

// import { CreateBookingDto } from './dto/create-booking.dto.js';
// import { AvailiabilityService } from '../availiability/availiability.service.js';

// @Injectable()
// export class BookingsService {
//   constructor(
//     private readonly availabilityService: AvailiabilityService,
//   ) {}

//   findAll(): Booking[] {
//     return bookings;
//   }

//   findOne(id: number): Booking {
//     const booking = bookings.find((item) => item.id === id);

//     if (!booking) {
//       throw new NotFoundException('Booking not found');
//     }

//     return booking;
//   }

//   create(dto: CreateBookingDto): Booking {
//     const availability =
//       this.availabilityService.checkAvailability(dto);

//     if (!availability.available) {
//       throw new ConflictException(availability.message);
//     }

//     const nextId =
//       bookings.length > 0
//         ? Math.max(...bookings.map((booking) => booking.id)) + 1
//         : 1;

//     const newBooking: Booking = {
//       id: nextId,
//       vehicleId: dto.vehicleId,
//     //   renterId: dto.renterId,
//     renterId: userId,
//       pickupDate: dto.pickupDate,
//       returnDate: dto.returnDate,
//       status: BookingStatus.PENDING,
//     };

//     bookings.push(newBooking);

//     return newBooking;
//   }

//   cancel(id: number): Booking {
//     const booking = this.findOne(id);

//     if (
//       booking.status === BookingStatus.CANCELLED ||
//       booking.status === BookingStatus.COMPLETED ||
//       booking.status === BookingStatus.REJECTED
//     ) {
//       throw new ConflictException(
//         'This booking cannot be cancelled',
//       );
//     }

//     booking.status = BookingStatus.CANCELLED;

//     return booking;
//   }




// /////////

//   approve(id: number): Booking {
//   const booking = this.findOne(id);

//   if (booking.status !== BookingStatus.PENDING) {
//     throw new ConflictException(
//       'Only pending bookings can be approved',
//     );
//   }

//   booking.status = BookingStatus.APPROVED;

//   return booking;
// }

// reject(id: number): Booking {
//   const booking = this.findOne(id);

//   if (booking.status !== BookingStatus.PENDING) {
//     throw new ConflictException(
//       'Only pending bookings can be rejected',
//     );
//   }

//   booking.status = BookingStatus.REJECTED;

//   return booking;
// }
// }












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

  // Get bookings according to the user's role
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
        const vehicle = this.vehiclesService.findOne(booking.vehicleId);
        return vehicle.ownerId === user.userId;
      });
    }

    throw new ForbiddenException('Access denied');
  }

  // Get one booking with ownership verification
  findOneForUser(id: number, user: AuthenticatedUser): Booking {
    const booking = bookings.find((item) => item.id === id);

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (user.role === UserRole.ADMIN) {
      return booking;
    }

    if (user.role === UserRole.RENTER) {
      if (booking.renterId !== user.userId) {
        throw new ForbiddenException('You cannot access this booking');
      }

      return booking;
    }

    if (user.role === UserRole.OWNER) {
      const vehicle = this.vehiclesService.findOne(booking.vehicleId);

      if (vehicle.ownerId !== user.userId) {
        throw new ForbiddenException('You cannot access this booking');
      }

      return booking;
    }

    throw new ForbiddenException('Access denied');
  }

  // Create a booking using the authenticated renter's ID
  create(dto: CreateBookingDto, userId: number): Booking {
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
      renterId: userId,
      pickupDate: dto.pickupDate,
      returnDate: dto.returnDate,
      status: BookingStatus.PENDING,
    };

    bookings.push(newBooking);

    return newBooking;
  }

  // Cancel a booking
  cancel(id: number, user: AuthenticatedUser): Booking {
    const booking = this.findOneForUser(id, user);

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

  // Approve a booking
  approve(id: number, user: AuthenticatedUser): Booking {
    const booking = this.findOneForUser(id, user);

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException(
        'Only pending bookings can be approved',
      );
    }

    booking.status = BookingStatus.APPROVED;

    return booking;
  }

  // Reject a booking
  reject(id: number, user: AuthenticatedUser): Booking {
    const booking = this.findOneForUser(id, user);

    if (booking.status !== BookingStatus.PENDING) {
      throw new ConflictException(
        'Only pending bookings can be rejected',
      );
    }

    booking.status = BookingStatus.REJECTED;

    return booking;
  }
}
