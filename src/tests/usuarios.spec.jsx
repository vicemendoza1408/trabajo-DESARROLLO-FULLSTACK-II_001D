import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import FormularioUsuario from "../components/FormularioUsuario.jsx";
import { AuthProvider } from "../context/AuthContext.jsx";
import PaginaAdminUsuarioFormulario from "../pages/PaginaAdminUsuarioFormulario.jsx";
import PaginaAdminUsuarios from "../pages/PaginaAdminUsuarios.jsx";
import PaginaMisCompras from "../pages/PaginaMisCompras.jsx";
import PaginaRegistro from "../pages/PaginaRegistro.jsx";
import { CLAVE_TOKEN } from "../utils/constantes.js";
import { BOLETA, USUARIO_ADMIN, USUARIO_CLIENTE, esperarHasta, fallo, llamadasA, ok, simularApi } from "./ayudas.js";

const USUARIOS = [
  { ...USUARIO_ADMIN, run: "111111111", apellidos: "Fuma", region: "Valparaíso", comuna: "Valparaíso" },
  { ...USUARIO_CLIENTE, correo: "cliente@gmail.com", run: "123456785", apellidos: "Demo", region: "Valparaíso", comuna: "Viña del Mar" },
];

// Busca un campo por el comienzo de su etiqueta (los obligatorios terminan con "*").
function campo(etiqueta) {
  return screen.getByLabelText(new RegExp(`^${etiqueta}`));
}

// Escribe en un campo por su etiqueta.
function escribir(etiqueta, valor) {
  fireEvent.change(campo(etiqueta), { target: { value: valor } });
}

// Completa el formulario de usuario con datos válidos.
function completarFormulario({ conConfirmacion = true, conRol = false } = {}) {
  escribir("RUN", "12.345.678-5");
  escribir("Correo", "Ana@Gmail.com");
  escribir("Nombre", "Ana");
  escribir("Apellidos", "Pérez");
  escribir("Contraseña", "clave1");
  if (conConfirmacion) {
    escribir("Repite la contraseña", "clave1");
  }
  escribir("Región", "Valparaíso");
  escribir("Comuna", "Viña del Mar");
  escribir("Dirección", "Av. Libertad 100");
  if (conRol) {
    escribir("Tipo de usuario", "VENDEDOR");
  }
}

describe("FormularioUsuario", () => {
  // Validación en tiempo real: el error aparece al salir del campo, antes de enviar.
  it("muestra el error de un campo apenas el usuario sale de él", () => {
    render(<FormularioUsuario onGuardar={() => {}} />);

    escribir("RUN", "123");
    expect(screen.queryByText(/El RUN no es válido/)).toBeNull();
    fireEvent.blur(campo("RUN"));

    expect(screen.getByText(/El RUN no es válido/)).toBeTruthy();
    expect(campo("RUN").className).toContain("is-invalid");
  });

  it("marca en verde un campo correcto después de revisarlo", () => {
    render(<FormularioUsuario onGuardar={() => {}} />);

    escribir("Correo", "ana@duoc.cl");
    fireEvent.blur(campo("Correo"));

    expect(campo("Correo").className).toContain("is-valid");
  });

  it("no guarda y muestra todos los errores al enviar vacío", () => {
    const espia = jasmine.createSpy("onGuardar");
    render(<FormularioUsuario onGuardar={espia} textoBoton="Crear cuenta" />);

    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(espia).not.toHaveBeenCalled();
    expect(screen.getByText("Ingresa el RUN.")).toBeTruthy();
    expect(screen.getByText("Selecciona una región.")).toBeTruthy();
  });

  // Estado dependiente: al cambiar la región se limpia la comuna y cambian las opciones.
  it("la comuna depende de la región elegida", () => {
    render(<FormularioUsuario onGuardar={() => {}} />);
    const comuna = campo("Comuna");
    expect(comuna.disabled).toBeTrue();

    escribir("Región", "Valparaíso");
    escribir("Comuna", "Viña del Mar");
    expect(comuna.value).toBe("Viña del Mar");

    escribir("Región", "Región de Ñuble");
    expect(comuna.value).toBe("");
    expect(screen.queryByRole("option", { name: "Viña del Mar" })).toBeNull();
  });

  it("entrega los datos normalizados al guardar", () => {
    const espia = jasmine.createSpy("onGuardar");
    render(<FormularioUsuario onGuardar={espia} textoBoton="Crear cuenta" />);

    completarFormulario();
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    const datos = espia.calls.mostRecent().args[0];
    expect(datos.run).toBe("123456785");
    expect(datos.correo).toBe("ana@gmail.com");
    expect(datos.fechaNacimiento).toBeNull();
    expect(datos.rol).toBeUndefined();
  });

  it("en modo admin pide el tipo de usuario y no la confirmación", () => {
    const espia = jasmine.createSpy("onGuardar");
    render(<FormularioUsuario modo="admin" onGuardar={espia} textoBoton="Guardar usuario" />);

    expect(screen.queryByLabelText(/^Repite la contraseña/)).toBeNull();
    completarFormulario({ conConfirmacion: false, conRol: true });
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(espia.calls.mostRecent().args[0].rol).toBe("VENDEDOR");
  });

  it("muestra junto al campo el error que devuelve el backend", () => {
    render(<FormularioUsuario onGuardar={() => {}} erroresServidor={{ correo: "Ya existe un usuario con ese correo." }} />);

    expect(screen.getByText("Ya existe un usuario con ese correo.")).toBeTruthy();
  });
});

