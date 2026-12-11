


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

export class CreateVehicleDto {
  @IsString()
  brand: string;

  @IsString()
  model: string;

  @IsInt()
  @Min(1500)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @IsNumber()
  @IsPositive()
  pricePerDay: number;

//   @IsInt()
//   @IsPositive()
//   ownerId: number;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
