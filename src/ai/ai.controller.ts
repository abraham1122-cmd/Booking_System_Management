



import {
  Body,
  Controller,
  Post,
  UseGuards,

} from '@nestjs/common';

import { AiService } from './ai.service.js';

import { RecommendVehiclesDto } from './dto/recommend-vehicles.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';


@ApiTags()
@ApiBearerAuth()
@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('recommendations')
  recommendVehicles(@Body() dto: RecommendVehiclesDto) {
    return this.aiService.recommendVehicles(dto);
  }

  
 
}