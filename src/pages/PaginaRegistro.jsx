import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AlertaMensaje from "../components/AlertaMensaje.jsx";
import FormularioUsuario from "../components/FormularioUsuario.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// Registro de clientes. Al registrarse la persona queda con la sesión iniciada y vuelve a la tienda.
export default function PaginaRegistro() {
  const { registrarse } = useAuth();
  const navigate = useNavigate();
  const [mensajeError, setMensajeError] = useState("");
  const [erroresServidor, setErroresServidor] = useState({});

  async function guardar(datos) {
    setMensajeError("");
    setErroresServidor({});
    try {
      await registrarse(datos);
      navigate("/", { state: { mensaje: "¡Bienvenido a Fuma! Tu cuenta quedó creada." } });
    } catch (error) {
      // Por ejemplo "Ya existe un usuario con ese correo": se muestra junto al campo.
      setErroresServidor(error.errores ?? {});
      setMensajeError(error.message);
    }
  }

  return (
    <section className="container py-5" style={{ maxWidth: "760px" }}>
      <h1 className="h2 fw-bold mb-1">Crear cuenta</h1>
      <p className="text-muted mb-4">
        Regístrate para comprar más rápido. ¿Ya tienes cuenta? <Link to="/login">Ingresa aquí</Link>.
      </p>
      {mensajeError && <AlertaMensaje tipo="danger" mensaje={mensajeError} />}
      <FormularioUsuario modo="registro" onGuardar={guardar} erroresServidor={erroresServidor} textoBoton="Crear cuenta" />
    </section>
  );
}
