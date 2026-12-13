

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

export class RecommendVehiclesDto {
  @ApiProperty()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxDailyPrice?: number;

   @ApiProperty()
  @IsOptional()
  @IsDateString()
  pickupDate?: string;

   @ApiProperty()
  @IsOptional()
  @IsDateString()
  returnDate?: string;
}