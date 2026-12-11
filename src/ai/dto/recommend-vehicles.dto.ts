

import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

export class RecommendVehiclesDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxDailyPrice?: number;

  @IsOptional()
  @IsDateString()
  pickupDate?: string;

  @IsOptional()
  @IsDateString()
  returnDate?: string;
}