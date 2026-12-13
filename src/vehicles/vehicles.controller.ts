// // import { Controller } from '@nestjs/common';

// // @Controller('vehicles')
// // export class VehiclesController {}




// import {
//   Controller,
//   Get,
//   Post,
//   Patch,
//   Delete,
//   Body,
//   Param,
//   ParseIntPipe,
// } from '@nestjs/common';

// import { VehiclesService } from './vehicles.service.js';
// import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
// import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

// @Controller('vehicles')
// export class VehiclesController {
//   constructor(
//     private readonly vehiclesService: VehiclesService,
//   ) {}

//   @Get()
//   findAll() {
//     return this.vehiclesService.findAll();
   
//   }

//   @Get(':id')
//   findOne(@Param('id', ParseIntPipe) id: number) {
//     return this.vehiclesService.findOne(id);
//   }

//   @Post()
//   create(@Body() dto: CreateVehicleDto) {
//     return this.vehiclesService.create(dto);
//   }

//   @Patch(':id')
//   update(
//     @Param('id', ParseIntPipe) id: number,
//     @Body() dto: UpdateVehicleDto,
//   ) {
//     return this.vehiclesService.update(id, dto);
//   }

//   @Delete(':id')
//   remove(@Param('id', ParseIntPipe) id: number) {
//     return this.vehiclesService.remove(id);
//   }
// }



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
} from '@nestjs/common';

import { VehiclesService } from './vehicles.service.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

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
  create(
    @Body() dto: CreateVehicleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.vehiclesService.create(dto, req.user);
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
