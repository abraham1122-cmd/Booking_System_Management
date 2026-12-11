

import { Module } from '@nestjs/common';
import { VehiclesService } from './vehicles.service.js';
import { VehiclesController } from './vehicles.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    AuthModule
  ],
  providers: [VehiclesService],
  controllers: [VehiclesController],

  exports: [VehiclesService]
})
export class VehiclesModule {}
