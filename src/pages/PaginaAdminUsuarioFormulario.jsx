import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AlertaMensaje from "../components/AlertaMensaje.jsx";
import EstadoCarga from "../components/EstadoCarga.jsx";
import FormularioUsuario from "../components/FormularioUsuario.jsx";
import { useCargar } from "../hooks/useCargar.js";
import { apiActualizarUsuario, apiCrearUsuario, apiUsuario } from "../services/api.js";

// Crear o editar un usuario desde el panel. Sin id en la URL = usuario nuevo; con id = edición.
export default function PaginaAdminUsuarioFormulario() {
  const { id } = useParams();
  const navigate = useNavigate();
  const esEdicion = id !== undefined;
  const [mensajeError, setMensajeError] = useState("");
  const [erroresServidor, setErroresServidor] = useState({});
  const { datos: usuarioActual, cargando, error } = useCargar(
    () => (esEdicion ? apiUsuario(id) : Promise.resolve(null)),
    [id]
  );

  if (error && error.estado === 404) {
    return (
      <section className="container py-5">
        <h1 className="h2 fw-bold">Usuario no encontrado</h1>
        <Link to="/admin/usuarios">Volver a usuarios</Link>
      </section>
    );
  }

  async function guardar(datos) {
    setMensajeError("");
    setErroresServidor({});
    try {
      if (esEdicion) {
        await apiActualizarUsuario(id, datos);
      } else {
        await apiCrearUsuario(datos);
      }
      navigate("/admin/usuarios");
    } catch (errorApi) {
      setErroresServidor(errorApi.errores ?? {});
      setMensajeError(errorApi.message);
    }
  }

  return (
    <section className="container py-5" style={{ maxWidth: "760px" }}>
      <h1 className="h2 fw-bold mb-4">{esEdicion ? "Editar usuario" : "Nuevo usuario"}</h1>
      {mensajeError && <AlertaMensaje tipo="danger" mensaje={mensajeError} />}
      <EstadoCarga cargando={cargando} error={error}>
        <FormularioUsuario
          modo="admin"
          usuarioInicial={usuarioActual}
          onGuardar={guardar}
          erroresServidor={erroresServidor}
          textoBoton="Guardar usuario"
        />
      </EstadoCarga>
    </section>
  );
}
