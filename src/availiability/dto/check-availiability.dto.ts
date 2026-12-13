


import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

import {
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';

export class CheckAvailabilityDto {

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  vehicleId: number;

  @ApiProperty()
  @IsDateString()
  pickupDate: string;

  @ApiProperty()
  @IsDateString()
  returnDate: string;
}
