import { useState } from "react";
import { Link } from "react-router-dom";
import AlertaMensaje from "../components/AlertaMensaje.jsx";
import EstadoCarga from "../components/EstadoCarga.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCargar } from "../hooks/useCargar.js";
import { apiEliminarUsuario, apiUsuarios } from "../services/api.js";

// Nombre visible de cada rol.
export const NOMBRE_ROL = { ADMIN: "Administrador", VENDEDOR: "Vendedor", CLIENTE: "Cliente" };
const COLOR_ROL = { ADMIN: "bg-dark", VENDEDOR: "bg-info text-dark", CLIENTE: "bg-secondary" };

// Mantenedor de usuarios (solo administrador): lista, crear, editar y eliminar.
export default function PaginaAdminUsuarios() {
  const { usuario: yo } = useAuth();
  const [version, setVersion] = useState(0);
  const [mensajeError, setMensajeError] = useState("");
  const { datos, cargando, error } = useCargar(() => apiUsuarios(), [version]);
  const usuarios = datos ?? [];

  async function eliminar(usuario) {
    if (!window.confirm(`¿Eliminar a ${usuario.nombre} ${usuario.apellidos ?? ""}? Esta acción no se puede deshacer.`)) {
      return;
    }
    setMensajeError("");
    try {
      await apiEliminarUsuario(usuario.id);
      setVersion((actual) => actual + 1);
    } catch (errorApi) {
      // Por ejemplo: "No se puede eliminar el usuario porque tiene compras registradas."
      setMensajeError(errorApi.message);
    }
  }

  return (
    <section className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Usuarios</h1>
          <p className="text-muted mb-0">{usuarios.length} usuarios registrados</p>
        </div>
        <Link className="btn btn-dark" to="/admin/usuarios/nuevo">Nuevo usuario</Link>
      </div>

      {mensajeError && <AlertaMensaje tipo="danger" mensaje={mensajeError} />}
      <EstadoCarga cargando={cargando} error={error}>
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>RUN</th>
                <th>Nombre</th>
                <th className="d-none d-md-table-cell">Correo</th>
                <th>Tipo</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.run ?? "-"}</td>
                  <td>{usuario.nombre} {usuario.apellidos}</td>
                  <td className="d-none d-md-table-cell">{usuario.correo}</td>
                  <td><span className={`badge ${COLOR_ROL[usuario.rol]}`}>{NOMBRE_ROL[usuario.rol]}</span></td>
                  <td className="text-end text-nowrap">
                    <Link className="btn btn-sm btn-outline-dark me-2" to={`/admin/usuarios/${usuario.id}/editar`}>Editar</Link>
                    {yo?.id !== usuario.id && (
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(usuario)}>
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </EstadoCarga>
    </section>
  );
}
