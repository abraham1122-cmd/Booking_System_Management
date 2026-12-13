

import {
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  vehicleId: number;

//   @IsInt()
//   @Min(1)
//   renterId: number;

@ApiProperty()
  @IsDateString()
  pickupDate: string;

  @ApiProperty()
  @IsDateString()
  returnDate: string;
}