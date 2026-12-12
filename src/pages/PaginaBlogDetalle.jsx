import { Link, useParams } from "react-router-dom";
import { buscarArticulo } from "../utils/contenido.js";
import { formatearFechaLarga } from "../utils/fechas.js";

// Detalle de un artículo del blog (imagen, título y descripción larga).
export default function PaginaBlogDetalle() {
  const { id } = useParams();
  const articulo = buscarArticulo(id);

  if (articulo === null) {
    return (
      <div className="container py-5">
        <h1 className="h2 fw-bold">Artículo no encontrado</h1>
        <Link to="/blog">Volver al blog</Link>
      </div>
    );
  }

  return (
    <article className="container py-5 aparecer" style={{ maxWidth: "820px" }}>
      <Link to="/blog">← Volver al blog</Link>
      <header className="my-3">
        <h1 className="h2 fw-bold">{articulo.titulo}</h1>
        <p className="text-muted">{formatearFechaLarga(articulo.fecha)}</p>
      </header>
      <img className="img-fluid rounded mb-4 w-100 imagen-articulo" src={articulo.imagen} alt={articulo.titulo} />
      {articulo.contenido.map((parrafo) => (
        <p key={parrafo}>{parrafo}</p>
      ))}
    </article>
  );
}
