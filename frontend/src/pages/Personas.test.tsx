import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PERFIL_ADMIN, renderApp, simularApi } from '../test/utils';

const ANA = { id_persona: 'p1', nombres: 'Ana', apellidos: 'Pérez', identificacion: '111', correo: 'ana@x.test', telefono: null, estado: true };

describe('Personas (administrador)', () => {
  beforeEach(() => sessionStorage.setItem('biblioteca.token', 'tk'));

  it('lista las personas', async () => {
    simularApi({ 'GET /auth/perfil': { body: PERFIL_ADMIN }, 'GET /persona': { body: [ANA] } });
    renderApp('/admin/personas');
    const fila = (await screen.findByText('111')).closest('tr')!;
    expect(within(fila).getByText('Ana Pérez')).toBeInTheDocument();
    expect(within(fila).getByText('—')).toBeInTheDocument();
  });

  it('crea una persona y recarga la lista', async () => {
    let lista = [ANA];
    const f = simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /persona': () => ({ body: lista }),
      'POST /persona': (_u, init) => {
        const nueva = { ...JSON.parse(init!.body as string), id_persona: 'p2', telefono: null, estado: true };
        lista = [...lista, nueva];
        return { status: 201, body: nueva };
      },
    });
    renderApp('/admin/personas');
    await screen.findByText('111');
    const u = userEvent.setup();
    await u.type(screen.getByLabelText('Nombres'), 'Luis');
    await u.type(screen.getByLabelText('Apellidos'), 'Mora');
    await u.type(screen.getByLabelText('Identificación'), '222');
    await u.type(screen.getByLabelText('Correo'), 'luis@x.test');
    await u.click(screen.getByRole('button', { name: 'Crear persona' }));
    expect(await screen.findByText('222')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Persona creada');
    const post = f.mock.calls.find(([, i]) => i?.method === 'POST')!;
    expect((post[1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer tk' });
    expect(screen.getByLabelText('Nombres')).toHaveValue('');
  });

  it('edita una persona con PATCH', async () => {
    const f = simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /persona': { body: [ANA] },
      'PATCH /persona/p1': { body: { ...ANA, nombres: 'Anita' } },
    });
    renderApp('/admin/personas');
    const u = userEvent.setup();
    await u.click(await screen.findByRole('button', { name: 'Editar 111' }));
    const nombres = screen.getByLabelText('Nombres');
    expect(nombres).toHaveValue('Ana');
    await u.clear(nombres);
    await u.type(nombres, 'Anita');
    await u.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Persona actualizada')).toBeInTheDocument();
    const patch = f.mock.calls.find(([, i]) => i?.method === 'PATCH')!;
    expect(JSON.parse((patch[1] as RequestInit).body as string)).toMatchObject({ nombres: 'Anita' });
  });

  it('muestra el error del backend al crear duplicados', async () => {
    simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /persona': { body: [] },
      'POST /persona': { status: 500, body: { message: 'Internal server error' } },
    });
    renderApp('/admin/personas');
    await screen.findByText('Cargando…').catch(() => undefined);
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText('Nombres'), 'A');
    await u.type(screen.getByLabelText('Apellidos'), 'B');
    await u.type(screen.getByLabelText('Identificación'), '1');
    await u.type(screen.getByLabelText('Correo'), 'a@b.test');
    await u.click(screen.getByRole('button', { name: 'Crear persona' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
  });

  it('elimina tras confirmar y no hace nada si se cancela', async () => {
    let lista = [ANA];
    const f = simularApi({
      'GET /auth/perfil': { body: PERFIL_ADMIN },
      'GET /persona': () => ({ body: lista }),
      'DELETE /persona/p1': () => {
        lista = [];
        return { body: ANA };
      },
    });
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    renderApp('/admin/personas');
    const u = userEvent.setup();
    await u.click(await screen.findByRole('button', { name: 'Eliminar 111' }));
    expect(f.mock.calls.some(([, i]) => i?.method === 'DELETE')).toBe(false);
    await u.click(screen.getByRole('button', { name: 'Eliminar 111' }));
    expect(confirmar).toHaveBeenCalledTimes(2);
    expect(await screen.findByText('Persona eliminada')).toBeInTheDocument();
    expect(screen.queryByText('111')).not.toBeInTheDocument();
  });
});
