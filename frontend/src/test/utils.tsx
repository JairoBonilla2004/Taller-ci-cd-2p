import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthProvider } from '../auth/AuthContext';
import { App } from '../App';

type Respuesta = { status?: number; body?: unknown };
type Manejador = Respuesta | ((url: string, init?: RequestInit) => Respuesta);

/** Simula fetch por "METODO /ruta". Devuelve el mock para inspeccionar llamadas. */
export function simularApi(rutas: Record<string, Manejador>) {
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const clave = `${init?.method ?? 'GET'} ${url.replace(/^\/api/, '')}`;
    const m = rutas[clave];
    if (!m) return new Response(JSON.stringify({ message: `sin mock: ${clave}` }), { status: 500 });
    const r = typeof m === 'function' ? m(url, init) : m;
    return new Response(r.body === undefined ? '' : JSON.stringify(r.body), { status: r.status ?? 200 });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

export function renderApp(ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

export const PERFIL_ADMIN = { id_usuario: 'u1', username: 'admin', roles: ['ADMINISTRADOR'] };
export const PERFIL_LECTOR = { id_usuario: 'u2', username: 'lector', roles: ['LECTOR'] };
