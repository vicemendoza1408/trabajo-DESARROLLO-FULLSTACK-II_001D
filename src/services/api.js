// Servicio de comunicación con el backend (API REST de Spring Boot).
// TODOS los fetch de la aplicación están en este archivo: el resto del código solo llama a estas funciones.
import { CLAVE_TOKEN, EVENTO_SESION_EXPIRADA } from "../utils/constantes.js";

// Dirección base de la API. Sale del archivo .env (VITE_API_URL); si no existe, usa la de desarrollo.
// El try/catch es para las pruebas: Vite entrega import.meta.env, pero Karma (webpack) no, y ahí se usa la dirección por defecto.
function leerUrlApi() {
  try {
    return import.meta.env?.VITE_API_URL;
  } catch {
    return undefined;
  }
}

const URL_API = leerUrlApi() ?? "http://localhost:8080/api/v1";

// ---------- Token JWT guardado en el navegador ----------

export function leerToken() {
  return window.localStorage.getItem(CLAVE_TOKEN);
}

export function guardarToken(token) {
  window.localStorage.setItem(CLAVE_TOKEN, token);
}

export function borrarToken() {
  window.localStorage.removeItem(CLAVE_TOKEN);
}

// ---------- Errores de la API ----------

// Error que se lanza cuando el backend responde con un código de error (400, 401, 403, 404...).
//   estado:  código HTTP (0 si no se pudo conectar con el servidor).
//   message: mensaje legible que envía el backend.
//   errores: errores por campo (por ejemplo { precio: "..." }), cuando el backend los entrega.
export class ErrorApi extends Error {
  constructor(estado, mensaje, errores = {}) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

// ---------- Función base ----------

// Hace una petición al backend y devuelve la respuesta ya convertida a objeto JavaScript.
// Si hay un token guardado, lo envía en el encabezado: Authorization: Bearer <token>.
async function solicitar(ruta, { metodo = "GET", cuerpo } = {}) {
  const cabeceras = { "Content-Type": "application/json" };
  const token = leerToken();
  if (token) {
    cabeceras.Authorization = `Bearer ${token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    // fetch falla (en vez de responder con un código) cuando no hay conexión con el servidor.
    throw new ErrorApi(0, "No se pudo conectar con el servidor. Revisa que el backend esté encendido.");
  }

  // 204 = "sin contenido": la operación salió bien y no hay nada que leer.
  if (respuesta.status === 204) {
    return null;
  }

  const datos = await respuesta.json().catch(() => null);

  // 401 con un token guardado = el token venció o ya no es válido. Se avisa a la app para cerrar la sesión.
  // (El login se excluye: ahí un 401 solo significa "correo o contraseña incorrectos".)
  if (respuesta.status === 401 && token && ruta !== "/auth/login") {
    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
  }

  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, datos?.mensaje ?? "Ocurrió un error inesperado.", datos?.errores ?? {});
  }
  return datos;
}

// ---------- Autenticación ----------

// Devuelve { token, usuario }. Si el correo o la contraseña son incorrectos lanza ErrorApi (401).
export function apiLogin(correo, contrasena) {
  return solicitar("/auth/login", { metodo: "POST", cuerpo: { correo, contrasena } });
}

// Registra un cliente nuevo. Devuelve { token, usuario } igual que el login (queda con la sesión iniciada).
export function apiRegistro(datos) {
  return solicitar("/auth/registro", { metodo: "POST", cuerpo: datos });
}

// Entrega un token nuevo (con la duración completa) a partir de uno que aún no vence.
export function apiRenovarToken() {
  return solicitar("/auth/refresh", { metodo: "POST" });
}

// Devuelve los datos del usuario dueño del token guardado. Sirve para recuperar la sesión al recargar.
export function apiMe() {
  return solicitar("/auth/me");
}

// ---------- Catálogo (público) ----------

export function apiCategorias() {
  return solicitar("/categorias");
}

// Lista productos. Filtros opcionales: { idCategoria: "poleras" } o { ofertas: true }.
export function apiProductos({ idCategoria, ofertas } = {}) {
  const parametros = new URLSearchParams();
  if (idCategoria) {
    parametros.set("idCategoria", idCategoria);
  }
  if (ofertas) {
    parametros.set("ofertas", "true");
  }
  const texto = parametros.toString();
  return solicitar(texto ? `/productos?${texto}` : "/productos");
}

export function apiProducto(id) {
  return solicitar(`/productos/${id}`);
}

// ---------- Administración de productos (solo ADMIN) ----------
// "datos" lleva: codigo, nombre, descripcion, precio, stock, stockCritico, descuentoPorcentaje, idCategoria e imagen.

export function apiCrearProducto(datos) {
  return solicitar("/productos", { metodo: "POST", cuerpo: datos });
}

export function apiActualizarProducto(id, datos) {
  return solicitar(`/productos/${id}`, { metodo: "PUT", cuerpo: datos });
}

export function apiEliminarProducto(id) {
  return solicitar(`/productos/${id}`, { metodo: "DELETE" });
}

// Productos con stock igual o menor a su stock crítico (ADMIN y VENDEDOR).
export function apiStockCritico() {
  return solicitar("/productos/stock-critico");
}

// ---------- Boletas (compras) ----------

// Realiza una compra (CLIENTE o ADMIN). Se envían los datos del checkout y, por cada producto,
// solo su id y la cantidad: el backend calcula los precios. Devuelve la boleta creada.
export function apiCrearBoleta(datos) {
  return solicitar("/boletas", { metodo: "POST", cuerpo: datos });
}

// Lista de todas las boletas (solo ADMIN y VENDEDOR).
export function apiBoletas() {
  return solicitar("/boletas");
}

// Boletas del usuario que inició sesión ("Mis compras").
export function apiMisBoletas() {
  return solicitar("/boletas/mias");
}

// Detalle de una boleta. Un CLIENTE solo puede ver las suyas (si no, el backend responde 403).
export function apiBoleta(id) {
  return solicitar(`/boletas/${id}`);
}

// ---------- Mantenedor de usuarios (solo ADMIN) ----------
// "datos" lleva: run, nombre, apellidos, correo, contrasena, telefono, fechaNacimiento, region, comuna, direccion y rol.

export function apiUsuarios() {
  return solicitar("/usuarios");
}

export function apiUsuario(id) {
  return solicitar(`/usuarios/${id}`);
}

export function apiCrearUsuario(datos) {
  return solicitar("/usuarios", { metodo: "POST", cuerpo: datos });
}

export function apiActualizarUsuario(id, datos) {
  return solicitar(`/usuarios/${id}`, { metodo: "PUT", cuerpo: datos });
}

export function apiEliminarUsuario(id) {
  return solicitar(`/usuarios/${id}`, { metodo: "DELETE" });
}

// ---------- Contacto ----------

// Envía un mensaje desde la página Contacto (público).
export function apiEnviarContacto(datos) {
  return solicitar("/contacto", { metodo: "POST", cuerpo: datos });
}

// Mensajes recibidos, del más nuevo al más antiguo (solo ADMIN).
export function apiMensajes() {
  return solicitar("/contacto");
}

export function apiMarcarMensaje(id, leido) {
  return solicitar(`/contacto/${id}?leido=${leido}`, { metodo: "PATCH" });
}

export function apiEliminarMensaje(id) {
  return solicitar(`/contacto/${id}`, { metodo: "DELETE" });
}
