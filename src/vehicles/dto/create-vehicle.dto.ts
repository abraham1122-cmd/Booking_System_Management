


import {
  IsString,
  IsNumber,
  IsInt,
  IsPositive,
  IsBoolean,
  Min,
  Max,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVehicleDto {
  @ApiProperty()
  @IsString()
  brand: string;

  @ApiProperty()
  @IsString()
  model: string;

  @ApiProperty()
  @IsInt()
  @Min(1500)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  pricePerDay: number;


@ApiProperty()
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