describe("PaginaRegistro", () => {
  beforeEach(() => window.localStorage.clear());

  function renderizar() {
    return render(
      <MemoryRouter initialEntries={["/registro"]}>
        <AuthProvider>
          <Routes>
            <Route path="/registro" element={<PaginaRegistro />} />
            <Route path="/" element={<p>Portada</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
  }

  it("registra al cliente, guarda el token y vuelve a la portada", async () => {
    const espia = simularApi({ "POST /auth/registro": ok({ token: "token-nuevo", usuario: USUARIO_CLIENTE }, 201) });
    renderizar();

    completarFormulario();
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("Portada")).toBeTruthy();
    expect(window.localStorage.getItem(CLAVE_TOKEN)).toBe("token-nuevo");
    expect(llamadasA(espia, "POST /auth/registro")[0].cuerpo.correo).toBe("ana@gmail.com");
  });

  it("muestra el error del backend si el correo ya existe", async () => {
    simularApi({ "POST /auth/registro": fallo(400, "Datos inválidos", { correo: "Ya existe un usuario con ese correo." }) });
    renderizar();

    completarFormulario();
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("Ya existe un usuario con ese correo.")).toBeTruthy();
    expect(window.localStorage.getItem(CLAVE_TOKEN)).toBeNull();
  });
});

