const USUARIO = /^[a-zA-Z0-9._-]{4,30}$/;

export interface DatosRegistro {
  username: string;
  password: string;
}

export function validarRegistro(f: DatosRegistro): string | null {
  if (!USUARIO.test(f.username)) return 'El usuario debe tener de 4 a 30 caracteres (letras, números, . _ -)';
  if (f.password.length < 10) return 'La contraseña debe tener al menos 10 caracteres';
  if (f.password.length > 72) return 'La contraseña no puede superar 72 caracteres';
  return null;
}

