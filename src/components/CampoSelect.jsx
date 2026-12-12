// Lista desplegable con etiqueta y mensaje de error, con el mismo estilo que CampoFormulario.
// Props:
//   etiqueta, nombre, valor, error, onCambiar, onSalir, requerido: igual que en CampoFormulario.
//   opciones: arreglo de { valor, texto }.
//   textoVacio: texto de la primera opción (sin valor), por ejemplo "Selecciona una región".
//   deshabilitado: true para bloquear la lista (por ejemplo, comunas sin región elegida).
export default function CampoSelect({
  etiqueta,
  nombre,
  valor,
  opciones,
  textoVacio,
  error = "",
  onCambiar,
  onSalir,
  requerido = false,
  deshabilitado = false,
}) {
  return (
    <div className="mb-3">
      <label htmlFor={nombre} className="form-label">
        {etiqueta}
        {requerido && <span className="text-danger" aria-hidden="true"> *</span>}
      </label>
      <select
        id={nombre}
        name={nombre}
        className={error ? "form-select is-invalid" : "form-select"}
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        onBlur={onSalir}
        disabled={deshabilitado}
        aria-invalid={error ? "true" : undefined}
      >
        <option value="">{textoVacio}</option>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>
        ))}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
