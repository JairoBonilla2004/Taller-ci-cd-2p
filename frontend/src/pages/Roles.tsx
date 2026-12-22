import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { rolApi, type Rol } from '../api/services';
import { useAuth } from '../auth/useAuth';
import { Alerta, Exito } from '../components/Mensajes';

const vacio = { nombre: '', descripcion: '' };

export function Roles() {
  const { token } = useAuth();
  const [lista, setLista] = useState<Rol[] | null>(null);
  const [f, setF] = useState(vacio);
  const [editando, setEditando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const [version, setVersion] = useState(0);
  const cargar = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (!token) return;
    rolApi
      .listar(token)
      .then(setLista)
      .catch((e: Error) => setError(e.message));
  }, [token, version]);

  function cancelar() {
    setEditando(null);
    setF(vacio);
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setOk(null);
    const datos = { nombre: f.nombre, ...(f.descripcion.trim() ? { descripcion: f.descripcion.trim() } : {}) };
    try {
      if (editando) {
        await rolApi.actualizar(token, editando, datos);
        setOk('Rol actualizado');
      } else {
        await rolApi.crear(token, datos);
        setOk('Rol creado');
      }
      cancelar();
      cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    }
  }

  async function eliminar(r: Rol) {
    if (!token || !window.confirm(`¿Eliminar el rol ${r.nombre}?`)) return;
    setError(null);
    setOk(null);
    try {
      await rolApi.eliminar(token, r.id_rol);
      setOk('Rol eliminado');
      cargar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado');
    }
  }

  return (
    <section className="tarjeta ancha">
      <h1>Roles</h1>
      <form onSubmit={guardar} aria-label="Formulario de rol" className="rejilla">
        <label>
          Nombre <input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required maxLength={50} />
        </label>
        <label>
          Descripción
          <input value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} maxLength={255} />
        </label>
        <div className="acciones">
          <button type="submit">{editando ? 'Guardar cambios' : 'Crear rol'}</button>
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
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((r) => (
              <tr key={r.id_rol}>
                <td>{r.nombre}</td>
                <td>{r.descripcion ?? '—'}</td>
                <td className="acciones">
                  <button
                    type="button"
                    className="secundario"
                    aria-label={`Editar ${r.nombre}`}
                    onClick={() => {
                      setEditando(r.id_rol);
                      setF({ nombre: r.nombre, descripcion: r.descripcion ?? '' });
                    }}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="peligro"
                    aria-label={`Eliminar ${r.nombre}`}
                    onClick={() => void eliminar(r)}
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
