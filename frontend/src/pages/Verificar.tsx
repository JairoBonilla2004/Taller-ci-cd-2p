import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { authApi } from '../api/services';
import { Alerta, Exito } from '../components/Mensajes';

export function Verificar() {
  const [params] = useSearchParams();
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [username, setUsername] = useState(params.get('username') ?? '');
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>((ubicacion.state as { aviso?: string } | null)?.aviso ?? null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setAviso(null);
    if (!/^\d{6}$/.test(codigo)) return setError('El código tiene 6 dígitos');
    try {
      const r = await authApi.verificar(username.trim(), codigo);
      navegar('/login', { state: { aviso: r.mensaje } });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    }
  }

  async function reenviar() {
    setError(null);
    setAviso(null);
    try {
      const r = await authApi.reenviar(username.trim());
      setAviso(r.mensaje);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    }
  }

  return (
    <section className="tarjeta">
      <h1>Verificar correo</h1>
      <p>Ingrese el código de 6 dígitos enviado a su correo (vigencia: 10 minutos).</p>
      <form onSubmit={enviar}>
        <label>
          Usuario <input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>
        <label>
          Código
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            required
          />
        </label>
        <Exito texto={aviso} />
        <Alerta texto={error} />
        <div className="acciones">
          <button type="submit">Verificar</button>
          <button type="button" className="secundario" onClick={reenviar} disabled={!username.trim()}>
            Reenviar código
          </button>
        </div>
      </form>
    </section>
  );
}
