import { NavLink, Outlet } from "react-router-dom";

// Opciones del menú lateral del administrador. "fin" = la ruta debe coincidir exacta (para que
// "Inicio" no quede marcado en todas las páginas que empiezan con /admin).
export const MENU_ADMIN = [
  { ruta: "/admin", texto: "Inicio", icono: "▦", fin: true },
  { ruta: "/admin/productos", texto: "Productos", icono: "👕" },
  { ruta: "/admin/usuarios", texto: "Usuarios", icono: "👤" },
  { ruta: "/admin/mensajes", texto: "Mensajes", icono: "✉" },
  { ruta: "/boletas", texto: "Boletas", icono: "🧾" },
];

// Estructura del panel de administración: menú vertical a la izquierda y el contenido al centro
// (como pide el enunciado). En pantallas pequeñas el menú pasa arriba, en una fila desplazable.
export default function LayoutAdmin({ menu = MENU_ADMIN }) {
  return (
    <div className="container-fluid">
      <div className="row">
        <aside className="col-md-3 col-lg-2 menu-admin py-3" aria-label="Menú de administración">
          <p className="text-uppercase small fw-semibold text-white-50 px-2 mb-2 d-none d-md-block">Administración</p>
          <nav>
            <ul className="nav flex-md-column flex-nowrap overflow-auto">
              {menu.map((opcion) => (
                <li className="nav-item" key={opcion.ruta}>
                  <NavLink className="nav-link menu-admin-enlace" to={opcion.ruta} end={opcion.fin}>
                    <span aria-hidden="true" className="me-2">{opcion.icono}</span>
                    {opcion.texto}
                  </NavLink>
                </li>
              ))}
              <li className="nav-item">
                <NavLink className="nav-link menu-admin-enlace" to="/">
                  <span aria-hidden="true" className="me-2">🏬</span>
                  Ver tienda
                </NavLink>
              </li>
            </ul>
          </nav>
        </aside>
        <div className="col-md-9 col-lg-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
