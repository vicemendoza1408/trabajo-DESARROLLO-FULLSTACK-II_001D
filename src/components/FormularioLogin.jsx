import { useState } from "react";
import AlertaMensaje from "./AlertaMensaje.jsx";
import CampoFormulario from "./CampoFormulario.jsx";
import { validarLogin } from "../utils/validaciones.js";

// Formulario de inicio de sesión. Valida en tiempo real con las reglas del enunciado
// (correo de un dominio permitido y contraseña de 4 a 10 caracteres) y solo entrega datos válidos.
// Props:
//   onIniciarSesion: se llama con (correo, contrasena) al enviar el formulario con datos válidos.
//   mensajeError: aviso que muestra la página si el inicio de sesión falló (vacío = sin aviso).
export default function FormularioLogin({ onIniciarSesion, mensajeError = "" }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);

  const errores = validarLogin(correo, contrasena);
  const errorDe = (campo) => ((tocados[campo] || enviado) && errores[campo]) || "";

  function manejarEnvio(evento) {
    evento.preventDefault();
    setEnviado(true);
    if (Object.keys(errores).length > 0) {
      return;
    }
    onIniciarSesion(correo.trim().toLowerCase(), contrasena);
  }

  return (
    <form onSubmit={manejarEnvio} noValidate>
      {mensajeError && <AlertaMensaje tipo="danger" mensaje={mensajeError} />}
      <CampoFormulario etiqueta="Correo" nombre="correo" tipo="email" valor={correo} onCambiar={setCorreo}
        error={errorDe("correo")} onSalir={() => setTocados((t) => ({ ...t, correo: true }))}
        maxLength={100} autoComplete="email" placeholder="nombre@duoc.cl"
        ayuda="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com." />
      <CampoFormulario
        etiqueta="Contraseña"
        nombre="contrasena"
        tipo="password"
        valor={contrasena}
        onCambiar={setContrasena}
        error={errorDe("contrasena")}
        onSalir={() => setTocados((t) => ({ ...t, contrasena: true }))}
        maxLength={10}
        autoComplete="current-password"
      />
      <button type="submit" className="btn btn-dark w-100">
        Ingresar
      </button>
    </form>
  );
}
