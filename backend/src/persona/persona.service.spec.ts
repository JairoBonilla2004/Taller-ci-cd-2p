import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Persona } from './entities/persona.entity';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { PersonaService } from './persona.service';

describe('PersonaService', () => {
  let service: PersonaService;

  // Repositorio simulado: sustituye al Repository<Persona> de TypeORM
  let repo: {
    create: jest.Mock<(dto: CreatePersonaDto) => Persona>;
    save: jest.Mock<(persona: Persona) => Promise<Persona>>;
    find: jest.Mock<() => Promise<Persona[]>>;
    findOneBy: jest.Mock<
      (where: { id_persona: string }) => Promise<Persona | null>
    >;
    remove: jest.Mock<(persona: Persona) => Promise<Persona>>;
  };

  const ID = '550e8400-e29b-41d4-a716-446655440000';

  const persona: Persona = {
    id_persona: ID,
    nombres: 'Ana',
    apellidos: 'Pérez',
    identificacion: '1712345678',
    correo: 'ana.perez@espe.edu.ec',
    telefono: '0991234567',
    estado: true,
  };

  const dto: CreatePersonaDto = {
    nombres: 'Ana',
    apellidos: 'Pérez',
    identificacion: '1712345678',
    correo: 'ana.perez@espe.edu.ec',
    telefono: '0991234567',
  };

  beforeEach(async () => {
    // Mocks nuevos en cada caso para evitar contaminación entre pruebas
    repo = {
      create: jest.fn<(dto: CreatePersonaDto) => Persona>(),
      save: jest.fn<(persona: Persona) => Promise<Persona>>(),
      find: jest.fn<() => Promise<Persona[]>>(),
      findOneBy:
        jest.fn<(where: { id_persona: string }) => Promise<Persona | null>>(),
      remove: jest.fn<(persona: Persona) => Promise<Persona>>(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        { provide: getRepositoryToken(Persona), useValue: repo },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  // ---------------------------------------------------------------- create
  it('C01: crea y guarda una persona', async () => {
    // ARRANGE
    repo.create.mockReturnValue(persona);
    repo.save.mockResolvedValue(persona);

    // ACT
    const result = await service.create(dto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(persona);
    expect(result).toEqual(persona);
  });

  it('C02: propaga el error si save falla al crear', async () => {
    // ARRANGE
    const error = new Error('violación de unicidad en identificacion');
    repo.create.mockReturnValue(persona);
    repo.save.mockRejectedValue(error);

    // ACT + ASSERT
    await expect(service.create(dto)).rejects.toThrow(error);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledTimes(1);
  });

  // --------------------------------------------------------------- findAll
  it('C03: lista todas las personas', async () => {
    // ARRANGE
    const otra: Persona = {
      ...persona,
      id_persona: '6f1c2d3e-4a5b-4c6d-8e7f-0a1b2c3d4e5f',
      identificacion: '1798765432',
    };
    repo.find.mockResolvedValue([persona, otra]);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual([persona, otra]);
    expect(result).toHaveLength(2);
  });

  it('C04: devuelve una lista vacía si no hay personas', async () => {
    // ARRANGE
    repo.find.mockResolvedValue([]);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual([]);
  });

  // --------------------------------------------------------------- findOne
  it('C05: devuelve la persona cuando el ID existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(persona);

    // ACT
    const result = await service.findOne(ID);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: ID });
    expect(result).toEqual(persona);
  });

  it('C06: rechaza un ID que no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.findOne(ID)).rejects.toThrow(NotFoundException);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: ID });
  });

  // ---------------------------------------------------------------- update
  it('C07: actualiza y guarda una persona existente', async () => {
    // ARRANGE
    const cambios = { telefono: '0987654321', nombres: 'Ana María' };
    const actualizada: Persona = { ...persona, ...cambios };
    repo.findOneBy.mockResolvedValue({ ...persona });
    repo.save.mockResolvedValue(actualizada);

    // ACT
    const result = await service.update(ID, cambios);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: ID });
    expect(repo.save).toHaveBeenCalledWith(actualizada);
    expect(result).toEqual(actualizada);
  });

  it('C08: no actualiza si la persona no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.update(ID, { nombres: 'Nadie' })).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.save).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------- remove
  it('C09: elimina una persona existente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(persona);
    repo.remove.mockResolvedValue(persona);

    // ACT
    const result = await service.remove(ID);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_persona: ID });
    expect(repo.remove).toHaveBeenCalledWith(persona);
    expect(result).toEqual(persona);
  });

  it('C10: no elimina si la persona no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.remove(ID)).rejects.toThrow(NotFoundException);
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
