import { createContext } from 'react';
import type { Perfil } from '../api/services';

export interface AuthState {
  token: string | null;
  perfil: Perfil | null;
  cargando: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  tieneRol: (rol: string) => boolean;
}

export const AuthContext = createContext<AuthState | null>(null);
