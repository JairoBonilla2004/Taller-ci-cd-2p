import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

/** Exige sesión y, opcionalmente, un rol. */
export function ProtectedRoute({ rol }: { rol?: string }) {
  const { token, perfil, cargando, tieneRol } = useAuth();
  const ubicacion = useLocation();

  if (cargando || (token && !perfil)) return <p role="status">Cargando…</p>;
  if (!token) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  if (rol && !tieneRol(rol)) return <Navigate to="/no-autorizado" replace />;
  return <Outlet />;
}