describe("mantenedor de usuarios (admin)", () => {
  beforeEach(() => window.localStorage.clear());

  function renderizarEn(ruta, respuestas) {
    window.localStorage.setItem(CLAVE_TOKEN, "token-admin");
    const espia = simularApi({ "GET /auth/me": ok(USUARIO_ADMIN), ...respuestas });
    render(
      <MemoryRouter initialEntries={[ruta]}>
        <AuthProvider>
          <Routes>
            <Route path="/admin/usuarios" element={<PaginaAdminUsuarios />} />
            <Route path="/admin/usuarios/nuevo" element={<PaginaAdminUsuarioFormulario />} />
            <Route path="/admin/usuarios/:id/editar" element={<PaginaAdminUsuarioFormulario />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );
    return espia;
  }

  it("lista los usuarios con su tipo y no permite eliminarse a sí mismo", async () => {
    renderizarEn("/admin/usuarios", { "GET /usuarios": ok(USUARIOS) });

    expect(await screen.findByText("123456785")).toBeTruthy();
    expect(screen.getByText("Administrador")).toBeTruthy();
    await esperarHasta(() => screen.getAllByRole("button", { name: "Eliminar" }).length === 1);
  });

  it("elimina un usuario después de confirmar y recarga la lista", async () => {
    spyOn(window, "confirm").and.returnValue(true);
    const espia = renderizarEn("/admin/usuarios", {
      "GET /usuarios": ok(USUARIOS),
      "DELETE /usuarios/1": ok(undefined, 204),
    });
    await esperarHasta(() => screen.queryAllByRole("button", { name: "Eliminar" }).length === 1);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    await esperarHasta(() => llamadasA(espia, "GET /usuarios").length === 2);
    expect(llamadasA(espia, "DELETE /usuarios/1").length).toBe(1);
  });

  it("muestra el aviso si el backend no deja eliminar", async () => {
    spyOn(window, "confirm").and.returnValue(true);
    renderizarEn("/admin/usuarios", {
      "GET /usuarios": ok(USUARIOS),
      "DELETE /usuarios/1": fallo(400, "No se puede eliminar el usuario porque tiene compras registradas."),
    });
    await esperarHasta(() => screen.queryAllByRole("button", { name: "Eliminar" }).length === 1);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(await screen.findByText(/tiene compras registradas/)).toBeTruthy();
  });

  it("no elimina si el administrador cancela", async () => {
    spyOn(window, "confirm").and.returnValue(false);
    const espia = renderizarEn("/admin/usuarios", { "GET /usuarios": ok(USUARIOS) });
    await esperarHasta(() => screen.queryAllByRole("button", { name: "Eliminar" }).length === 1);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(llamadasA(espia, "DELETE /usuarios/1").length).toBe(0);
  });

  it("crea un usuario nuevo con su tipo", async () => {
    const espia = renderizarEn("/admin/usuarios/nuevo", {
      "POST /usuarios": ok(USUARIOS[1], 201),
      "GET /usuarios": ok(USUARIOS),
    });

    await screen.findByLabelText(/^RUN/);
    completarFormulario({ conConfirmacion: false, conRol: true });
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));

    await esperarHasta(() => llamadasA(espia, "POST /usuarios").length === 1);
    expect(llamadasA(espia, "POST /usuarios")[0].cuerpo.rol).toBe("VENDEDOR");
    expect(await screen.findByText("Usuarios")).toBeTruthy();
  });

  it("edita un usuario existente con los datos cargados", async () => {
    const espia = renderizarEn("/admin/usuarios/1/editar", {
      "GET /usuarios/1": ok({ ...USUARIOS[1], rol: "CLIENTE" }),
      "PUT /usuarios/1": fallo(400, "Datos inválidos", { correo: "Ya existe un usuario con ese correo." }),
    });

    expect(await screen.findByDisplayValue("123456785")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(await screen.findByText("Ya existe un usuario con ese correo.")).toBeTruthy();
    expect(llamadasA(espia, "PUT /usuarios/1")[0].cuerpo.contrasena).toBe("");
  });

  it("muestra 'no encontrado' para un usuario inexistente", async () => {
    renderizarEn("/admin/usuarios/99/editar", { "GET /usuarios/99": fallo(404, "No existe el usuario 99.") });

    expect(await screen.findByText("Usuario no encontrado")).toBeTruthy();
  });
});

describe("PaginaMisCompras", () => {
  function renderizar(boletas) {
    simularApi({ "GET /boletas/mias": ok(boletas) });
    render(
      <MemoryRouter>
        <PaginaMisCompras />
      </MemoryRouter>
    );
  }

  it("muestra las compras del usuario", async () => {
    renderizar([BOLETA]);
    expect(await screen.findByText(/Boleta N.º 5/)).toBeTruthy();
  });

  it("avisa cuando todavía no hay compras", async () => {
    renderizar([]);
    expect(await screen.findByText(/Todavía no tienes compras/)).toBeTruthy();
  });
});
