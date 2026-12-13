// import { Controller } from '@nestjs/common';

// @Controller('payments')
// export class PaymentsController {}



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

import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';

import { UserRole } from '../users/entities/user.entity.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

type AuthenticatedRequest = {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
};


@ApiTags("payments")
@ApiBearerAuth()
@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  // Get payments visible to the authenticated user
  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.paymentsService.findAll(req.user);
  }

  // Get one payment
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.paymentsService.findOne(id, req.user);
  }

  // Renter creates payment
  @Post()
  @Roles(UserRole.RENTER)
  create(
    @Body() dto: CreatePaymentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.paymentsService.create(dto, req.user);
  }

  // Admin confirms payment
  @Patch(':id/confirm')
  @Roles(UserRole.ADMIN)
  confirm(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.paymentsService.confirm(id);
  }

  // Admin marks payment as failed
  @Patch(':id/fail')
  @Roles(UserRole.ADMIN)
  fail(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.paymentsService.fail(id);
  }

  // Admin refunds payment
  @Patch(':id/refund')
  @Roles(UserRole.ADMIN)
  refund(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.paymentsService.refund(id);
  }
}
