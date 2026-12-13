

import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
  IsIn,
} from 'class-validator';

import { UserRole } from '../../users/entities/user.entity.js';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password: string;

@ApiProperty()
@IsOptional()
@IsEnum(UserRole)
role?: UserRole;
}