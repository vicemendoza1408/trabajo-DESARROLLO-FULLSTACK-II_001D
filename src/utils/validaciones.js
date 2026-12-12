// Validaciones del formulario de checkout. Son funciones puras:
// reciben los datos y devuelven un objeto con los errores (vacío si todo está bien).
import { ENTREGA_DESPACHO } from "./constantes.js";

const EXPRESION_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // algo@dominio.ext, sin espacios
// Teléfono chileno de celular: 9 dígitos que empiezan con 9.
const EXPRESION_TELEFONO = /^9\d{8}$/;

export function validarDatosCheckout(datos) {
  const errores = {};

  if (!datos.nombre || datos.nombre.trim() === "") {
    errores.nombre = "Ingresa tu nombre.";
  }

  if (!EXPRESION_CORREO.test(datos.correo || "")) {
    errores.correo = "Ingresa un correo válido.";
  }

  if (!EXPRESION_TELEFONO.test((datos.telefono || "").replace(/\s/g, ""))) {
    errores.telefono = "Ingresa un celular de 9 dígitos que comience con 9.";
  }

  // La dirección solo es obligatoria cuando el pedido se despacha a domicilio.
  if (datos.opcionEntrega === ENTREGA_DESPACHO && (!datos.direccion || datos.direccion.trim() === "")) {
    errores.direccion = "Ingresa una dirección de despacho.";
  }

  // El número de tarjeta debe tener 16 dígitos (los espacios se ignoran).
  const numeroTarjeta = (datos.numeroTarjeta || "").replace(/\s/g, "");
  if (!/^\d{16}$/.test(numeroTarjeta)) {
    errores.numeroTarjeta = "Ingresa una tarjeta de 16 dígitos.";
  }

  return errores;
}

// Validación del formulario de producto del panel de administración (reglas del enunciado):
//   código obligatorio, mínimo 3 caracteres; nombre obligatorio, máximo 100; descripción opcional, máximo 500;
//   precio obligatorio, mínimo 0 (0 = producto gratis; en pesos chilenos no se usan decimales);
//   stock obligatorio, entero mayor o igual a 0; stock crítico opcional, entero mayor o igual a 0;
//   descuento entre 0 y 100; categoría obligatoria.
// Recibe los campos tal como los escribe el usuario (texto) y la lista de categorías válidas.
export function validarProducto(datos, categorias) {
  const errores = {};
  const texto = (campo) => String(datos[campo] ?? "").trim();
  const esEnteroNoNegativo = (valor) => valor !== "" && Number.isInteger(Number(valor)) && Number(valor) >= 0;

  if (texto("codigo").length < 3) {
    errores.codigo = "El código debe tener al menos 3 caracteres.";
  }

  if (texto("nombre") === "") {
    errores.nombre = "Ingresa el nombre del producto.";
  } else if (texto("nombre").length > 100) {
    errores.nombre = "El nombre puede tener como máximo 100 caracteres.";
  }

  if (texto("descripcion").length > 500) {
    errores.descripcion = "La descripción puede tener como máximo 500 caracteres.";
  }

  if (!esEnteroNoNegativo(texto("precio"))) {
    errores.precio = "El precio debe ser un número entero mayor o igual a 0.";
  }

  if (!esEnteroNoNegativo(texto("stock"))) {
    errores.stock = "El stock debe ser un número entero mayor o igual a 0.";
  }

  if (texto("stockCritico") !== "" && !esEnteroNoNegativo(texto("stockCritico"))) {
    errores.stockCritico = "El stock crítico debe ser un número entero mayor o igual a 0.";
  }

  // Si el descuento viene vacío, se considera 0.
  const descuento = Number(datos.descuentoPorcentaje || 0);
  if (!Number.isInteger(descuento) || descuento < 0 || descuento > 100) {
    errores.descuentoPorcentaje = "El descuento debe ser un número entero entre 0 y 100.";
  }

  if (!categorias.some((categoria) => categoria.id === datos.idCategoria)) {
    errores.idCategoria = "Selecciona una categoría.";
  }

  return errores;
}

// true si el producto tiene stock crítico definido y su stock llegó a ese número o menos.
export function tieneStockBajo(producto) {
  return producto.stockCritico !== null && producto.stockCritico !== undefined && producto.stock <= producto.stockCritico;
}

// ---------- Reglas del enunciado para usuarios (registro y mantenedor) ----------

// Solo se aceptan correos de estos dominios (registro, login, contacto y mantenedor de usuarios).
export const DOMINIOS_PERMITIDOS = ["@duoc.cl", "@profesor.duoc.cl", "@gmail.com"];
export const MENSAJE_CORREO = "Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com (máximo 100 caracteres).";

export function esCorreoPermitido(correo) {
  const limpio = (correo || "").trim().toLowerCase();
  if (limpio === "" || limpio.length > 100 || !/^[^\s@]+@[^\s@]+$/.test(limpio)) {
    return false;
  }
  return DOMINIOS_PERMITIDOS.some((dominio) => limpio.endsWith(dominio));
}

// Deja el RUN sin puntos, guion ni espacios y en mayúscula: "12.345.678-k" -> "12345678K".
export function normalizarRun(run) {
  return (run || "").replace(/[.\-\s]/g, "").toUpperCase();
}

