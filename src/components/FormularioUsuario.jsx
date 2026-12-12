import { useState } from "react";
import CampoFormulario from "./CampoFormulario.jsx";
import CampoSelect from "./CampoSelect.jsx";
import { REGIONES, comunasDeRegion } from "../utils/regiones.js";
import { normalizarRun, validarUsuario } from "../utils/validaciones.js";

// Tipos de usuario que puede elegir el administrador.
const OPCIONES_ROL = [
  { valor: "ADMIN", texto: "Administrador" },
  { valor: "VENDEDOR", texto: "Vendedor" },
  { valor: "CLIENTE", texto: "Cliente" },
];

const OPCIONES_REGION = REGIONES.map((region) => ({ valor: region.nombre, texto: region.nombre }));

function valoresIniciales(usuario) {
  return {
    run: usuario?.run ?? "",
    nombre: usuario?.nombre ?? "",
    apellidos: usuario?.apellidos ?? "",
    correo: usuario?.correo ?? "",
    contrasena: "",
    confirmacion: "",
    telefono: usuario?.telefono ?? "",
    fechaNacimiento: usuario?.fechaNacimiento ?? "",
    region: usuario?.region ?? "",
    comuna: usuario?.comuna ?? "",
    direccion: usuario?.direccion ?? "",
    rol: usuario?.rol ?? "",
  };
}

