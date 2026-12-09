import { Test, TestingModule } from '@nestjs/testing';
import { AvailiabilityService } from './availiability.service.js';

describe('AvailiabilityService', () => {
  let service: AvailiabilityService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AvailiabilityService],
    }).compile();

    service = module.get<AvailiabilityService>(AvailiabilityService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
