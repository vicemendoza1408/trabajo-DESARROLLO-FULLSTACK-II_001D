import { Link } from "react-router-dom";
import EstadoCarga from "../components/EstadoCarga.jsx";
import { useCargar } from "../hooks/useCargar.js";
import { apiBoletas, apiProductos, apiStockCritico, apiUsuarios } from "../services/api.js";
import { formatearPrecio } from "../utils/precios.js";

// Tarjeta de resumen del panel.
function TarjetaResumen({ titulo, valor, enlace }) {
  return (
    <div className="col-6 col-xl-3">
      <article className="card h-100 shadow-sm tarjeta-resumen">
        <div className="card-body">
          <h2 className="h6 text-muted">{titulo}</h2>
          <p className="display-6 fw-bold mb-2">{valor}</p>
          <Link className="small" to={enlace}>Ver detalle</Link>
        </div>
      </article>
    </div>
  );
}

// Inicio del panel de administración: un pequeño reporte con totales y la alerta de stock crítico.
export default function PaginaAdminInicio() {
  const { datos, cargando, error } = useCargar(() =>
    Promise.all([apiProductos(), apiUsuarios(), apiBoletas(), apiStockCritico()])
  );
  const [productos, usuarios, boletas, stockCritico] = datos ?? [[], [], [], []];
  const totalVentas = boletas.reduce((suma, boleta) => suma + boleta.total, 0);

  return (
    <section className="container py-4">
      <h1 className="h2 fw-bold mb-1">Panel de administración</h1>
      <p className="text-muted">Resumen de la tienda.</p>
      <EstadoCarga cargando={cargando} error={error}>
        <div className="row g-3 mb-4">
          <TarjetaResumen titulo="Productos" valor={productos.length} enlace="/admin/productos" />
          <TarjetaResumen titulo="Usuarios" valor={usuarios.length} enlace="/admin/usuarios" />
          <TarjetaResumen titulo="Boletas" valor={boletas.length} enlace="/boletas" />
          <TarjetaResumen titulo="Ventas" valor={formatearPrecio(totalVentas)} enlace="/boletas" />
        </div>

        <h2 className="h4 fw-bold">Stock crítico</h2>
        {stockCritico.length === 0 ? (
          <p className="text-muted">Ningún producto está bajo su stock crítico.</p>
        ) : (
          <div className="alert alert-warning" role="alert">
            <p className="fw-semibold mb-2">Estos productos llegaron a su stock crítico:</p>
            <ul className="mb-0">
              {stockCritico.map((producto) => (
                <li key={producto.id}>
                  <Link to={`/admin/productos/${producto.id}/editar`}>{producto.nombre}</Link>: quedan {producto.stock}{" "}
                  (crítico: {producto.stockCritico})
                </li>
              ))}
            </ul>
          </div>
        )}
      </EstadoCarga>
    </section>
  );
}
