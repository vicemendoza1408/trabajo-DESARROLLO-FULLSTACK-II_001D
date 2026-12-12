import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CarritoProvider, useCarrito } from "../context/CarritoContext.jsx";
import PaginaInicio from "../pages/PaginaInicio.jsx";
import { PRODUCTOS, fallo, ok, simularApi } from "./ayudas.js";

// Muestra la cantidad del carrito para comprobar que "Agregar" funciona desde la portada.
function CantidadCarrito() {
  const { cantidadTotal } = useCarrito();
  return <p>En el carrito: {cantidadTotal}</p>;
}

function renderizar(estado) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: "/", state: estado }]}>
      <CarritoProvider>
        <PaginaInicio />
        <CantidadCarrito />
      </CarritoProvider>
    </MemoryRouter>
  );
}

// Portada: nombre e imagen de la tienda, productos destacados y mensaje de bienvenida.
describe("PaginaInicio", () => {
  beforeEach(() => window.localStorage.clear());

  it("muestra el nombre y la imagen de la tienda", () => {
    simularApi({ "GET /productos": ok(PRODUCTOS) });
    renderizar();

    expect(screen.getByRole("heading", { name: "Fuma" })).toBeTruthy();
    expect(screen.getByAltText("Polera estampada de la colección Fuma")).toBeTruthy();
  });

  it("muestra como máximo 4 productos destacados y permite agregarlos al carrito", async () => {
    simularApi({ "GET /productos": ok([...PRODUCTOS, { ...PRODUCTOS[0], id: 9, nombre: "Quinto" }]) });
    renderizar();

    expect(await screen.findByText("Polerón negro")).toBeTruthy();
    expect(screen.queryByText("Quinto")).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Agregar" })[0]);
    expect(screen.getByText("En el carrito: 1")).toBeTruthy();
  });

  it("muestra el mensaje que llega de otra página (por ejemplo, después de registrarse)", () => {
    simularApi({ "GET /productos": ok([]) });
    renderizar({ mensaje: "¡Bienvenido a Fuma!" });

    expect(screen.getByRole("alert").textContent).toBe("¡Bienvenido a Fuma!");
  });

  it("muestra un aviso si no se pueden cargar los productos", async () => {
    simularApi({ "GET /productos": fallo(500, "Error del servidor.") });
    renderizar();

    expect((await screen.findByRole("alert")).textContent).toBe("Error del servidor.");
  });
});
