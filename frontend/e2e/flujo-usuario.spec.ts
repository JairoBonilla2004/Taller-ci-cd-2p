import { expect, test } from '@playwright/test';
import { codigoDe, iniciarSesion, nuevaCuenta } from './helpers';

// Flujo completo contra el backend real: registro -> OTP (Mailpit) -> login -> rutas protegidas.
test.describe.configure({ mode: 'serial' });

const lector = nuevaCuenta('lector');

test('registro, verificación con código OTP, login y perfil', async ({ page }) => {
  await page.goto('/registro');
  await page.getByLabel('Nombres').fill(lector.nombres);
  await page.getByLabel('Apellidos').fill(lector.apellidos);
  await page.getByLabel('Identificación').fill(lector.identificacion);
  await page.getByLabel('Correo').fill(lector.correo);
  await page.getByLabel('Usuario').fill(lector.username);
  await page.getByLabel(/Contraseña/).fill(lector.password);
  await page.getByRole('button', { name: 'Registrarme' }).click();

  await expect(page.getByRole('heading', { name: 'Verificar correo' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Cuenta creada');

  // Antes de verificar no se puede ingresar.
  await page.goto('/login');
  await page.getByLabel('Usuario').fill(lector.username);
  await page.getByLabel('Contraseña').fill(lector.password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Correo no verificado');

  // Código incorrecto, luego el real obtenido de Mailpit.
  await page.getByRole('link', { name: 'Verificar mi correo' }).click();
  await page.getByLabel('Código').fill('000000');
  await page.getByRole('button', { name: 'Verificar', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Código inválido');

  await page.getByLabel('Código').fill(await codigoDe(lector.correo));
  await page.getByRole('button', { name: 'Verificar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();

  await iniciarSesion(page, lector);
  await expect(page.getByText('LECTOR', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Personas' })).toHaveCount(0);
});

test('credenciales incorrectas muestran un error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Usuario').fill(lector.username);
  await page.getByLabel('Contraseña').fill('incorrecta-123');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Credenciales inválidas');
});

test('un lector no accede a las secciones de administrador', async ({ page }) => {
  await iniciarSesion(page, lector);
  await page.goto('/admin/personas'); // recarga completa: la sesión se restaura desde el token
  await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible();
});

test('sin sesión, las rutas protegidas llevan al login', async ({ page }) => {
  await page.goto('/perfil');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
});

test('cerrar sesión elimina el acceso', async ({ page }) => {
  await iniciarSesion(page, lector);
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await page.goto('/perfil');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
});
