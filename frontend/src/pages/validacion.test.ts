import { validarRegistro } from './validacion';

describe('validarRegistro', () => {
  it('acepta datos correctos', () => {
    expect(validarRegistro({ username: 'ana.perez', password: 'clave-segura-1' })).toBeNull();
  });
  it.each(['abc', 'con espacio', 'a'.repeat(31), 'ñandú1'])('rechaza el usuario "%s"', (username) => {
    expect(validarRegistro({ username, password: 'clave-segura-1' })).toMatch(/usuario/i);
  });
  it('rechaza contraseñas cortas y largas', () => {
    expect(validarRegistro({ username: 'ana.perez', password: 'corta' })).toMatch(/10/);
    expect(validarRegistro({ username: 'ana.perez', password: 'x'.repeat(73) })).toMatch(/72/);
  });
});
