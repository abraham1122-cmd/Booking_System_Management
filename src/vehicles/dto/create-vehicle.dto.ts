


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
import { Type, Transform } from 'class-transformer';

export class CreateVehicleDto {
  @ApiProperty()
  @IsString()
  brand: string;

  @ApiProperty()
  @IsString()
  model: string;

  @ApiProperty()
  @Type(()=> Number)
  @IsInt()
  @Min(1500)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @ApiProperty()
  @Type(()=> Number)
  @IsNumber()
  @IsPositive()
  pricePerDay: number;


@ApiProperty()
@Transform(({value})=> value === true || value === 'true')
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
