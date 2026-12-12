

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








  /////////////////////////////////

 


  ////////////////////////////////////






}