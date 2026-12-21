import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PERFIL_LECTOR, renderApp, simularApi } from '../test/utils';

async function completar(usuario: string, clave: string) {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText('Usuario'), usuario);
  await u.type(screen.getByLabelText('Contraseña'), clave);
  await u.click(screen.getByRole('button', { name: 'Ingresar' }));
}

describe('Login', () => {
  it('inicia sesión, guarda el token y abre el perfil', async () => {
    simularApi({
      'POST /auth/login': { body: { access_token: 'jwt-1', token_type: 'Bearer', expires_in: '30m' } },
      'GET /auth/perfil': { body: PERFIL_LECTOR },
    });
    renderApp('/login');
    await completar('lector', 'clave-segura-1');
    expect(await screen.findByRole('heading', { name: 'Mi perfil' })).toBeInTheDocument();
    expect(screen.getByText('LECTOR')).toBeInTheDocument();
    expect(sessionStorage.getItem('biblioteca.token')).toBe('jwt-1');
  });

  it('muestra el error de credenciales inválidas', async () => {
    simularApi({ 'POST /auth/login': { status: 401, body: { message: 'Credenciales inválidas' } } });
    renderApp('/login');
    await completar('lector', 'mala');
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciales inválidas');
    expect(sessionStorage.getItem('biblioteca.token')).toBeNull();
  });

  it('ofrece verificar el correo cuando está pendiente', async () => {
    simularApi({ 'POST /auth/login': { status: 401, body: { message: 'Correo no verificado' } } });
    renderApp('/login');
    await completar('lector', 'clave-segura-1');
    expect(await screen.findByRole('link', { name: 'Verificar mi correo' })).toHaveAttribute(
      'href',
      '/verificar?username=lector',
    );
  });

  it('cierra la sesión con el botón del menú', async () => {
    sessionStorage.setItem('biblioteca.token', 'tk');
    simularApi({ 'GET /auth/perfil': { body: PERFIL_LECTOR } });
    renderApp('/perfil');
    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar sesión' }));
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(sessionStorage.getItem('biblioteca.token')).toBeNull();
  });
});
