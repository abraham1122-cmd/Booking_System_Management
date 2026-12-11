

import {
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  vehicleId: number;

//   @IsInt()
//   @Min(1)
//   renterId: number;

  @IsDateString()
  pickupDate: string;

  @IsDateString()
  returnDate: string;
}