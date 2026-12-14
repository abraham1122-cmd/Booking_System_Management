

// import {
//   Injectable,
//   NotFoundException,
// } from '@nestjs/common';

// import { Vehicle } from './entities/vehicle.entity.js';
// import { vehicles } from './vehicles.store.js';
// import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
// import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

// @Injectable()
// export class VehiclesService {
//   private nextId = 1;

//   // Get all vehicles
//   findAll(): Vehicle[] {
//     return vehicles;
//   }

//   // Get one vehicle
//   findOne(id: number): Vehicle {
//     const vehicle = vehicles.find(
//       (vehicle) => vehicle.id === id,
//     );

//     if (!vehicle) {
//       throw new NotFoundException('Vehicle not found');
//     }

//     return vehicle;
//   }

//   // Create a vehicle
//   create(dto: CreateVehicleDto): Vehicle {
//     const vehicle: Vehicle = {
//       id: this.nextId++,
//       brand: dto.brand,
//       model: dto.model,
//       year: dto.year,
//       pricePerDay: dto.pricePerDay,
//       ownerId: dto.ownerId,
//       isAvailable: dto.isAvailable ?? true,
//     };

//     vehicles.push(vehicle);

//     return vehicle;
//   }

//   // Update a vehicle
//   update(id: number, dto: UpdateVehicleDto): Vehicle {
//     const vehicle = this.findOne(id);

//     Object.assign(vehicle, dto);

//     return vehicle;
//   }

//   // Delete a vehicle
//   remove(id: number): { message: string } {
//     const index = vehicles.findIndex(
//       (vehicle) => vehicle.id === id,
//     );

//     if (index === -1) {
//       throw new NotFoundException('Vehicle not found');
//     }

//     vehicles.splice(index, 1);

//     return { message: 'Vehicle deleted successfully' };
//   }
// }



import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { vehicles } from './vehicles.store.js';
import { Vehicle } from './entities/vehicle.entity.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';
import { UserRole } from '../users/entities/user.entity.js';

type AuthenticatedUser = {
  userId: number;
  email: string;
  role: UserRole;
};

@Injectable()
export class VehiclesService {
  private nextId = 1;

  findAll(): Vehicle[] {
    return vehicles;
  }

  findOne(id: number): Vehicle {
    const vehicle = vehicles.find((item) => item.id === id);

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  create(
    dto: CreateVehicleDto,
    user: AuthenticatedUser,
    files: Express.Multer.File[],
  ): Vehicle {
    const newVehicle: Vehicle = {
      id: this.nextId++,
      brand: dto.brand,
      model: dto.model,
      year: dto.year,
      pricePerDay: dto.pricePerDay,
      ownerId: user.userId,
      isAvailable: dto.isAvailable ?? true,
      image: files.map(
        (file) => `uploads/${file.filename}`
    
    )
    };

    vehicles.push(newVehicle);

    return newVehicle;
  }

  update(
    id: number,
    dto: UpdateVehicleDto,
    user: AuthenticatedUser,
  ): Vehicle {
    const vehicle = this.findOne(id);

    this.checkOwnership(vehicle, user);

    Object.assign(vehicle, dto);

    return vehicle;
  }

  remove(id: number, user: AuthenticatedUser): Vehicle {
    const vehicle = this.findOne(id);

    this.checkOwnership(vehicle, user);

    const index = vehicles.findIndex((item) => item.id === id);

   return vehicle;

  }

  private checkOwnership(
    vehicle: Vehicle,
    user: AuthenticatedUser,
  ): void {
    if (
      user.role !== UserRole.ADMIN &&
      vehicle.ownerId !== user.userId
    ) {
      throw new ForbiddenException(
        'You can only manage your own vehicles',
      );
    }
  }
}
