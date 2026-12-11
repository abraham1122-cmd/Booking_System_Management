



import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
  Get,
} from '@nestjs/common';

import { AiService } from './ai.service.js';

import { RecommendVehiclesDto } from './dto/recommend-vehicles.dto.js';
import { AskAssistantDto } from './dto/ask-assistant.dto.js';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('recommendations')
  recommendVehicles(@Body() dto: RecommendVehiclesDto) {
    return this.aiService.recommendVehicles(dto);
  }

  @Get('vehicles/:id/description')
  generateVehicleDescription(
    @Param('id', ParseIntPipe) vehicleId: number,
  ) {
    return this.aiService.generateVehicleDescription(vehicleId);
  }

  @Post('assistant')
  askAssistant(@Body() dto: AskAssistantDto) {
    return this.aiService.askAssistant(dto.question);
  }
}