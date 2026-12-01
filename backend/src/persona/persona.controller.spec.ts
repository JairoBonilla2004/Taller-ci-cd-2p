import { Test, TestingModule } from '@nestjs/testing';
import { PersonaController } from './persona.controller';
import { PersonaService } from './persona.service';

describe('PersonaController', () => {
  let controller: PersonaController;

  beforeEach(async () => {
    // PersonaService simulado: el controlador no debe depender del repositorio real
    const personaServiceMock = {
      create: () => undefined,
      findAll: () => undefined,
      findOne: () => undefined,
      update: () => undefined,
      remove: () => undefined,
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PersonaController],
      providers: [{ provide: PersonaService, useValue: personaServiceMock }],
    }).compile();

    controller = module.get<PersonaController>(PersonaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
