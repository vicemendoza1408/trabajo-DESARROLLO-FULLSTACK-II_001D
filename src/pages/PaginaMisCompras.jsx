import { Link } from "react-router-dom";
import EstadoCarga from "../components/EstadoCarga.jsx";
import { useCargar } from "../hooks/useCargar.js";
import { apiMisBoletas } from "../services/api.js";
import { formatearFecha } from "../utils/fechas.js";
import { formatearPrecio } from "../utils/precios.js";

// Historial de compras del usuario que inició sesión. El backend solo entrega SUS boletas.
export default function PaginaMisCompras() {
  const { datos, cargando, error } = useCargar(() => apiMisBoletas());
  const boletas = datos ?? [];

  return (
    <section className="container py-5">
      <h1 className="h2 fw-bold mb-4">Mis compras</h1>
      <EstadoCarga cargando={cargando} error={error}>
        {boletas.length === 0 ? (
          <p className="text-muted">
            Todavía no tienes compras. <Link to="/productos">Ver productos</Link>
          </p>
        ) : (
          <ul className="list-group">
            {boletas.map((boleta) => (
              <li key={boleta.id} className="list-group-item d-flex justify-content-between align-items-center">
                <span>
                  Boleta N.º {boleta.id} · {formatearFecha(boleta.fecha)}
                </span>
                <span className="fw-semibold">{formatearPrecio(boleta.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </EstadoCarga>
    </section>
  );
}
