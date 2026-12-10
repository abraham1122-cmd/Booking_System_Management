 
import {
  Booking,
  BookingStatus,
} from './entities/booking.entity.js';

export const bookings: Booking[] = [
  {
    id: 1,
    vehicleId: 1,
    renterId: 2,
    pickupDate: '2026-12-15',
    returnDate: '2026-12-20',
    status: BookingStatus.APPROVED,
  },
];
