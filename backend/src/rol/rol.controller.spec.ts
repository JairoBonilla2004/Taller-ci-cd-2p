import { Test, TestingModule } from '@nestjs/testing';
import { RolController } from './rol.controller';
import { RolService } from './rol.service';

describe('RolController', () => {
  let controller: RolController;

  beforeEach(async () => {
    // RolService simulado: el controlador no depende del repositorio real
    const rolServiceMock = {
      create: () => undefined,
      findAll: () => undefined,
      findOne: () => undefined,
      update: () => undefined,
      remove: () => undefined,
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolController],
      providers: [{ provide: RolService, useValue: rolServiceMock }],
    }).compile();

    controller = module.get<RolController>(RolController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
