import { screen } from '@testing-library/react';
import { PERFIL_LECTOR, renderApp, simularApi } from '../test/utils';

describe('Navegación general', () => {
  it('muestra inicio para visitantes', () => {
    simularApi({});
    renderApp('/');
    expect(screen.getByRole('link', { name: 'Registrarse' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'cree una cuenta' })).toBeInTheDocument();
  });

  it('saluda al usuario autenticado', async () => {
    sessionStorage.setItem('biblioteca.token', 'tk');
    simularApi({ 'GET /auth/perfil': { body: PERFIL_LECTOR } });
    renderApp('/');
    expect(await screen.findByText('lector', { selector: 'strong' })).toBeInTheDocument();
  });

  it('muestra 404 en rutas desconocidas', () => {
    simularApi({});
    renderApp('/nada');
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  });
});
