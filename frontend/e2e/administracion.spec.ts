import { expect, test } from '@playwright/test';
import { conSesion, nuevaCuenta, promoverAdmin, registrarPorApi, tokenPorApi, verificarPorApi } from './helpers';

test.describe.configure({ mode: 'serial' });

const admin = nuevaCuenta('admin');
const sufijo = Date.now().toString(36);
let token = '';

test.beforeAll(async ({ baseURL }) => {
  await registrarPorApi(baseURL!, admin);
  await verificarPorApi(baseURL!, admin);
  await promoverAdmin(admin.username);
  token = await tokenPorApi(baseURL!, admin);
});

test.beforeEach(async ({ page }) => {
  await conSesion(page, token);
});

test('el administrador ve su menú y la lista de usuarios', async ({ page }) => {
  await expect(page.getByRole('main')).toContainText('ADMINISTRADOR');
  await page.getByRole('link', { name: 'Usuarios' }).click();
  await expect(page.getByRole('cell', { name: admin.username })).toBeVisible();
});

test('CRUD de personas', async ({ page }) => {
  const p = { nombres: 'Laura', apellidos: `Gómez ${sufijo}`, identificacion: `P${sufijo}`.slice(0, 20), correo: `laura.${sufijo}@e2e.test` };
  await page.getByRole('link', { name: 'Personas' }).click();

  await page.getByLabel('Nombres').fill(p.nombres);
  await page.getByLabel('Apellidos').fill(p.apellidos);
  await page.getByLabel('Identificación').fill(p.identificacion);
  await page.getByLabel('Correo').fill(p.correo);
  await page.getByLabel('Teléfono').fill('0991234567');
  await page.getByRole('button', { name: 'Crear persona' }).click();
  await expect(page.getByText('Persona creada', { exact: true })).toBeVisible();
  const fila = page.getByRole('row', { name: new RegExp(p.identificacion) });
  await expect(fila).toContainText(`${p.nombres} ${p.apellidos}`);

  await page.getByRole('button', { name: `Editar ${p.identificacion}` }).click();
  await page.getByLabel('Nombres').fill('Lauren');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Persona actualizada', { exact: true })).toBeVisible();
  await expect(fila).toContainText('Lauren');

  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: `Eliminar ${p.identificacion}` }).click();
  await expect(page.getByText('Persona eliminada', { exact: true })).toBeVisible();
  await expect(page.getByRole('row', { name: new RegExp(p.identificacion) })).toHaveCount(0);
});

test('CRUD de roles', async ({ page }) => {
  const nombre = `ROL_${sufijo}`.toUpperCase();
  await page.getByRole('link', { name: 'Roles' }).click();
  await expect(page.getByRole('cell', { name: 'ADMINISTRADOR', exact: true })).toBeVisible();

  await page.getByLabel('Nombre').fill(nombre);
  await page.getByLabel('Descripción').fill('Rol creado por la prueba e2e');
  await page.getByRole('button', { name: 'Crear rol' }).click();
  await expect(page.getByText('Rol creado', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: nombre, exact: true })).toBeVisible();

  await page.getByRole('button', { name: `Editar ${nombre}` }).click();
  await page.getByLabel('Descripción').fill('Descripción editada');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Rol actualizado', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Descripción editada' })).toBeVisible();

  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: `Eliminar ${nombre}` }).click();
  await expect(page.getByText('Rol eliminado', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: nombre, exact: true })).toHaveCount(0);
});

test('el backend rechaza una identificación duplicada y la interfaz lo informa', async ({ page }) => {
  const id = `D${sufijo}`.slice(0, 20);
  await page.getByRole('link', { name: 'Personas' }).click();
  for (let i = 0; i < 2; i++) {
    await page.getByLabel('Nombres').fill('Dup');
    await page.getByLabel('Apellidos').fill('Licada');
    await page.getByLabel('Identificación').fill(id);
    await page.getByLabel('Correo').fill(`dup.${sufijo}@e2e.test`);
    await page.getByRole('button', { name: 'Crear persona' }).click();
    if (i === 0) await expect(page.getByText('Persona creada', { exact: true })).toBeVisible();
  }
  await expect(page.getByRole('alert')).toBeVisible();
  // limpieza
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: `Eliminar ${id}` }).click();
  await expect(page.getByText('Persona eliminada', { exact: true })).toBeVisible();
});
