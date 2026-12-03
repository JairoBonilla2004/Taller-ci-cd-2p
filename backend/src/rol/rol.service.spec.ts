import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Rol } from './entities/rol.entity';
import { CreateRolDto } from './dto/create-rol.dto';
import { RolService } from './rol.service';

describe('RolService', () => {
  let service: RolService;

  // Repositorio simulado: sustituye al Repository<Rol> de TypeORM
  let repo: {
    create: jest.Mock<(dto: CreateRolDto) => Rol>;
    save: jest.Mock<(rol: Rol) => Promise<Rol>>;
    find: jest.Mock<() => Promise<Rol[]>>;
    findOneBy: jest.Mock<(where: { id_rol: string }) => Promise<Rol | null>>;
    remove: jest.Mock<(rol: Rol) => Promise<Rol>>;
  };

  const ID = '550e8400-e29b-41d4-a716-446655440000';

  const rol: Rol = {
    id_rol: ID,
    nombre: 'ADMIN',
    descripcion: 'Administrador del sistema',
    estado: true,
  };

  const dto: CreateRolDto = {
    nombre: 'ADMIN',
    descripcion: 'Administrador del sistema',
  };

  beforeEach(async () => {
    // Mocks nuevos en cada caso para evitar contaminación entre pruebas
    repo = {
      create: jest.fn<(dto: CreateRolDto) => Rol>(),
      save: jest.fn<(rol: Rol) => Promise<Rol>>(),
      find: jest.fn<() => Promise<Rol[]>>(),
      findOneBy: jest.fn<(where: { id_rol: string }) => Promise<Rol | null>>(),
      remove: jest.fn<(rol: Rol) => Promise<Rol>>(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        { provide: getRepositoryToken(Rol), useValue: repo },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  // ---------------------------------------------------------------- create
  it('C01: crea y guarda un rol', async () => {
    // ARRANGE
    repo.create.mockReturnValue(rol);
    repo.save.mockResolvedValue(rol);

    // ACT
    const result = await service.create(dto);

    // ASSERT
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(rol);
    expect(result).toEqual(rol);
  });

  it('C02: propaga el error si save falla al crear', async () => {
    // ARRANGE
    const error = new Error('violación de unicidad en nombre');
    repo.create.mockReturnValue(rol);
    repo.save.mockRejectedValue(error);

    // ACT + ASSERT
    await expect(service.create(dto)).rejects.toThrow(error);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledTimes(1);
  });

  // --------------------------------------------------------------- findAll
  it('C03: lista todos los roles', async () => {
    // ARRANGE
    const otro: Rol = {
      ...rol,
      id_rol: '6f1c2d3e-4a5b-4c6d-8e7f-0a1b2c3d4e5f',
      nombre: 'USUARIO',
    };
    repo.find.mockResolvedValue([rol, otro]);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual([rol, otro]);
    expect(result).toHaveLength(2);
  });

  it('C04: devuelve una lista vacía si no hay roles', async () => {
    // ARRANGE
    repo.find.mockResolvedValue([]);

    // ACT
    const result = await service.findAll();

    // ASSERT
    expect(repo.find).toHaveBeenCalledTimes(1);
    expect(result).toEqual([]);
  });

  // --------------------------------------------------------------- findOne
  it('C05: devuelve el rol cuando el ID existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(rol);

    // ACT
    const result = await service.findOne(ID);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: ID });
    expect(result).toEqual(rol);
  });

  it('C06: rechaza un ID que no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.findOne(ID)).rejects.toThrow(NotFoundException);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: ID });
  });

  // ---------------------------------------------------------------- update
  it('C07: actualiza y guarda un rol existente', async () => {
    // ARRANGE
    const cambios = { nombre: 'SUPERADMIN', descripcion: 'Acceso total' };
    const actualizado: Rol = { ...rol, ...cambios };
    repo.findOneBy.mockResolvedValue({ ...rol });
    repo.save.mockResolvedValue(actualizado);

    // ACT
    const result = await service.update(ID, cambios);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: ID });
    expect(repo.save).toHaveBeenCalledWith(actualizado);
    expect(result).toEqual(actualizado);
  });

  it('C08: no actualiza si el rol no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.update(ID, { nombre: 'NADIE' })).rejects.toThrow(
      NotFoundException,
    );
    expect(repo.save).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------- remove
  it('C09: elimina un rol existente', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(rol);
    repo.remove.mockResolvedValue(rol);

    // ACT
    const result = await service.remove(ID);

    // ASSERT
    expect(repo.findOneBy).toHaveBeenCalledWith({ id_rol: ID });
    expect(repo.remove).toHaveBeenCalledWith(rol);
    expect(result).toEqual(rol);
  });

  it('C10: no elimina si el rol no existe', async () => {
    // ARRANGE
    repo.findOneBy.mockResolvedValue(null);

    // ACT + ASSERT
    await expect(service.remove(ID)).rejects.toThrow(NotFoundException);
    expect(repo.remove).not.toHaveBeenCalled();
  });
});
