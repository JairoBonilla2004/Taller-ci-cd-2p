import { screen } from '@testing-library/react';
import { PERFIL_ADMIN, PERFIL_LECTOR, renderApp, simularApi } from '../test/utils';

describe('rutas protegidas', () => {
  it('redirige al login sin sesión', async () => {
    simularApi({});
    renderApp('/admin/personas');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('muestra acceso denegado a un lector en rutas de administrador', async () => {
    sessionStorage.setItem('biblioteca.token', 'tk');
    simularApi({ 'GET /auth/perfil': { body: PERFIL_LECTOR } });
    renderApp('/admin/roles');
    expect(await screen.findByRole('heading', { name: 'Acceso denegado' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Roles' })).not.toBeInTheDocument();
  });

  it('permite al administrador y muestra el menú de administración', async () => {
    sessionStorage.setItem('biblioteca.token', 'tk');
    simularApi({ 'GET /auth/perfil': { body: PERFIL_ADMIN }, 'GET /rol': { body: [] } });
    renderApp('/admin/roles');
    expect(await screen.findByRole('heading', { name: 'Roles' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Personas' })).toBeInTheDocument();
  });

  it('cierra la sesión si el token ya no es válido', async () => {
    sessionStorage.setItem('biblioteca.token', 'vencido');
    simularApi({ 'GET /auth/perfil': { status: 401, body: { message: 'Unauthorized' } } });
    renderApp('/perfil');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(sessionStorage.getItem('biblioteca.token')).toBeNull();
  });
});