// Calcula el dígito verificador con el módulo 11 (multiplicadores 2, 3, 4, 5, 6, 7, 2, 3...).
export function calcularDigitoVerificador(cuerpo) {
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resultado = 11 - (suma % 11);
  if (resultado === 11) {
    return "0";
  }
  if (resultado === 10) {
    return "K";
  }
  return String(resultado);
}

// RUN válido: entre 7 y 9 caracteres sin puntos ni guion y con el dígito verificador correcto.
export function esRunValido(run) {
  const limpio = normalizarRun(run);
  if (!/^\d{6,8}[\dK]$/.test(limpio)) {
    return false;
  }
  return calcularDigitoVerificador(limpio.slice(0, -1)) === limpio.slice(-1);
}

// Valida el formulario de usuario. Opciones:
//   esNuevo: al crear la contraseña es obligatoria; al editar puede quedar vacía (no se cambia).
//   conRol: el mantenedor del administrador pide el tipo de usuario; el registro no.
//   conConfirmacion: el registro pide repetir la contraseña.
export function validarUsuario(datos, { esNuevo = true, conRol = false, conConfirmacion = false } = {}) {
  const errores = {};
  const texto = (campo) => (datos[campo] || "").trim();

  if (texto("run") === "") {
    errores.run = "Ingresa el RUN.";
  } else if (!esRunValido(datos.run)) {
    errores.run = "El RUN no es válido. Escríbelo sin puntos ni guion, por ejemplo 12345678K.";
  }

  if (texto("nombre") === "") {
    errores.nombre = "Ingresa el nombre.";
  } else if (texto("nombre").length > 50) {
    errores.nombre = "El nombre puede tener como máximo 50 caracteres.";
  }

  if (texto("apellidos") === "") {
    errores.apellidos = "Ingresa los apellidos.";
  } else if (texto("apellidos").length > 100) {
    errores.apellidos = "Los apellidos pueden tener como máximo 100 caracteres.";
  }

  if (!esCorreoPermitido(datos.correo)) {
    errores.correo = MENSAJE_CORREO;
  }

  const contrasena = datos.contrasena || "";
  if (esNuevo && contrasena === "") {
    errores.contrasena = "Ingresa una contraseña.";
  } else if (contrasena !== "" && (contrasena.length < 4 || contrasena.length > 10)) {
    errores.contrasena = "La contraseña debe tener entre 4 y 10 caracteres.";
  }
  if (conConfirmacion && contrasena !== (datos.confirmacion || "")) {
    errores.confirmacion = "Las contraseñas no coinciden.";
  }

  if (texto("telefono") !== "" && !/^9\d{8}$/.test(texto("telefono").replace(/\s/g, ""))) {
    errores.telefono = "Ingresa un celular de 9 dígitos que comience con 9.";
  }

  // La fecha llega como "AAAA-MM-DD"; se compara como texto con la de hoy (mismo formato).
  const hoy = new Date().toISOString().slice(0, 10);
  if (texto("fechaNacimiento") !== "" && texto("fechaNacimiento") > hoy) {
    errores.fechaNacimiento = "La fecha de nacimiento no puede ser futura.";
  }

  if (texto("region") === "") {
    errores.region = "Selecciona una región.";
  }
  if (texto("comuna") === "") {
    errores.comuna = "Selecciona una comuna.";
  }

  if (texto("direccion") === "") {
    errores.direccion = "Ingresa la dirección.";
  } else if (texto("direccion").length > 300) {
    errores.direccion = "La dirección puede tener como máximo 300 caracteres.";
  }

  if (conRol && !["ADMIN", "VENDEDOR", "CLIENTE"].includes(datos.rol)) {
    errores.rol = "Selecciona un tipo de usuario.";
  }

  return errores;
}

// ---------- Inicio de sesión (reglas del enunciado) ----------
// Correo: obligatorio, máximo 100 y solo dominios permitidos. Contraseña: obligatoria, entre 4 y 10 caracteres.
export function validarLogin(correo, contrasena) {
  const errores = {};
  if ((correo || "").trim() === "") {
    errores.correo = "Ingresa tu correo.";
  } else if (!esCorreoPermitido(correo)) {
    errores.correo = MENSAJE_CORREO;
  }
  if ((contrasena || "") === "") {
    errores.contrasena = "Ingresa tu contraseña.";
  } else if (contrasena.length < 4 || contrasena.length > 10) {
    errores.contrasena = "La contraseña debe tener entre 4 y 10 caracteres.";
  }
  return errores;
}

// ---------- Contacto (reglas del enunciado) ----------
// Nombre: obligatorio, máximo 100. Correo: opcional, máximo 100 y dominio permitido. Comentario: obligatorio, máximo 500.
export const MAXIMO_COMENTARIO = 500;

export function validarContacto(datos) {
  const errores = {};
  const nombre = (datos.nombre || "").trim();
  const correo = (datos.correo || "").trim();
  const comentario = (datos.comentario || "").trim();

  if (nombre === "") {
    errores.nombre = "Ingresa tu nombre.";
  } else if (nombre.length > 100) {
    errores.nombre = "El nombre puede tener como máximo 100 caracteres.";
  }
  if (correo !== "" && !esCorreoPermitido(correo)) {
    errores.correo = MENSAJE_CORREO;
  }
  if (comentario === "") {
    errores.comentario = "Escribe tu comentario.";
  } else if (comentario.length > MAXIMO_COMENTARIO) {
    errores.comentario = `El comentario puede tener como máximo ${MAXIMO_COMENTARIO} caracteres.`;
  }
  return errores;
}
