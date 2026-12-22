import { Link } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export function Inicio() {
  const { perfil } = useAuth();
  return (
    <section className="tarjeta">
      <h1>Sistema de biblioteca</h1>
      {perfil ? (
        <p>
          Hola, <strong>{perfil.username}</strong>. Vaya a <Link to="/perfil">su perfil</Link>.
        </p>
      ) : (
        <p>
          <Link to="/login">Inicie sesión</Link> o <Link to="/registro">cree una cuenta</Link>.
        </p>
      )}
    </section>
  );
}

export function NoAutorizado() {
  return (
    <section className="tarjeta">
      <h1>Acceso denegado</h1>
      <p role="alert">No tiene permisos de administrador para ver esta sección.</p>
    </section>
  );
}

export function NoEncontrado() {
  return (
    <section className="tarjeta">
      <h1>Página no encontrada</h1>
      <Link to="/">Volver al inicio</Link>
    </section>
  );
}