// Formulario de usuario. Lo usan el registro de la tienda y el mantenedor del administrador.
// Valida en tiempo real: cada campo muestra su error en cuanto el usuario sale de él (y todos al enviar).
// Props:
//   modo: "registro" (pide confirmar la contraseña, sin tipo de usuario) o "admin" (con tipo de usuario).
//   usuarioInicial: usuario a editar, o null para crear uno nuevo.
//   onGuardar: recibe los datos ya normalizados (RUN sin puntos, correo en minúscula...).
//   erroresServidor: errores por campo que devolvió el backend (por ejemplo { correo: "Ya existe..." }).
//   textoBoton: texto del botón de envío.
export default function FormularioUsuario({
  modo = "registro",
  usuarioInicial = null,
  onGuardar,
  erroresServidor = {},
  textoBoton = "Guardar",
}) {
  const esAdmin = modo === "admin";
  const esNuevo = usuarioInicial === null;
  const opcionesValidacion = { esNuevo, conRol: esAdmin, conConfirmacion: !esAdmin };

  const [campos, setCampos] = useState(() => valoresIniciales(usuarioInicial));
  // Campos que el usuario ya visitó: solo esos muestran su error (no se muestran errores antes de escribir).
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);

  const erroresLocales = validarUsuario(campos, opcionesValidacion);

  // Error visible de un campo: el local si ya se tocó (o se intentó enviar); si no, el del servidor.
  function errorDe(campo) {
    if ((tocados[campo] || enviado) && erroresLocales[campo]) {
      return erroresLocales[campo];
    }
    return erroresServidor[campo] ?? "";
  }

  // Verde cuando el campo ya se revisó y no tiene error.
  function esValido(campo) {
    return Boolean(tocados[campo]) && !errorDe(campo) && campos[campo] !== "";
  }

  function actualizar(campo, valor) {
    setCampos((anteriores) => {
      const nuevos = { ...anteriores, [campo]: valor };
      // Al cambiar de región, la comuna elegida ya no corresponde: se limpia.
      if (campo === "region") {
        nuevos.comuna = "";
      }
      return nuevos;
    });
  }

  function marcarTocado(campo) {
    setTocados((anteriores) => ({ ...anteriores, [campo]: true }));
  }

  // Props comunes de cada campo de texto.
  function propiedadesCampo(campo) {
    return {
      nombre: campo,
      valor: campos[campo],
      error: errorDe(campo),
      valido: esValido(campo),
      onCambiar: (valor) => actualizar(campo, valor),
      onSalir: () => marcarTocado(campo),
    };
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    setEnviado(true);
    if (Object.keys(erroresLocales).length > 0) {
      return;
    }

    const datos = {
      run: normalizarRun(campos.run),
      nombre: campos.nombre.trim(),
      apellidos: campos.apellidos.trim(),
      correo: campos.correo.trim().toLowerCase(),
      contrasena: campos.contrasena,
      telefono: campos.telefono.replace(/\s/g, ""),
      fechaNacimiento: campos.fechaNacimiento === "" ? null : campos.fechaNacimiento,
      region: campos.region,
      comuna: campos.comuna,
      direccion: campos.direccion.trim(),
    };
    if (esAdmin) {
      datos.rol = campos.rol;
    }
    onGuardar(datos);
  }

  const opcionesComuna = comunasDeRegion(campos.region).map((comuna) => ({ valor: comuna.nombre, texto: comuna.nombre }));

  return (
    <form onSubmit={manejarEnvio} noValidate>
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario etiqueta="RUN" {...propiedadesCampo("run")} requerido maxLength={12}
            placeholder="12345678K" ayuda="Sin puntos ni guion. Ejemplo: 12345678K." />
        </div>
        <div className="col-md-6">
          <CampoFormulario etiqueta="Correo" tipo="email" {...propiedadesCampo("correo")} requerido maxLength={100}
            autoComplete="email" placeholder="nombre@gmail.com" ayuda="Solo @duoc.cl, @profesor.duoc.cl o @gmail.com." />
        </div>
        <div className="col-md-6">
          <CampoFormulario etiqueta="Nombre" {...propiedadesCampo("nombre")} requerido maxLength={50} autoComplete="given-name" />
        </div>
        <div className="col-md-6">
          <CampoFormulario etiqueta="Apellidos" {...propiedadesCampo("apellidos")} requerido maxLength={100}
            autoComplete="family-name" />
        </div>
        <div className="col-md-6">
          <CampoFormulario etiqueta={esNuevo ? "Contraseña" : "Contraseña nueva (opcional)"} tipo="password"
            {...propiedadesCampo("contrasena")} requerido={esNuevo} maxLength={10} autoComplete="new-password"
            ayuda={esNuevo ? "Entre 4 y 10 caracteres." : "Déjala vacía para mantener la actual."} />
        </div>
        {!esAdmin && (
          <div className="col-md-6">
            <CampoFormulario etiqueta="Repite la contraseña" tipo="password" {...propiedadesCampo("confirmacion")}
              requerido maxLength={10} autoComplete="new-password" />
          </div>
        )}
        <div className="col-md-6">
          <CampoFormulario etiqueta="Teléfono (opcional)" tipo="tel" {...propiedadesCampo("telefono")} maxLength={11}
            autoComplete="tel" placeholder="912345678" />
        </div>
        <div className="col-md-6">
          <CampoFormulario etiqueta="Fecha de nacimiento (opcional)" tipo="date" {...propiedadesCampo("fechaNacimiento")}
            autoComplete="bday" />
        </div>
        <div className="col-md-6">
          <CampoSelect etiqueta="Región" nombre="region" valor={campos.region} opciones={OPCIONES_REGION}
            textoVacio="Selecciona una región" error={errorDe("region")} requerido
            onCambiar={(valor) => actualizar("region", valor)} onSalir={() => marcarTocado("region")} />
        </div>
        <div className="col-md-6">
          <CampoSelect etiqueta="Comuna" nombre="comuna" valor={campos.comuna} opciones={opcionesComuna}
            textoVacio={campos.region ? "Selecciona una comuna" : "Primero elige una región"} error={errorDe("comuna")}
            requerido deshabilitado={campos.region === ""}
            onCambiar={(valor) => actualizar("comuna", valor)} onSalir={() => marcarTocado("comuna")} />
        </div>
        <div className="col-12">
          <CampoFormulario etiqueta="Dirección" {...propiedadesCampo("direccion")} requerido maxLength={300}
            autoComplete="street-address" />
        </div>
        {esAdmin && (
          <div className="col-md-6">
            <CampoSelect etiqueta="Tipo de usuario" nombre="rol" valor={campos.rol} opciones={OPCIONES_ROL}
              textoVacio="Selecciona un tipo" error={errorDe("rol")} requerido
              onCambiar={(valor) => actualizar("rol", valor)} onSalir={() => marcarTocado("rol")} />
          </div>
        )}
      </div>
      <button type="submit" className="btn btn-dark">{textoBoton}</button>
    </form>
  );
}
