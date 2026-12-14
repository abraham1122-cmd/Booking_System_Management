


import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Patch,
  Delete,
  Req,
  UseGuards,
  BadRequestException,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';

import { VehiclesService } from './vehicles.service.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../users/entities/user.entity.js';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { vehicleUploadOptions } from './vehicles-uploads.config.js';

type AuthenticatedRequest = {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
};


@ApiTags("vehicles")
 @ApiBearerAuth()
@Controller('vehicles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VehiclesController {
  constructor(
    private readonly vehiclesService: VehiclesService,
  ) {}

  @Get()
  findAll() {
    return this.vehiclesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vehiclesService.findOne(id);
  }

 
  @Post()
  @Roles(UserRole.OWNER, UserRole.ADMIN)

  @UseInterceptors(
    FilesInterceptor('images', 5, vehicleUploadOptions))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
      schema:{
       
    type: 'object',

    required: [
      'brand',
      'model',
      'year',
      'pricePerDay',
      'isAvailable',
      'images'
    ],

    properties: {
      brand: { type: 'string' },
      model: { type: 'string' },
      year: { type: 'number' },
      pricePerDay: { type: 'number' },
      isAvailable: { type: 'boolean' },
      images: {
        type: 'array',
        items: {
          type: 'string',
          format: 'binary',
        }
      }
    }
  }}
  )
  create(
    @Body() dto: CreateVehicleDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: AuthenticatedRequest,
  ) {

    if(!files || files.length === 0){

      throw new BadRequestException(
        "please upload at least one vehicle image"
      )
    }


    return this.vehiclesService.create(dto, req.user, files);
  }





  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVehicleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.vehiclesService.update(id, dto, req.user);
  }

  @Delete(':id')
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.vehiclesService.remove(id, req.user);
  }
}
