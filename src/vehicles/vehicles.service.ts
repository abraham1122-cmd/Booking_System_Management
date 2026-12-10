// import { Injectable } from '@nestjs/common';

// @Injectable()
// export class VehiclesService {}





import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Vehicle } from './entities/vehicle.entity.js';
import { vehicles } from './vehicles.store.js';
import { CreateVehicleDto } from './dto/create-vehicle.dto.js';
import { UpdateVehicleDto } from './dto/update-vehicle.dto.js';

@Injectable()
export class VehiclesService {
  private nextId = 1;

  // Get all vehicles
  findAll(): Vehicle[] {
    return vehicles;
  }

  // Get one vehicle
  findOne(id: number): Vehicle {
    const vehicle = vehicles.find(
      (vehicle) => vehicle.id === id,
    );

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  // Create a vehicle
  create(dto: CreateVehicleDto): Vehicle {
    const vehicle: Vehicle = {
      id: this.nextId++,
      brand: dto.brand,
      model: dto.model,
      year: dto.year,
      pricePerDay: dto.pricePerDay,
      ownerId: dto.ownerId,
      isAvailable: dto.isAvailable ?? true,
    };

    vehicles.push(vehicle);

    return vehicle;
  }

  // Update a vehicle
  update(id: number, dto: UpdateVehicleDto): Vehicle {
    const vehicle = this.findOne(id);

    Object.assign(vehicle, dto);

    return vehicle;
  }

  // Delete a vehicle
  remove(id: number): { message: string } {
    const index = vehicles.findIndex(
      (vehicle) => vehicle.id === id,
    );

    if (index === -1) {
      throw new NotFoundException('Vehicle not found');
    }

    vehicles.splice(index, 1);

    return { message: 'Vehicle deleted successfully' };
  }
}
