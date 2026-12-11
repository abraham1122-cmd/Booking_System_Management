// import { Module } from '@nestjs/common';

// @Module({})
// export class PaymentsModule {}



import { Module } from '@nestjs/common';

import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

import { AuthModule } from '../auth/auth.module.js';
import { VehiclesModule } from '../vehicles/vehicles.module.js';

@Module({
  imports: [
    AuthModule,
    VehiclesModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
