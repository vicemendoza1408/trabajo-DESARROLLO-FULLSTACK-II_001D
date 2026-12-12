// Muestra una fecha del backend (por ejemplo "2026-11-21T23:05:10") en formato chileno: "21-11-2026, 23:05".
export function formatearFecha(fechaIso) {
  return new Date(fechaIso).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
}

// Fecha de un artículo ("2026-11-02") en formato largo: "2 de noviembre de 2026".
// Se agrega la hora 12:00 para que la zona horaria no cambie el día.
export function formatearFechaLarga(fecha) {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });
}
