



import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';

import { AvailiabilityService } from './availiability.service.js';
import { CheckAvailabilityDto } from './dto/check-availiability.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';


@ApiBearerAuth()
@Controller('availiability')
export class AvailiabilityController {
  constructor(
    private readonly availabilityService: AvailiabilityService,
  ) {}

  @Get()
  checkAvailability(@Query() query: CheckAvailabilityDto) {
    return this.availabilityService.checkAvailability(query);
  }
}
