import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { personaApi, type Persona } from '../api/services';
import { useAuth } from '../auth/useAuth';
import { Alerta, Exito } from '../components/Mensajes';

const vacio = { nombres: '', apellidos: '', identificacion: '', correo: '', telefono: '' };

export function Personas() {
  const { token } = useAuth();
  const [lista, setLista] = useState<Persona[] | null>(null);
  const [f, setF] = useState(vacio);
  const [editando, setEditando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const [version, setVersion] = useState(0);
  const cargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (!token) return;
    personaApi
      .listar(token)
      .then(setLista)
      .catch((e: Error) => setError(e.message));
  }, [token, version]);

  const campo = (k: keyof typeof vacio) => ({
    value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }),
  });

  function cancelar() {
    setEditando(null);
    setF(vacio);
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setOk(null);
    const { telefono, ...resto } = f;
    const datos = { ...resto, ...(telefono.trim() ? { telefono: telefono.trim() } : {}) };
    try {
      if (editando) {
        await personaApi.actualizar(token, editando, datos);
        setOk('Persona actualizada');
      } else {
        await personaApi.crear(token, datos);
        setOk('Persona creada');
      }
      cancelar();
      cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    }
  }

  async function eliminar(p: Persona) {
    if (!token || !window.confirm(`¿Eliminar a ${p.nombres} ${p.apellidos}?`)) return;
    setError(null);
    setOk(null);
    try {
      await personaApi.eliminar(token, p.id_persona);
      setOk('Persona eliminada');
      cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    }
  }

  return (
    <section className="tarjeta ancha">
      <h1>Personas</h1>
      <form onSubmit={guardar} aria-label="Formulario de persona" className="rejilla">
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
          Teléfono <input {...campo('telefono')} maxLength={20} />
        </label>
        <div className="acciones">
          <button type="submit">{editando ? 'Guardar cambios' : 'Crear persona'}</button>
          {editando && (
            <button type="button" className="secundario" onClick={cancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>
      <Exito texto={ok} />
      <Alerta texto={error} />
      {lista === null && !error && <p role="status">Cargando…</p>}
      {lista && (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Identificación</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id_persona}>
                <td>
                  {p.nombres} {p.apellidos}
                </td>
                <td>{p.identificacion}</td>
                <td>{p.correo}</td>
                <td>{p.telefono ?? '—'}</td>
                <td className="acciones">
                  <button
                    type="button"
                    className="secundario"
                    aria-label={`Editar ${p.identificacion}`}
                    onClick={() => {
                      setEditando(p.id_persona);
                      setF({ ...p, telefono: p.telefono ?? '' });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="peligro"
                    aria-label={`Eliminar ${p.identificacion}`}
                    onClick={() => void eliminar(p)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
