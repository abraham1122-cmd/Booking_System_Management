

import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { VehiclesService } from '../vehicles/vehicles.service.js';
import { AvailiabilityService } from '../availiability/availiability.service.js';

import { RecommendVehiclesDto } from './dto/recommend-vehicles.dto.js';

@Injectable()
export class AiService {

  constructor(
    private readonly vehiclesService: VehiclesService,
    private readonly availabilityService: AvailiabilityService,
  ) {}

  recommendVehicles(dto: RecommendVehiclesDto) {
    const { maxDailyPrice, pickupDate, returnDate } = dto;

    if ((pickupDate && !returnDate) || (!pickupDate && returnDate)) {
      throw new BadRequestException(
        'Both pickupDate and returnDate must be provided together.',
      );
    }

    const vehicles = this.vehiclesService.findAll();

    const recommendations = vehicles
      .filter((vehicle) => vehicle.isAvailable)
      .filter((vehicle) => {
        if (maxDailyPrice === undefined) return true;

        return vehicle.pricePerDay <= maxDailyPrice;
      })
      .filter((vehicle) => {
        if (!pickupDate || !returnDate) return true;

        try {
          const result = this.availabilityService.checkAvailability({
            vehicleId: vehicle.id,
            pickupDate,
            returnDate,
          });

          return result?.available !== false;
        } catch {
          return false;
        }
      })
      .sort((a, b) => a.pricePerDay - b.pricePerDay)
      .map((vehicle) => ({
        ...vehicle,
        recommendationReason:
          maxDailyPrice !== undefined
            ? 'Matches your budget and availability requirements.'
            : 'Available for rental and ranked by daily price.',
      }));

    return {
      totalRecommendations: recommendations.length,
      filters: {
        maxDailyPrice: maxDailyPrice ?? null,
        pickupDate: pickupDate ?? null,
        returnDate: returnDate ?? null,
      },
      recommendations,
      message:
        recommendations.length > 0
          ? 'Vehicle recommendations generated successfully.'
          : 'No vehicles match your current preferences.',
    };
  }

  // 2. VEHICLE DESCRIPTION GENERATOR
  generateVehicleDescription(vehicleId: number) {
    const vehicle = this.vehiclesService.findOne(vehicleId);

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found.');
    }

    const description =
      `Rent this ${vehicle.year} ${vehicle.brand} ${vehicle.model}. ` +
      `It is listed at ${vehicle.pricePerDay} per day. ` +
      `Contact the vehicle owner to arrange your rental.`;

    return {
      vehicleId: vehicle.id,
      vehicle: `${vehicle.year} ${vehicle.brand} ${vehicle.model}`,
      generatedDescription: description,
    };
  }

  
  askAssistant(question: string) {
    const normalizedQuestion = question.toLowerCase();

    let topic = 'general';
    let answer =
      'Welcome to Shegger Wheels! I can help you understand vehicle rentals, bookings, payments, cancellations, and availability.What would you like to know?';

    if (
      normalizedQuestion.includes('availability') ||
      normalizedQuestion.includes('available') ||
      normalizedQuestion.includes('vehicle')
    ) {
      topic = 'vehicle availability';
      answer =
        'You can check vehicle availability by selecting a vehicle and providing your pickup and return dates. The system checks existing reservations to prevent overlapping bookings.';
    } else if (
      normalizedQuestion.includes('booking') ||
      normalizedQuestion.includes('reserve') ||
      normalizedQuestion.includes('reservation')
    ) {
      topic = 'booking';
      answer =
        'To book a vehicle, select an available vehicle, provide your pickup and return dates, and submit a booking request. Your booking begins with Pending status. The vehicle owner or administrator can approve or reject it.';
    } else if (
      normalizedQuestion.includes('payment') ||
      normalizedQuestion.includes('pay') ||
      normalizedQuestion.includes('telebirr')
    ) {
      topic = 'payment';
      answer =
        'Payment can be made using Cash, TeleBirr, or Bank Transfer. Payment is available after your booking has been approved. The administrator confirms payment after verifying it.';
    } else if (
      normalizedQuestion.includes('cancel') ||
      normalizedQuestion.includes('cancellation')
    ) {
      topic = 'cancellation';
      answer =
        'A renter can cancel a booking that has not been completed or already cancelled or rejected. If a payment has been confirmed, the payment must be refunded before the booking can be cancelled.';
    } else if (
      normalizedQuestion.includes('owner') ||
      normalizedQuestion.includes('list my car') ||
      normalizedQuestion.includes('register my vehicle')
    ) {
      topic = 'vehicle owner';
      answer =
        'Vehicle owners can register vehicles, manage their own listings, and review booking requests for their vehicles.';
    } else if (
      normalizedQuestion.includes('status') ||
      normalizedQuestion.includes('approved') ||
      normalizedQuestion.includes('pending')
    ) {
      topic = 'booking status';
      answer =
        'A booking can have the following statuses: Pending, Under Review, Accepted, Approved, Rejected, Cancelled, and Completed. You can check your booking status through the bookings endpoint.';
    }

    return {
      question,
      topic,
      answer,
      assistant: 'Shegger Wheels Booking Assistant',
    };
  }
}