import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PERFIL_ADMIN, renderApp, simularApi } from '../test/utils';

const ADMIN = { id_rol: 'r1', nombre: 'ADMINISTRADOR', descripcion: 'Todo', estado: true };

describe('Roles (administrador)', () => {
  beforeEach(() => sessionStorage.setItem('biblioteca.token', 'tk'));

  it('lista, crea y edita roles', async () => {
    let lista = [ADMIN];
    const f = simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /rol': () => ({ body: lista }),
      'POST /rol': (_u, init) => {
        const r = { ...JSON.parse(init!.body as string), id_rol: 'r2', descripcion: null, estado: true };
        lista = [...lista, r];
        return { status: 201, body: r };
      },
      'PATCH /rol/r2': (_u, init) => {
        lista = lista.map((r) => (r.id_rol === 'r2' ? { ...r, ...JSON.parse(init!.body as string) } : r));
        return { body: lista[1] };
      },
    });
    renderApp('/admin/roles');
    const u = userEvent.setup();
    expect(await screen.findByText('Todo')).toBeInTheDocument();

    await u.type(screen.getByLabelText('Nombre'), 'BIBLIOTECARIO');
    await u.click(screen.getByRole('button', { name: 'Crear rol' }));
    expect(await screen.findByText('Rol creado')).toBeInTheDocument();
    expect(JSON.parse((f.mock.calls.find(([, i]) => i?.method === 'POST')![1] as RequestInit).body as string)).toEqual({
      nombre: 'BIBLIOTECARIO',
    });

    await u.click(await screen.findByRole('button', { name: 'Editar BIBLIOTECARIO' }));
    await u.type(screen.getByLabelText('Descripción'), 'Gestiona libros');
    await u.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Gestiona libros')).toBeInTheDocument();
    expect(screen.getByText('Rol actualizado')).toBeInTheDocument();
  });

  it('cancela la edición', async () => {
    simularApi({ 'GET /auth/perfil': { body: PERFIL_ADMIN }, 'GET /rol': { body: [ADMIN] } });
    renderApp('/admin/roles');
    const u = userEvent.setup();
    await u.click(await screen.findByRole('button', { name: 'Editar ADMINISTRADOR' }));
    expect(screen.getByLabelText('Nombre')).toHaveValue('ADMINISTRADOR');
    await u.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
  });

  it('elimina un rol y muestra errores del backend', async () => {
    simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /rol': { body: [ADMIN] },
      'DELETE /rol/r1': { status: 500, body: { message: 'Rol en uso' } },
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp('/admin/roles');
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar ADMINISTRADOR' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Rol en uso');
  });

  it('muestra error si la lista no carga (token vencido)', async () => {
    simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /rol': { status: 403, body: { message: 'Forbidden resource' } },
    });
    renderApp('/admin/roles');
    expect(await screen.findByRole('alert')).toHaveTextContent('Forbidden resource');
  });
});
