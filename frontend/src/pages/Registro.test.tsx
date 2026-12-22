import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, simularApi } from '../test/utils';

async function llenar(over: Partial<Record<string, string>> = {}) {
  const u = userEvent.setup();
  const v = { Nombres: 'Ana', Apellidos: 'Pérez', 'Identificación': '1712345678', Correo: 'ana@correo.test',
    Usuario: 'ana.perez', 'Contraseña (mínimo 10 caracteres)': 'clave-segura-1', ...over };
  for (const [etiqueta, valor] of Object.entries(v)) await u.type(screen.getByLabelText(etiqueta), valor ?? '');
  await u.click(screen.getByRole('button', { name: 'Registrarme' }));
}

describe('Registro y verificación', () => {
  it('registra y pasa a verificar el correo', async () => {
    const f = simularApi({
      'POST /auth/registro': {
        body: { id_usuario: 'x', verificado: false, correo_enviado: true, mensaje: 'Cuenta creada. Revisar Mailpit.' },
      },
    });
    renderApp('/registro');
    await llenar();
    expect(await screen.findByRole('heading', { name: 'Verificar correo' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Cuenta creada');
    expect(screen.getByLabelText('Usuario')).toHaveValue('ana.perez');
    const cuerpo = JSON.parse((f.mock.calls[0][1] as RequestInit).body as string);
    expect(cuerpo).not.toHaveProperty('telefono');
    expect(cuerpo).toMatchObject({ username: 'ana.perez', correo: 'ana@correo.test' });
  });

  it('valida la contraseña antes de llamar al backend', async () => {
    const f = simularApi({});
    renderApp('/registro');
    await llenar({ 'Contraseña (mínimo 10 caracteres)': 'corta' });
    expect(await screen.findByRole('alert')).toHaveTextContent(/al menos 10/);
    expect(f).not.toHaveBeenCalled();
  });

  it('muestra el conflicto de identificación duplicada', async () => {
    simularApi({ 'POST /auth/registro': { status: 409, body: { message: 'Identificación ya registrada' } } });
    renderApp('/registro');
    await llenar();
    expect(await screen.findByRole('alert')).toHaveTextContent('Identificación ya registrada');
  });

  it('verifica el código y vuelve al login', async () => {
    const f = simularApi({ 'POST /auth/verificar': { body: { mensaje: 'Correo verificado' } } });
    renderApp('/verificar?username=ana.perez');
    await userEvent.type(screen.getByLabelText('Código'), '123456');
    await userEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(JSON.parse((f.mock.calls[0][1] as RequestInit).body as string)).toEqual({
      username: 'ana.perez',
      codigo: '123456',
    });
  });

  it('rechaza un código que no tiene 6 dígitos sin llamar al backend', async () => {
    const f = simularApi({});
    renderApp('/verificar?username=ana.perez');
    await userEvent.type(screen.getByLabelText('Código'), '12ab');
    await userEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('6 dígitos');
    expect(f).not.toHaveBeenCalled();
  });

  it('muestra el error de código inválido y permite reenviar', async () => {
    simularApi({
      'POST /auth/verificar': { status: 400, body: { message: 'Código inválido, usado o caducado' } },
      'POST /auth/reenviar': { body: { mensaje: 'Si la cuenta está pendiente, se procesará el reenvío.' } },
    });
    renderApp('/verificar?username=ana.perez');
    await userEvent.type(screen.getByLabelText('Código'), '000000');
    await userEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Código inválido');
    await userEvent.click(screen.getByRole('button', { name: 'Reenviar código' }));
    expect(await screen.findByRole('status')).toHaveTextContent('se procesará el reenvío');
  });
});
