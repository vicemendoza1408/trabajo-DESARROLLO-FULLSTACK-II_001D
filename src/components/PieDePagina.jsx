import { Link } from "react-router-dom";

// Pie de página de Fuma con enlaces a las secciones informativas, contacto y redes.
export default function PieDePagina() {
  return (
    <footer className="fuma-footer py-4 mt-auto">
      <div className="container">
        <div className="row g-3 small">
          <section className="col-md-4" aria-label="Sobre Fuma">
            <p className="fw-bold mb-1">Fuma · Tienda de ropa</p>
            <p className="mb-0">Ropa urbana diseñada en Santiago de Chile.</p>
          </section>
          <nav className="col-md-4" aria-label="Enlaces del pie de página">
            <ul className="list-unstyled mb-0">
              <li><Link className="enlace-pie" to="/nosotros">Nosotros</Link></li>
              <li><Link className="enlace-pie" to="/blog">Blog</Link></li>
              <li><Link className="enlace-pie" to="/contacto">Contacto</Link></li>
            </ul>
          </nav>
          <section className="col-md-4" aria-label="Contacto">
            <p className="mb-1">contacto@gmail.com</p>
            <p className="mb-0">Proyecto académico DSY1104 · Duoc UC</p>
          </section>
        </div>
      </div>
    </footer>
  );
}
