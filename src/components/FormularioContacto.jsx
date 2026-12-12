import { useState } from "react";
import CampoFormulario from "./CampoFormulario.jsx";
import { MAXIMO_COMENTARIO, validarContacto } from "../utils/validaciones.js";

const VACIO = { nombre: "", correo: "", comentario: "" };

// Formulario de contacto con validación en tiempo real y contador de caracteres del comentario.
// Props:
//   onEnviar: recibe { nombre, correo, comentario } ya limpios. Debe devolver una promesa:
//             si se cumple, el formulario se vacía; si falla, se conservan los datos.
//   erroresServidor: errores por campo que devolvió el backend.
export default function FormularioContacto({ onEnviar, erroresServidor = {} }) {
  const [campos, setCampos] = useState(VACIO);
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const errores = validarContacto(campos);
  const errorDe = (campo) => ((tocados[campo] || enviado) && errores[campo]) || erroresServidor[campo] || "";
  const largoComentario = campos.comentario.trim().length;

  function actualizar(campo, valor) {
    setCampos((anteriores) => ({ ...anteriores, [campo]: valor }));
  }

  function tocar(campo) {
    setTocados((anteriores) => ({ ...anteriores, [campo]: true }));
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setEnviado(true);
    if (Object.keys(errores).length > 0) {
      return;
    }
    setEnviando(true);
    try {
      await onEnviar({
        nombre: campos.nombre.trim(),
        correo: campos.correo.trim().toLowerCase(),
        comentario: campos.comentario.trim(),
      });
      setCampos(VACIO);
      setTocados({});
      setEnviado(false);
    } catch {
      // La página muestra el error; aquí solo se conservan los datos escritos.
    } finally {
      setEnviando(false);
    }
  }

  const errorComentario = errorDe("comentario");

  return (
    <form onSubmit={manejarEnvio} noValidate>
      <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={campos.nombre} error={errorDe("nombre")} requerido
        maxLength={100} autoComplete="name" onCambiar={(valor) => actualizar("nombre", valor)} onSalir={() => tocar("nombre")} />
      <CampoFormulario etiqueta="Correo (opcional)" nombre="correo" tipo="email" valor={campos.correo}
        error={errorDe("correo")} maxLength={100} autoComplete="email" placeholder="nombre@gmail.com"
        ayuda="Si quieres respuesta: @duoc.cl, @profesor.duoc.cl o @gmail.com."
        onCambiar={(valor) => actualizar("correo", valor)} onSalir={() => tocar("correo")} />
      <div className="mb-3">
        <label htmlFor="comentario" className="form-label">
          Comentario<span className="text-danger" aria-hidden="true"> *</span>
        </label>
        <textarea
          id="comentario"
          name="comentario"
          rows="5"
          className={errorComentario ? "form-control is-invalid" : "form-control"}
          value={campos.comentario}
          onChange={(evento) => actualizar("comentario", evento.target.value)}
          onBlur={() => tocar("comentario")}
          required
          aria-invalid={errorComentario ? "true" : undefined}
        />
        {errorComentario && <div className="invalid-feedback">{errorComentario}</div>}
        <div className={largoComentario > MAXIMO_COMENTARIO ? "form-text text-danger" : "form-text"}>
          {largoComentario}/{MAXIMO_COMENTARIO} caracteres
        </div>
      </div>
      <button type="submit" className="btn btn-dark" disabled={enviando}>
        {enviando ? "Enviando..." : "Enviar mensaje"}
      </button>
    </form>
  );
}
