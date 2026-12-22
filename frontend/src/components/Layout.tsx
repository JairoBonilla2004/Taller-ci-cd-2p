import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export function Layout() {
  const { perfil, logout, tieneRol } = useAuth();
  const navegar = useNavigate();
  const admin = tieneRol('ADMINISTRADOR');

  return (
    <>
      <header className="barra">
        <Link to="/" className="marca">
          Biblioteca
        </Link>
        <nav aria-label="Principal">
          {perfil ? (
            <>
              <NavLink to="/perfil">Mi perfil</NavLink>
              {admin && (
                <>
                  <NavLink to="/admin/usuarios">Usuarios</NavLink>
                  <NavLink to="/admin/personas">Personas</NavLink>
                  <NavLink to="/admin/roles">Roles</NavLink>
                </>
              )}
              <span className="usuario">{perfil.username}</span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navegar('/login');
                }}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Ingresar</NavLink>
              <NavLink to="/registro">Registrarse</NavLink>
            </>
          )}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
