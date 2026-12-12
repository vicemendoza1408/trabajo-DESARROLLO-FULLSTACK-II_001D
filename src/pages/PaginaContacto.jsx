import { useState } from "react";
import AlertaMensaje from "../components/AlertaMensaje.jsx";
import FormularioContacto from "../components/FormularioContacto.jsx";
import { apiEnviarContacto } from "../services/api.js";
import { DIRECCION_TIENDA, MAPA_TIENDA } from "../utils/contenido.js";

// Contacto: formulario para enviar mensajes internos a la tienda (se guardan en el backend)
// y la ubicación de la tienda en un mapa embebido.
export default function PaginaContacto() {
  const [aviso, setAviso] = useState(null);
  const [erroresServidor, setErroresServidor] = useState({});

  async function enviar(datos) {
    setAviso(null);
    setErroresServidor({});
    try {
      await apiEnviarContacto(datos);
      setAviso({ tipo: "success", mensaje: "¡Gracias! Recibimos tu mensaje y te responderemos pronto." });
    } catch (error) {
      setErroresServidor(error.errores ?? {});
      setAviso({ tipo: "danger", mensaje: error.message });
      throw error;
    }
  }

  return (
    <div className="container py-5">
      <h1 className="h2 fw-bold mb-1">Contacto</h1>
      <p className="text-muted mb-4">¿Dudas con una talla, un pedido o una devolución? Escríbenos.</p>
      <div className="row g-5">
        <section className="col-lg-6" aria-label="Formulario de contacto">
          {aviso && <AlertaMensaje tipo={aviso.tipo} mensaje={aviso.mensaje} />}
          <FormularioContacto onEnviar={enviar} erroresServidor={erroresServidor} />
        </section>
        <section className="col-lg-6" aria-labelledby="titulo-ubicacion">
          <h2 id="titulo-ubicacion" className="h5 fw-bold">Visítanos</h2>
          <address className="mb-3">
            {DIRECCION_TIENDA}
            <br />
            Lunes a sábado, 10:00 a 19:00
          </address>
          <div className="ratio ratio-4x3 rounded overflow-hidden shadow-sm">
            <iframe src={MAPA_TIENDA} title="Mapa de la tienda Fuma" loading="lazy" />
          </div>
        </section>
      </div>
    </div>
  );
}
