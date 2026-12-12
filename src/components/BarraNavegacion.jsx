import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ROLES } from "../utils/constantes.js";

// Barra de navegación responsiva de Fuma. El menú depende del rol:
//   - Cliente o sin sesión: Productos, Categorías, Ofertas, Blog, Nosotros, Contacto y Carrito.
//   - Vendedor: solo Productos y Boletas (no ve la tienda, el carrito ni la administración).
//   - Administrador: lo de la tienda, más Administración y Boletas.
// Props:
//   cantidadCarrito: número de ítems del carrito (insignia).
//   usuario: usuario conectado, o null si nadie ha iniciado sesión.
//   onCerrarSesion: se llama al pulsar "Cerrar sesión".
export default function BarraNavegacion({ cantidadCarrito, usuario = null, onCerrarSesion = () => {} }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Cierra el menú en móvil al elegir una opción.
  function cerrarMenu() {
    setMenuAbierto(false);
  }

  function alternarMenu() {
    setMenuAbierto((abierto) => !abierto);
  }

  function cerrarSesionYMenu() {
    cerrarMenu();
    onCerrarSesion();
  }

  const esVendedor = usuario !== null && usuario.rol === ROLES.VENDEDOR;
  const esAdmin = usuario !== null && usuario.rol === ROLES.ADMIN;

  const claseColapso = menuAbierto ? "navbar-collapse collapse show" : "navbar-collapse collapse";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark fuma-navbar">
      <div className="container-fluid px-lg-4">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to={esVendedor ? "/boletas" : "/"} onClick={cerrarMenu}>
          <img src="/img/logo-fuma.svg" alt="" width="32" height="32" />
          Fuma
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-label="Abrir menú"
          aria-expanded={menuAbierto}
          onClick={alternarMenu}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={claseColapso}>
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {esVendedor ? (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/vendedor/productos" onClick={cerrarMenu}>Productos</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/boletas" onClick={cerrarMenu}>Boletas</NavLink>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/productos" onClick={cerrarMenu}>Productos</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/categorias" onClick={cerrarMenu}>Categorías</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/ofertas" onClick={cerrarMenu}>Ofertas</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/blog" onClick={cerrarMenu}>Blog</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/nosotros" onClick={cerrarMenu}>Nosotros</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/contacto" onClick={cerrarMenu}>Contacto</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/carrito" onClick={cerrarMenu}>
                    Carrito <span className="badge bg-warning text-dark">{cantidadCarrito}</span>
                  </NavLink>
                </li>
              </>
            )}

            {usuario === null ? (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/login" onClick={cerrarMenu}>Ingresar</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/registro" onClick={cerrarMenu}>Registrarse</NavLink>
                </li>
              </>
            ) : (
              <>
                {usuario.rol === ROLES.CLIENTE && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/mis-compras" onClick={cerrarMenu}>Mis compras</NavLink>
                  </li>
                )}
                {esAdmin && (
                  <>
                    <li className="nav-item">
                      <NavLink className="nav-link" to="/admin" onClick={cerrarMenu}>Administración</NavLink>
                    </li>
                    <li className="nav-item">
                      <NavLink className="nav-link" to="/boletas" onClick={cerrarMenu}>Boletas</NavLink>
                    </li>
                  </>
                )}
                <li className="nav-item">
                  <span className="nav-link">Hola, {usuario.nombre}</span>
                </li>
                <li className="nav-item">
                  <button type="button" className="btn btn-link nav-link" onClick={cerrarSesionYMenu}>
                    Cerrar sesión
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
