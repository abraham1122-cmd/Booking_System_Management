import { Test, TestingModule } from '@nestjs/testing';
import { AvailiabilityController } from './availiability.controller.js';

describe('AvailiabilityController', () => {
  let controller: AvailiabilityController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AvailiabilityController],
    }).compile();

    controller = module.get<AvailiabilityController>(AvailiabilityController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
