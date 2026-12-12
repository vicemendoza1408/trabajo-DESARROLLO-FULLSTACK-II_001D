import { useState } from "react";
import CampoFormulario from "./CampoFormulario.jsx";
import { validarProducto } from "../utils/validaciones.js";

// Imagen que se asigna a los productos nuevos (todavía no hay carga de imágenes).
const IMAGEN_POR_DEFECTO = "/img/placeholder.svg";

// Valores iniciales: vacíos para crear, o los datos del producto para editar.
function valoresIniciales(producto) {
  if (!producto) {
    return {
      codigo: "", nombre: "", descripcion: "", precio: "", stock: "", stockCritico: "",
      descuentoPorcentaje: "0", idCategoria: "",
    };
  }
  return {
    codigo: producto.codigo ?? "",
    nombre: producto.nombre,
    descripcion: producto.descripcion ?? "",
    stock: String(producto.stock ?? 0),
    stockCritico: producto.stockCritico === null || producto.stockCritico === undefined ? "" : String(producto.stockCritico),
    precio: String(producto.precio),
    descuentoPorcentaje: String(producto.descuentoPorcentaje),
    idCategoria: producto.idCategoria,
  };
}

// Formulario para crear o editar un producto. Valida antes de entregar los datos.
// Props:
//   productoInicial: producto a editar, o null para crear uno nuevo.
//   categorias: lista de categorías disponibles.
//   onGuardar: se llama con el producto ya normalizado (números como número).
//   erroresServidor: errores por campo que devolvió el backend (por ejemplo { precio: "..." }).
export default function FormularioProducto({ productoInicial = null, categorias, onGuardar, erroresServidor = {} }) {
  const [campos, setCampos] = useState(() => valoresIniciales(productoInicial));
  const [erroresLocales, setErrores] = useState({});
  // Primero se muestran los errores de la validación local y, si no hay, los que respondió el backend.
  const errores = { ...erroresServidor, ...erroresLocales };

  function actualizarCampo(campo, valor) {
    setCampos((anteriores) => ({ ...anteriores, [campo]: valor }));
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    const erroresEncontrados = validarProducto(campos, categorias);
    setErrores(erroresEncontrados);

    if (Object.keys(erroresEncontrados).length > 0) {
      return;
    }

    onGuardar({
      codigo: campos.codigo.trim().toUpperCase(),
      nombre: campos.nombre.trim(),
      descripcion: campos.descripcion.trim(),
      precio: Number(campos.precio),
      stock: Number(campos.stock),
      stockCritico: campos.stockCritico === "" ? null : Number(campos.stockCritico), // vacío = sin alerta
      descuentoPorcentaje: Number(campos.descuentoPorcentaje || 0), // descuento vacío = 0
      idCategoria: campos.idCategoria,
      imagen: productoInicial ? productoInicial.imagen : IMAGEN_POR_DEFECTO,
    });
  }

  return (
    <form onSubmit={manejarEnvio} noValidate>
      <CampoFormulario etiqueta="Código" nombre="codigo" valor={campos.codigo} error={errores.codigo}
        onCambiar={(valor) => actualizarCampo("codigo", valor)} ayuda="Mínimo 3 caracteres. Ejemplo: PLR-003." />
      <CampoFormulario etiqueta="Nombre" nombre="nombre" valor={campos.nombre} error={errores.nombre} maxLength={100}
        onCambiar={(valor) => actualizarCampo("nombre", valor)} />
      <CampoFormulario etiqueta="Descripción" nombre="descripcion" valor={campos.descripcion} error={errores.descripcion}
        maxLength={500} onCambiar={(valor) => actualizarCampo("descripcion", valor)} ayuda="Opcional, máximo 500 caracteres." />
      <CampoFormulario etiqueta="Precio (CLP)" nombre="precio" tipo="number" valor={campos.precio}
        error={errores.precio} onCambiar={(valor) => actualizarCampo("precio", valor)} ayuda="0 = producto gratis." />
      <div className="row">
        <div className="col-sm-6">
          <CampoFormulario etiqueta="Stock" nombre="stock" tipo="number" valor={campos.stock} error={errores.stock}
            onCambiar={(valor) => actualizarCampo("stock", valor)} />
        </div>
        <div className="col-sm-6">
          <CampoFormulario etiqueta="Stock crítico" nombre="stockCritico" tipo="number" valor={campos.stockCritico}
            error={errores.stockCritico} onCambiar={(valor) => actualizarCampo("stockCritico", valor)}
            ayuda="Opcional: avisa cuando el stock llegue a este número." />
        </div>
      </div>
      <CampoFormulario etiqueta="Descuento (%)" nombre="descuentoPorcentaje" tipo="number"
        valor={campos.descuentoPorcentaje} error={errores.descuentoPorcentaje}
        onCambiar={(valor) => actualizarCampo("descuentoPorcentaje", valor)} />

      <div className="mb-3">
        <label htmlFor="idCategoria" className="form-label">Categoría</label>
        <select id="idCategoria" className={errores.idCategoria ? "form-select is-invalid" : "form-select"}
          value={campos.idCategoria} onChange={(evento) => actualizarCampo("idCategoria", evento.target.value)}>
          <option value="">Selecciona una categoría</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
          ))}
        </select>
        {errores.idCategoria && <div className="invalid-feedback d-block">{errores.idCategoria}</div>}
      </div>

      <button type="submit" className="btn btn-dark">Guardar producto</button>
    </form>
  );
}
