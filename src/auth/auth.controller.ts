


import {
    Get,
    UseGuards,
  Controller,
  Post,
  Body,
  Req
} from '@nestjs/common';

import { AuthService } from './auth.service.js';

import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { LogoutDto } from './dto/logout.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';


@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }


  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto.refreshToken);
  }

  // @Post('logout')
  // logout(@Body('userId') userId: number) {
  //   return this.authService.logout(Number(userId));
  // }

  @Post('logout')
  logout(@Body()dto: LogoutDto) {
    return this.authService.logout(dto.refreshToken)
  }



  @ApiBearerAuth()
  @Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(@Req() req: any) {
  return req.user;
}
}