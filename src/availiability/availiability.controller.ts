// import { Controller } from '@nestjs/common';

// @Controller('availiability')
// export class AvailiabilityController {}



import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';

import { AvailiabilityService } from './availiability.service.js';
import { CheckAvailabilityDto } from './dto/check-availiability.dto.js';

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
