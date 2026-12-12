import { Link, useLocation } from "react-router-dom";
import AlertaMensaje from "../components/AlertaMensaje.jsx";
import EstadoCarga from "../components/EstadoCarga.jsx";
import ListaProductos from "../components/ListaProductos.jsx";
import { useCarrito } from "../context/CarritoContext.jsx";
import { useCargar } from "../hooks/useCargar.js";
import { apiProductos } from "../services/api.js";

// Cuántos productos se destacan en la portada.
const CANTIDAD_DESTACADOS = 4;

// Portada de la tienda: presentación con imagen, accesos a las secciones y productos destacados.
// Si viene de otra página con un mensaje (por ejemplo, después de registrarse) lo muestra arriba.
export default function PaginaInicio() {
  const ubicacion = useLocation();
  const { agregarAlCarrito } = useCarrito();
  const { datos, cargando, error } = useCargar(() => apiProductos());
  const destacados = (datos ?? []).slice(0, CANTIDAD_DESTACADOS);

  return (
    <>
      <section className="portada py-5">
        <div className="container">
          {ubicacion.state?.mensaje && <AlertaMensaje tipo="success" mensaje={ubicacion.state.mensaje} />}
          <div className="row align-items-center g-4">
            <div className="col-lg-6 aparecer">
              <h1 className="display-5 fw-bold">Fuma</h1>
              <p className="lead">
                Ropa para el día a día: básicos, abrigo y accesorios pensados para durar. Diseñamos en Santiago y
                despachamos a todo Chile.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link className="btn btn-dark" to="/productos">Ver productos</Link>
                <Link className="btn btn-outline-dark" to="/ofertas">Ver ofertas</Link>
                <Link className="btn btn-link text-dark" to="/nosotros">Conoce Fuma</Link>
              </div>
            </div>
            <div className="col-lg-6 aparecer">
              <img className="img-fluid rounded shadow portada-imagen" src="/img/polera-estampada-fuma.webp"
                alt="Polera estampada de la colección Fuma" />
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5" aria-labelledby="titulo-destacados">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 id="titulo-destacados" className="h3 fw-bold mb-0">Productos destacados</h2>
          <Link to="/productos">Ver todo</Link>
        </div>
        <EstadoCarga cargando={cargando} error={error}>
          <ListaProductos productos={destacados} onAgregarAlCarrito={agregarAlCarrito} />
        </EstadoCarga>
      </section>
    </>
  );
}
