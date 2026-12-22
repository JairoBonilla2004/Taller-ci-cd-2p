import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Inicio, NoAutorizado, NoEncontrado } from './pages/Inicio';
import { Login } from './pages/Login';
import { Perfil } from './pages/Perfil';
import { Personas } from './pages/Personas';
import { Registro } from './pages/Registro';
import { Roles } from './pages/Roles';
import { Usuarios } from './pages/Usuarios';
import { Verificar } from './pages/Verificar';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route path="verificar" element={<Verificar />} />
        <Route path="no-autorizado" element={<NoAutorizado />} />
        <Route element={<ProtectedRoute />}>
          <Route path="perfil" element={<Perfil />} />
        </Route>
        <Route path="admin" element={<ProtectedRoute rol="ADMINISTRADOR" />}>
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="personas" element={<Personas />} />
          <Route path="roles" element={<Roles />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
