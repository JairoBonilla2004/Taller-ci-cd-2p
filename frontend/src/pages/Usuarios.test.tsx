import { screen } from '@testing-library/react';
import { PERFIL_ADMIN, renderApp, simularApi } from '../test/utils';

describe('Usuarios (administrador)', () => {
  beforeEach(() => sessionStorage.setItem('biblioteca.token', 'tk'));

  it('muestra los usuarios y su verificación', async () => {
    simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /auth/admin/usuarios': {
        body: [
          { id_usuario: '1', username: 'ana', correo_verificado: true, nombres: 'Ana', apellidos: 'P' },
          { id_usuario: '2', username: 'luis', correo_verificado: false, nombres: 'Luis', apellidos: 'M' },
        ],
      },
    });
    renderApp('/admin/usuarios');
    expect(await screen.findByText('ana')).toBeInTheDocument();
    expect(screen.getByText('Sí')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
  });

  it('muestra el error del backend', async () => {
    simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /auth/admin/usuarios': { status: 500, body: { message: 'Falla' } },
    });
    renderApp('/admin/usuarios');
    expect(await screen.findByRole('alert')).toHaveTextContent('Falla');
  });
});
