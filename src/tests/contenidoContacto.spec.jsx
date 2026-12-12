import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import FormularioContacto from "../components/FormularioContacto.jsx";
import PieDePagina from "../components/PieDePagina.jsx";
import PaginaAdminMensajes from "../pages/PaginaAdminMensajes.jsx";
import PaginaBlog from "../pages/PaginaBlog.jsx";
import PaginaBlogDetalle from "../pages/PaginaBlogDetalle.jsx";
import PaginaContacto from "../pages/PaginaContacto.jsx";
import PaginaNosotros from "../pages/PaginaNosotros.jsx";
import { ARTICULOS_BLOG, EQUIPO, ID_VIDEO_NOSOTROS, buscarArticulo } from "../utils/contenido.js";
import { formatearFechaLarga } from "../utils/fechas.js";
import { validarContacto } from "../utils/validaciones.js";
import { esperarHasta, fallo, llamadasA, ok, simularApi } from "./ayudas.js";

const MENSAJES = [
  { id: 1, nombre: "Ana", correo: "ana@gmail.com", comentario: "¿Tienen talla XL?", fecha: "2026-12-10T10:00:00", leido: false },
  { id: 2, nombre: "Luis", correo: null, comentario: "Gracias", fecha: "2026-12-09T10:00:00", leido: true },
];

function enRuta(ruta, patron, elemento) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={patron} element={elemento} />
      </Routes>
    </MemoryRouter>
  );
}

describe("validarContacto (reglas del enunciado)", () => {
  it("el correo es opcional y el comentario obligatorio", () => {
    expect(validarContacto({ nombre: "Ana", correo: "", comentario: "Hola" })).toEqual({});
    expect(Object.keys(validarContacto({}))).toEqual(["nombre", "comentario"]);
  });

  it("aplica los largos máximos y los dominios permitidos", () => {
    const errores = validarContacto({ nombre: "a".repeat(101), correo: "a@yahoo.com", comentario: "b".repeat(501) });
    expect(Object.keys(errores).length).toBe(3);
  });
});

describe("contenido de la tienda", () => {
  it("tiene al menos 2 artículos de blog y se buscan por id", () => {
    expect(ARTICULOS_BLOG.length).toBeGreaterThanOrEqual(2);
    expect(buscarArticulo(ARTICULOS_BLOG[0].id).titulo).toBe(ARTICULOS_BLOG[0].titulo);
    expect(buscarArticulo("no-existe")).toBeNull();
  });

  it("formatea la fecha larga en español", () => {
    expect(formatearFechaLarga("2026-11-02")).toContain("noviembre");
  });
});

describe("PaginaNosotros", () => {
  it("muestra el video embebido y a los integrantes del equipo", () => {
    render(<PaginaNosotros />);

    const video = screen.getByTitle("Video: cómo se estampa una polera con serigrafía");
    expect(video.getAttribute("src")).toContain(ID_VIDEO_NOSOTROS);
    EQUIPO.forEach((integrante) => expect(screen.getByText(integrante.nombre)).toBeTruthy());
  });
});

describe("Blog", () => {
  it("lista los artículos con su imagen, título y resumen", () => {
    render(<MemoryRouter><PaginaBlog /></MemoryRouter>);

    expect(screen.getAllByRole("article").length).toBe(ARTICULOS_BLOG.length);
    expect(screen.getAllByRole("link", { name: "Leer más" })[0].getAttribute("href")).toBe(`/blog/${ARTICULOS_BLOG[0].id}`);
  });

  it("muestra el detalle de un artículo", () => {
    const articulo = ARTICULOS_BLOG[1];
    enRuta(`/blog/${articulo.id}`, "/blog/:id", <PaginaBlogDetalle />);

    expect(screen.getByRole("heading", { name: articulo.titulo })).toBeTruthy();
    expect(screen.getByText(articulo.contenido[0])).toBeTruthy();
  });

  it("avisa cuando el artículo no existe", () => {
    enRuta("/blog/otro", "/blog/:id", <PaginaBlogDetalle />);

    expect(screen.getByRole("heading", { name: "Artículo no encontrado" })).toBeTruthy();
  });
});

