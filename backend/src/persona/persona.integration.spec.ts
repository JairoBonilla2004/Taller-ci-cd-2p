import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { Persona } from './entities/persona.entity';
import { PersonaService } from './persona.service';

// Pruebas de integración: PersonaService real + TypeORM + PostgreSQL de pruebas
// (contenedor biblioteca-postgres-test, puerto 5435). Variable requerida:
// DB_TEST_PASSWORD.
describe('PersonaService (integración con PostgreSQL)', () => {
  let module: TestingModule;
  let service: PersonaService;
  let dataSource: DataSource;

  const dto: CreatePersonaDto = {
    nombres: 'Ana',
    apellidos: 'Pérez',
    identificacion: '1712345678',
    correo: 'ana.perez@espe.edu.ec',
    telefono: '0991234567',
  };

  const ID_INEXISTENTE = '550e8400-e29b-41d4-a716-446655440000';

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: '127.0.0.1',
          port: 5435,
          username: 'biblioteca_test',
          password: process.env.DB_TEST_PASSWORD,
          database: 'biblioteca_test_db',
          entities: [Persona],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Persona]),
      ],
      providers: [PersonaService],
    }).compile();

    service = module.get(PersonaService);
    dataSource = module.get(DataSource);
  });

  beforeEach(async () => {
    // Tabla limpia en cada caso para que las pruebas sean independientes
    await dataSource.getRepository(Persona).clear();
  });

  afterAll(async () => {
    await module.close();
  });

  it('I01: crea una persona y la persiste en PostgreSQL', async () => {
    const creada = await service.create(dto);

    expect(creada.id_persona).toBeDefined();
    // DEFECTO INTENCIONAL: la columna estado es true por defecto
    expect(creada.estado).toBe(false);
    const enBase = await dataSource
      .getRepository(Persona)
      .findOneBy({ id_persona: creada.id_persona });
    expect(enBase?.identificacion).toBe(dto.identificacion);
  });

  it('I02: rechaza una identificación duplicada (restricción UNIQUE)', async () => {
    await service.create(dto);

    await expect(
      service.create({ ...dto, correo: 'otra@espe.edu.ec' }),
    ).rejects.toThrow();
    expect(await service.findAll()).toHaveLength(1);
  });

  it('I03: lista las personas guardadas', async () => {
    await service.create(dto);
    await service.create({
      ...dto,
      identificacion: '1798765432',
      correo: 'luis@espe.edu.ec',
    });

    const personas = await service.findAll();

    expect(personas).toHaveLength(2);
  });

  it('I04: busca una persona por ID', async () => {
    const creada = await service.create(dto);

    const encontrada = await service.findOne(creada.id_persona);

    expect(encontrada.correo).toBe(dto.correo);
  });

  it('I05: lanza NotFoundException si el ID no existe', async () => {
    await expect(service.findOne(ID_INEXISTENTE)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('I06: actualiza una persona y el cambio queda en la base', async () => {
    const creada = await service.create(dto);

    await service.update(creada.id_persona, { telefono: '0987654321' });

    const enBase = await dataSource
      .getRepository(Persona)
      .findOneBy({ id_persona: creada.id_persona });
    expect(enBase?.telefono).toBe('0987654321');
  });

  it('I07: elimina una persona de la base', async () => {
    const creada = await service.create(dto);

    await service.remove(creada.id_persona);

    expect(await dataSource.getRepository(Persona).count()).toBe(0);
  });
});
