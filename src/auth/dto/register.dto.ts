

import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
  IsIn,
} from 'class-validator';

import { UserRole } from '../../users/entities/user.entity.js';

export class RegisterDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

//   @IsOptional()
//   @IsIn([UserRole.RENTER, UserRole.OWNER])
//   role?: UserRole;
@IsOptional()
@IsEnum(UserRole)
role?: UserRole;
}