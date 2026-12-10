


import { Type } from 'class-transformer';

import {
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';

export class CheckAvailabilityDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  vehicleId: number;

  @IsDateString()
  pickupDate: string;

  @IsDateString()
  returnDate: string;
}
