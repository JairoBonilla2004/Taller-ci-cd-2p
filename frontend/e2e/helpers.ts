import { expect, type Page } from '@playwright/test';
import pg from 'pg';

const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:8025';

export interface Cuenta {
  nombres: string;
  apellidos: string;
  identificacion: string;
  correo: string;
  username: string;
  password: string;
}

export function nuevaCuenta(prefijo: string): Cuenta {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return {
    nombres: 'Prueba',
    apellidos: `E2E ${prefijo}`,
    identificacion: `${prefijo[0].toUpperCase()}${id}`.slice(0, 20),
    correo: `${prefijo}.${id}@e2e.test`,
    username: `${prefijo}_${id}`.slice(0, 30),
    password: 'clave-e2e-segura-1',
  };
}

/** Lee de Mailpit el último código OTP enviado a un correo. */
export async function codigoDe(correo: string): Promise<string> {
  for (let i = 0; i < 30; i++) {
    const lista = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${correo}`)}`);
    const { messages } = (await lista.json()) as { messages: Array<{ ID: string }> };
    if (messages.length) {
      const detalle = await fetch(`${MAILPIT}/api/v1/message/${messages[0].ID}`);
      const { Text } = (await detalle.json()) as { Text: string };
      const m = /Código:\s*(\d{6})/.exec(Text);
      if (m) return m[1];
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Mailpit no recibió el código para ${correo}`);
}

/** Equivale a lab04-kit/promover-admin.sh: asigna el rol ADMINISTRADOR. */
export async function promoverAdmin(username: string): Promise<void> {
  const cliente = new pg.Client({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5434),
    user: process.env.DB_USER ?? 'biblioteca',
    password: process.env.POSTGRES_PASSWORD ?? 'biblioteca2026',
    database: process.env.DB_NAME ?? 'biblioteca_db',
  });
  await cliente.connect();
  try {
    const r = await cliente.query(
      `INSERT INTO usuario_rol (id_usuario, id_rol)
       SELECT u.id_usuario, r.id_rol FROM usuario u CROSS JOIN rol r
       WHERE u.username = $1 AND r.nombre = 'ADMINISTRADOR'
       ON CONFLICT (id_usuario, id_rol) DO NOTHING`,
      [username],
    );
    if (r.rowCount === 0) {
      const ya = await cliente.query(
        `SELECT 1 FROM usuario_rol ur JOIN usuario u USING (id_usuario) JOIN rol r USING (id_rol)
         WHERE u.username = $1 AND r.nombre = 'ADMINISTRADOR'`,
        [username],
      );
      if (!ya.rowCount) throw new Error(`No se pudo promover a ${username}`);
    }
  } finally {
    await cliente.end();
  }
}

/** Alta por API (no por la interfaz) para preparar datos de prueba. */
export async function registrarPorApi(baseURL: string, c: Cuenta): Promise<void> {
  const res = await fetch(`${baseURL}/api/auth/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(c),
  });
  expect(res.status, await res.clone().text()).toBe(201);
}

export async function verificarPorApi(baseURL: string, c: Cuenta): Promise<void> {
  const codigo = await codigoDe(c.correo);
  const res = await fetch(`${baseURL}/api/auth/verificar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: c.username, codigo }),
  });
  expect(res.status, await res.clone().text()).toBe(201);
}

export async function iniciarSesion(page: Page, c: Pick<Cuenta, 'username' | 'password'>) {
  await page.goto('/login');
  await page.getByLabel('Usuario').fill(c.username);
  await page.getByLabel('Contraseña').fill(c.password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('heading', { name: 'Mi perfil' })).toBeVisible();
}

/** Un solo login por API; el token se inyecta en cada prueba (el backend limita los logins por minuto). */
export async function tokenPorApi(baseURL: string, c: Pick<Cuenta, 'username' | 'password'>): Promise<string> {
  const res = await fetch(`${baseURL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: c.username, password: c.password }),
  });
  expect(res.status, await res.clone().text()).toBe(201);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function conSesion(page: Page, token: string) {
  await page.addInitScript((t) => sessionStorage.setItem('biblioteca.token', t), token);
  await page.goto('/perfil');
  await expect(page.getByRole('heading', { name: 'Mi perfil' })).toBeVisible();
}
