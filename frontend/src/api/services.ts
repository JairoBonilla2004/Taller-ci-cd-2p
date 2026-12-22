import { request } from './client';

export interface Persona {
  id_persona: string;
  nombres: string;
  apellidos: string;
  identificacion: string;
  correo: string;
  telefono: string | null;
  estado: boolean;
}
export type PersonaInput = Pick<Persona, 'nombres' | 'apellidos' | 'identificacion' | 'correo'> & {
  telefono?: string;
};

export interface Rol {
  id_rol: string;
  nombre: string;
  descripcion: string | null;
  estado: boolean;
}
export interface RolInput {
  nombre: string;
  descripcion?: string;
}

export interface Perfil {
  id_usuario: string;
  username: string;
  roles: string[];
}
export interface UsuarioResumen {
  id_usuario: string;
  username: string;
  correo_verificado: boolean;
  nombres: string;
  apellidos: string;
}
export interface RegistroInput extends PersonaInput {
  username: string;
  password: string;
}
export interface RegistroRespuesta {
  id_usuario: string;
  verificado: boolean;
  correo_enviado: boolean;
  mensaje: string;
}
export interface Mensaje {
  mensaje: string;
}
export interface Sesion {
  access_token: string;
  token_type: string;
  expires_in: string;
}

export const authApi = {
  registro: (d: RegistroInput) => request<RegistroRespuesta>('/auth/registro', { method: 'POST', body: d }),
  verificar: (username: string, codigo: string) =>
    request<Mensaje>('/auth/verificar', { method: 'POST', body: { username, codigo } }),
  reenviar: (username: string) => request<Mensaje>('/auth/reenviar', { method: 'POST', body: { username } }),
  login: (username: string, password: string) =>
    request<Sesion>('/auth/login', { method: 'POST', body: { username, password } }),
  perfil: (token: string) => request<Perfil>('/auth/perfil', { token }),
  usuarios: (token: string) => request<UsuarioResumen[]>('/auth/admin/usuarios', { token }),
};

export const personaApi = {
  listar: (t: string) => request<Persona[]>('/persona', { token: t }),
  crear: (t: string, d: PersonaInput) => request<Persona>('/persona', { method: 'POST', body: d, token: t }),
  actualizar: (t: string, id: string, d: Partial<PersonaInput>) =>
    request<Persona>(`/persona/${id}`, { method: 'PATCH', body: d, token: t }),
  eliminar: (t: string, id: string) => request<unknown>(`/persona/${id}`, { method: 'DELETE', token: t }),
};

export const rolApi = {
  listar: (t: string) => request<Rol[]>('/rol', { token: t }),
  crear: (t: string, d: RolInput) => request<Rol>('/rol', { method: 'POST', body: d, token: t }),
  actualizar: (t: string, id: string, d: Partial<RolInput>) =>
    request<Rol>(`/rol/${id}`, { method: 'PATCH', body: d, token: t }),
  eliminar: (t: string, id: string) => request<unknown>(`/rol/${id}`, { method: 'DELETE', token: t }),
};
