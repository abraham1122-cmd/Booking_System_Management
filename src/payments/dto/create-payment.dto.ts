


import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { PaymentMethod } from '../entities/payment.entity.js';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  bookingId!: number;

  @ApiProperty()
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  transactionReference?: string;
}
