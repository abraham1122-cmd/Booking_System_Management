

// import {
//   Controller,
//   Get,
//   Post,
//   Patch,
//   Body,
//   Param,
//   ParseIntPipe,
// } from '@nestjs/common';

// import { BookingsService } from './bookings.service.js';
// import { CreateBookingDto } from './dto/create-booking.dto.js';

// @Controller('bookings')
// export class BookingsController {
//   constructor(
//     private readonly bookingsService: BookingsService,
//   ) {}

//   @Get()
//   findAll() {
//     return this.bookingsService.findAll();
//   }

//   @Get(':id')
//   findOne(@Param('id', ParseIntPipe) id: number) {
//     return this.bookingsService.findOne(id);
//   }

//   @Post()
//   create(@Body() dto: CreateBookingDto) {
//     return this.bookingsService.create(dto);
//   }

//   @Patch(':id/cancel')
//   cancel(@Param('id', ParseIntPipe) id: number) {
//     return this.bookingsService.cancel(id);
//   }


//   @Patch(':id/approve')
// approve(@Param('id', ParseIntPipe) id: number) {
//   return this.bookingsService.approve(id);
// }

// @Patch(':id/reject')
// reject(@Param('id', ParseIntPipe) id: number) {
//   return this.bookingsService.reject(id);
// }
// }


import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';

type AuthenticatedRequest = {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
};

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.bookingsService.findAllForUser(req.user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.findOneForUser(id, req.user);
  }

  @Post()
  @Roles(UserRole.RENTER, UserRole.ADMIN)
  create(
    @Body() dto: CreateBookingDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.create(dto, req.user.userId);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.RENTER, UserRole.ADMIN)
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.cancel(id, req.user);
  }

  @Patch(':id/approve')
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.approve(id, req.user);
  }

  @Patch(':id/reject')
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingsService.reject(id, req.user);
  }
}
