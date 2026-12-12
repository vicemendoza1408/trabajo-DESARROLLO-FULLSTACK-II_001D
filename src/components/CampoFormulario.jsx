// Campo de formulario reutilizable: etiqueta, input, sugerencia y mensaje de error de Bootstrap.
// Props:
//   etiqueta: texto de la etiqueta.
//   nombre: nombre e id del campo (la etiqueta apunta a él).
//   tipo: "text", "email", "password", etc.
//   valor: valor actual.
//   error: mensaje de error, o vacío si el campo es válido.
//   onCambiar: se llama con el nuevo texto cada vez que el usuario escribe.
//   Opcionales:
//   ayuda: sugerencia que se muestra bajo el campo mientras no hay error (por ejemplo el formato esperado).
//   valido: true para marcar el campo en verde (ya se revisó y está correcto).
//   onSalir: se llama cuando el campo pierde el foco (sirve para validar en tiempo real).
//   maxLength, autoComplete, placeholder, requerido: atributos HTML del input.
export default function CampoFormulario({
  etiqueta,
  nombre,
  tipo = "text",
  valor,
  error = "",
  onCambiar,
  ayuda = "",
  valido = false,
  onSalir,
  maxLength,
  autoComplete,
  placeholder,
  requerido = false,
}) {
  let claseInput = "form-control";
  if (error) {
    claseInput += " is-invalid";
  } else if (valido) {
    claseInput += " is-valid";
  }
  const idAyuda = `${nombre}-ayuda`;

  return (
    <div className="mb-3">
      <label htmlFor={nombre} className="form-label">
        {etiqueta}
        {requerido && <span className="text-danger" aria-hidden="true"> *</span>}
      </label>
      <input
        id={nombre}
        name={nombre}
        type={tipo}
        className={claseInput}
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        onBlur={onSalir}
        maxLength={maxLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={requerido}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={ayuda ? idAyuda : undefined}
      />
      {error && <div className="invalid-feedback">{error}</div>}
      {ayuda && !error && <div id={idAyuda} className="form-text">{ayuda}</div>}
    </div>
  );
}
