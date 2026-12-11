


import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { PaymentMethod } from '../entities/payment.entity.js';

export class CreatePaymentDto {
  @IsInt()
  @Min(1)
  bookingId!: number;

  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  transactionReference?: string;
}
