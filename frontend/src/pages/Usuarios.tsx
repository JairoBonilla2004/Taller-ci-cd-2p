import { useEffect, useState } from 'react';
import { authApi, type UsuarioResumen } from '../api/services';
import { useAuth } from '../auth/useAuth';
import { Alerta } from '../components/Mensajes';

export function Usuarios() {
  const { token } = useAuth();
  const [lista, setLista] = useState<UsuarioResumen[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    authApi
      .usuarios(token)
      .then(setLista)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  return (
    <section className="tarjeta ancha">
      <h1>Usuarios</h1>
      <Alerta texto={error} />
      {lista === null && !error && <p role="status">Cargando…</p>}
      {lista && (
        <table>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Nombre</th>
              <th>Correo verificado</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((u) => (
              <tr key={u.id_usuario}>
                <td>{u.username}</td>
                <td>
                  {u.nombres} {u.apellidos}
                </td>
                <td>{u.correo_verificado ? 'Sí' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
