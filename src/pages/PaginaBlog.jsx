import { Link } from "react-router-dom";
import { ARTICULOS_BLOG } from "../utils/contenido.js";
import { formatearFechaLarga } from "../utils/fechas.js";

// Blog de la tienda: noticias y datos curiosos (imagen, título y descripción corta).
export default function PaginaBlog() {
  return (
    <div className="container py-5">
      <h1 className="h2 fw-bold mb-1">Blog</h1>
      <p className="text-muted mb-4">Noticias, consejos y lo que pasa detrás de Fuma.</p>
      <div className="row g-4">
        {ARTICULOS_BLOG.map((articulo) => (
          <article className="col-md-6 col-lg-4" key={articulo.id}>
            <div className="card h-100 shadow-sm tarjeta-resumen">
              <img className="card-img-top imagen-producto" src={articulo.imagen} alt={articulo.titulo} />
              <div className="card-body d-flex flex-column">
                <p className="small text-muted mb-1">{formatearFechaLarga(articulo.fecha)}</p>
                <h2 className="h5">{articulo.titulo}</h2>
                <p className="flex-grow-1">{articulo.resumen}</p>
                <Link className="btn btn-outline-dark align-self-start" to={`/blog/${articulo.id}`}>Leer más</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
