import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { authApi } from '../api/services';
import { Alerta } from '../components/Mensajes';
import { validarRegistro } from './validacion';

const vacio = { nombres: '', apellidos: '', identificacion: '', correo: '', telefono: '', username: '', password: '' };

export function Registro() {
  const navegar = useNavigate();
  const [f, setF] = useState(vacio);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const campo = (k: keyof typeof vacio) => ({
    value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }),
  });

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const invalido = validarRegistro(f);
    if (invalido) return setError(invalido);
    setError(null);
    setEnviando(true);
    try {
      const { telefono, ...resto } = f;
      const r = await authApi.registro({ ...resto, ...(telefono.trim() ? { telefono: telefono.trim() } : {}) });
      navegar(`/verificar?username=${encodeURIComponent(f.username)}`, {
        state: { aviso: r.mensaje },
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="tarjeta">
      <h1>Crear cuenta</h1>
      <form onSubmit={enviar}>
        <label>
          Nombres <input {...campo('nombres')} required maxLength={100} />
        </label>
        <label>
          Apellidos <input {...campo('apellidos')} required maxLength={100} />
        </label>
        <label>
          Identificación <input {...campo('identificacion')} required maxLength={20} />
        </label>
        <label>
          Correo <input type="email" {...campo('correo')} required maxLength={150} />
        </label>
        <label>
          Teléfono (opcional) <input {...campo('telefono')} maxLength={20} />
        </label>
        <label>
          Usuario <input {...campo('username')} required autoComplete="username" />
        </label>
        <label>
          Contraseña (mínimo 10 caracteres)
          <input type="password" {...campo('password')} required autoComplete="new-password" />
        </label>
        <Alerta texto={error} />
        <button type="submit" disabled={enviando}>
          {enviando ? 'Creando…' : 'Registrarme'}
        </button>
      </form>
    </section>
  );
}