describe("FormularioContacto", () => {
  it("valida al salir del campo y cuenta los caracteres del comentario", () => {
    render(<FormularioContacto onEnviar={() => Promise.resolve()} />);

    fireEvent.change(screen.getByLabelText(/^Correo/), { target: { value: "ana@yahoo.com" } });
    fireEvent.blur(screen.getByLabelText(/^Correo/));
    fireEvent.change(screen.getByLabelText(/^Comentario/), { target: { value: "Hola" } });

    expect(screen.getByText(/Usa un correo @duoc.cl/)).toBeTruthy();
    expect(screen.getByText("4/500 caracteres")).toBeTruthy();
  });

  it("no envía con errores", () => {
    const espia = jasmine.createSpy("onEnviar");
    render(<FormularioContacto onEnviar={espia} />);

    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(espia).not.toHaveBeenCalled();
    expect(screen.getByText("Ingresa tu nombre.")).toBeTruthy();
    expect(screen.getByText("Escribe tu comentario.")).toBeTruthy();
  });
});

describe("PaginaContacto", () => {
  function llenarYEnviar() {
    fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: " Ana " } });
    fireEvent.change(screen.getByLabelText(/^Correo/), { target: { value: "Ana@Gmail.com" } });
    fireEvent.change(screen.getByLabelText(/^Comentario/), { target: { value: "¿Tienen talla XL?" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
  }

  it("envía el mensaje al backend, avisa y limpia el formulario", async () => {
    const espia = simularApi({ "POST /contacto": ok({ id: 1 }, 201) });
    render(<PaginaContacto />);

    llenarYEnviar();

    expect((await screen.findByRole("alert")).textContent).toContain("Recibimos tu mensaje");
    expect(llamadasA(espia, "POST /contacto")[0].cuerpo).toEqual({
      nombre: "Ana", correo: "ana@gmail.com", comentario: "¿Tienen talla XL?",
    });
    expect(screen.getByLabelText(/^Nombre/).value).toBe("");
  });

  it("muestra el error del backend y conserva lo escrito", async () => {
    simularApi({ "POST /contacto": fallo(400, "Datos inválidos.", { comentario: "Comentario no permitido." }) });
    render(<PaginaContacto />);

    llenarYEnviar();

    expect(await screen.findByText("Comentario no permitido.")).toBeTruthy();
    expect(screen.getByLabelText(/^Nombre/).value).toBe(" Ana ");
  });

  it("muestra el mapa de la tienda", () => {
    render(<PaginaContacto />);
    expect(screen.getByTitle("Mapa de la tienda Fuma")).toBeTruthy();
  });
});

describe("PaginaAdminMensajes", () => {
  it("lista los mensajes y cuenta los no leídos", async () => {
    simularApi({ "GET /contacto": ok(MENSAJES) });
    render(<PaginaAdminMensajes />);

    expect(await screen.findByText("¿Tienen talla XL?")).toBeTruthy();
    expect(screen.getByText("1 sin leer")).toBeTruthy();
    expect(screen.getByText("Nuevo")).toBeTruthy();
  });

  it("marca como leído y recarga la lista", async () => {
    const espia = simularApi({
      "GET /contacto": ok(MENSAJES),
      "PATCH /contacto/1?leido=true": ok({ ...MENSAJES[0], leido: true }),
    });
    render(<PaginaAdminMensajes />);

    fireEvent.click(await screen.findByRole("button", { name: "Marcar como leído" }));

    await esperarHasta(() => llamadasA(espia, "GET /contacto").length === 2);
    expect(llamadasA(espia, "PATCH /contacto/1?leido=true").length).toBe(1);
  });

  it("elimina un mensaje solo si se confirma y muestra errores del backend", async () => {
    spyOn(window, "confirm").and.returnValues(false, true);
    const espia = simularApi({
      "GET /contacto": ok(MENSAJES),
      "DELETE /contacto/2": fallo(404, "No existe el mensaje 2."),
    });
    render(<PaginaAdminMensajes />);
    await screen.findByText("Gracias");

    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[1]);
    expect(llamadasA(espia, "DELETE /contacto/2").length).toBe(0);

    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[1]);
    expect(await screen.findByText("No existe el mensaje 2.")).toBeTruthy();
  });

  it("avisa cuando no hay mensajes", async () => {
    simularApi({ "GET /contacto": ok([]) });
    render(<PaginaAdminMensajes />);
    expect(await screen.findByText("Todavía no llegan mensajes.")).toBeTruthy();
  });
});

describe("PieDePagina", () => {
  it("enlaza Nosotros, Blog y Contacto", () => {
    render(<MemoryRouter><PieDePagina /></MemoryRouter>);
    for (const nombre of ["Nosotros", "Blog", "Contacto"]) {
      expect(screen.getByRole("link", { name: nombre })).toBeTruthy();
    }
  });
});
