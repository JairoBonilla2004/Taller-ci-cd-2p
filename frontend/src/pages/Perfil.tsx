import { useAuth } from '../auth/useAuth';

export function Perfil() {
  const { perfil } = useAuth();
  if (!perfil) return null;
  return (
    <section className="tarjeta">
      <h1>Mi perfil</h1>
      <dl>
        <dt>Usuario</dt>
        <dd>{perfil.username}</dd>
        <dt>Identificador</dt>
        <dd>{perfil.id_usuario}</dd>
        <dt>Roles</dt>
        <dd>{perfil.roles.length ? perfil.roles.join(', ') : 'Sin roles'}</dd>
      </dl>
    </section>
  );
}
