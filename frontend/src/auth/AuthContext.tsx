import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi, type Perfil } from '../api/services';
import { AuthContext, type AuthState } from './context';

const CLAVE = 'biblioteca.token';


export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(CLAVE));
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState<boolean>(() => sessionStorage.getItem(CLAVE) !== null);

  const logout = useCallback(() => {
    sessionStorage.removeItem(CLAVE);
    setToken(null);
    setPerfil(null);
  }, []);

  // Restaura el perfil si hay un token guardado; un token vencido cierra la sesión.
  useEffect(() => {
    if (!token) return;
    let activo = true;
    authApi
      .perfil(token)
      .then((p) => activo && setPerfil(p))
      .catch(() => activo && logout())
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [token, logout]);

  const login = useCallback(async (username: string, password: string) => {
    const sesion = await authApi.login(username, password);
    const p = await authApi.perfil(sesion.access_token);
    sessionStorage.setItem(CLAVE, sesion.access_token);
    setPerfil(p);
    setToken(sesion.access_token);
  }, []);

  const valor = useMemo<AuthState>(
    () => ({ token, perfil, cargando, login, logout, tieneRol: (r) => perfil?.roles.includes(r) ?? false }),
    [token, perfil, cargando, login, logout],
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
