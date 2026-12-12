import { useState } from "react";
import AlertaMensaje from "../components/AlertaMensaje.jsx";
import EstadoCarga from "../components/EstadoCarga.jsx";
import { useCargar } from "../hooks/useCargar.js";
import { apiEliminarMensaje, apiMarcarMensaje, apiMensajes } from "../services/api.js";
import { formatearFecha } from "../utils/fechas.js";

// Mensajes que llegaron desde la página Contacto (solo administrador): leer, marcar y eliminar.
export default function PaginaAdminMensajes() {
  const [version, setVersion] = useState(0);
  const [mensajeError, setMensajeError] = useState("");
  const { datos, cargando, error } = useCargar(() => apiMensajes(), [version]);
  const mensajes = datos ?? [];
  const noLeidos = mensajes.filter((mensaje) => !mensaje.leido).length;

  // Ejecuta una acción sobre un mensaje y vuelve a pedir la lista.
  async function ejecutar(accion) {
    setMensajeError("");
    try {
      await accion();
      setVersion((actual) => actual + 1);
    } catch (errorApi) {
      setMensajeError(errorApi.message);
    }
  }

  function eliminar(mensaje) {
    if (window.confirm(`¿Eliminar el mensaje de ${mensaje.nombre}?`)) {
      ejecutar(() => apiEliminarMensaje(mensaje.id));
    }
  }

  return (
    <section className="container py-4">
      <h1 className="h2 fw-bold mb-1">Mensajes de contacto</h1>
      <p className="text-muted">{noLeidos} sin leer</p>
      {mensajeError && <AlertaMensaje tipo="danger" mensaje={mensajeError} />}
      <EstadoCarga cargando={cargando} error={error}>
        {mensajes.length === 0 ? (
          <p className="text-muted">Todavía no llegan mensajes.</p>
        ) : (
          <div className="list-group">
            {mensajes.map((mensaje) => (
              <article key={mensaje.id} className={`list-group-item ${mensaje.leido ? "" : "border-start border-4 border-warning"}`}>
                <div className="d-flex flex-wrap justify-content-between gap-2">
                  <h2 className="h6 mb-1">
                    {mensaje.nombre}
                    {!mensaje.leido && <span className="badge bg-warning text-dark ms-2">Nuevo</span>}
                  </h2>
                  <small className="text-muted">{formatearFecha(mensaje.fecha)}</small>
                </div>
                {mensaje.correo && <p className="small mb-1"><a href={`mailto:${mensaje.correo}`}>{mensaje.correo}</a></p>}
                <p className="mb-2">{mensaje.comentario}</p>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-sm btn-outline-dark"
                    onClick={() => ejecutar(() => apiMarcarMensaje(mensaje.id, !mensaje.leido))}>
                    {mensaje.leido ? "Marcar como no leído" : "Marcar como leído"}
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(mensaje)}>
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </EstadoCarga>
    </section>
  );
}
