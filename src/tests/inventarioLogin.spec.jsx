import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import LayoutAdmin from "../components/LayoutAdmin.jsx";
import PaginaAdminInicio from "../pages/PaginaAdminInicio.jsx";
import PaginaVendedorProductoDetalle from "../pages/PaginaVendedorProductoDetalle.jsx";
import { tieneStockBajo, validarLogin, validarProducto } from "../utils/validaciones.js";
import { BOLETA, CATEGORIAS, PRODUCTOS, USUARIO_ADMIN, USUARIO_CLIENTE, fallo, ok, simularApi } from "./ayudas.js";

function productoValido(cambios = {}) {
  return {
    codigo: "ACC-010", nombre: "Gorra", descripcion: "", precio: "0", stock: "5", stockCritico: "",
    descuentoPorcentaje: "0", idCategoria: "accesorios", ...cambios,
  };
}

describe("validarProducto (reglas del enunciado)", () => {
  it("acepta precio 0 (producto gratis) y stock crítico vacío", () => {
    expect(validarProducto(productoValido(), CATEGORIAS)).toEqual({});
  });

  it("rechaza código corto, textos largos, números negativos o con decimales", () => {
    const errores = validarProducto(
      productoValido({
        codigo: "AB",
        nombre: "x".repeat(101),
        descripcion: "y".repeat(501),
        precio: "-1",
        stock: "2.5",
        stockCritico: "-3",
        descuentoPorcentaje: "120",
        idCategoria: "otra",
      }),
      CATEGORIAS
    );
    expect(Object.keys(errores).sort()).toEqual(
      ["codigo", "descripcion", "descuentoPorcentaje", "idCategoria", "nombre", "precio", "stock", "stockCritico"].sort()
    );
  });

  it("el stock es obligatorio", () => {
    expect(validarProducto(productoValido({ stock: "" }), CATEGORIAS).stock).toBeDefined();
  });
});

describe("tieneStockBajo", () => {
  it("avisa cuando el stock llega al crítico o menos", () => {
    expect(tieneStockBajo({ stock: 5, stockCritico: 5 })).toBeTrue();
    expect(tieneStockBajo({ stock: 6, stockCritico: 5 })).toBeFalse();
    expect(tieneStockBajo({ stock: 0, stockCritico: null })).toBeFalse();
    expect(tieneStockBajo({ stock: 0 })).toBeFalse();
  });
});

describe("validarLogin", () => {
  it("acepta un correo permitido con contraseña de 4 a 10 caracteres", () => {
    expect(validarLogin("admin@duoc.cl", "admin123")).toEqual({});
    expect(validarLogin("profe@profesor.duoc.cl", "1234")).toEqual({});
  });

  it("rechaza correos vacíos o de otro dominio y contraseñas fuera de rango", () => {
    expect(validarLogin("", "")).toEqual({ correo: "Ingresa tu correo.", contrasena: "Ingresa tu contraseña." });
    expect(Object.keys(validarLogin("a@yahoo.com", "12345678901"))).toEqual(["correo", "contrasena"]);
  });
});

describe("panel de administración", () => {
  function renderizarPanel(respuestas) {
    simularApi(respuestas);
    return render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route path="/admin" element={<LayoutAdmin />}>
            <Route index element={<PaginaAdminInicio />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  }

  it("muestra el menú lateral con las secciones del administrador", async () => {
    renderizarPanel({
      "GET /productos": ok(PRODUCTOS),
      "GET /usuarios": ok([USUARIO_ADMIN, USUARIO_CLIENTE]),
      "GET /boletas": ok([BOLETA]),
      "GET /productos/stock-critico": ok([]),
    });

    const menu = screen.getByRole("complementary", { name: "Menú de administración" });
    for (const texto of ["Inicio", "Productos", "Usuarios", "Boletas", "Ver tienda"]) {
      expect(menu.textContent).toContain(texto);
    }
    expect(await screen.findByText("Ningún producto está bajo su stock crítico.")).toBeTruthy();
  });

  it("muestra los totales y la alerta de stock crítico", async () => {
    renderizarPanel({
      "GET /productos": ok(PRODUCTOS),
      "GET /usuarios": ok([USUARIO_ADMIN, USUARIO_CLIENTE]),
      "GET /boletas": ok([BOLETA, { ...BOLETA, id: 6 }]),
      "GET /productos/stock-critico": ok([PRODUCTOS[2]]),
    });

    expect(await screen.findByText("Estos productos llegaron a su stock crítico:")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Gorro de lana" }).getAttribute("href")).toBe("/admin/productos/3/editar");
    expect(screen.getByText("4")).toBeTruthy(); // productos
    expect(screen.getByText("$31.968")).toBeTruthy(); // 2 boletas de $15.984
  });

  it("muestra el error si la API falla", async () => {
    renderizarPanel({
      "GET /productos": ok(PRODUCTOS),
      "GET /usuarios": fallo(403, "No tienes permiso."),
      "GET /boletas": ok([]),
      "GET /productos/stock-critico": ok([]),
    });

    expect((await screen.findByRole("alert")).textContent).toBe("No tienes permiso.");
  });
});

describe("detalle del producto para el vendedor", () => {
  it("muestra el código, el stock y la alerta de stock crítico", async () => {
    simularApi({ "GET /productos/3": ok(PRODUCTOS[2]) });
    render(
      <MemoryRouter initialEntries={["/vendedor/productos/3"]}>
        <Routes>
          <Route path="/vendedor/productos/:id" element={<PaginaVendedorProductoDetalle />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Código: ACC-001")).toBeTruthy();
    expect(screen.getByText("Stock crítico")).toBeTruthy();
  });
});

describe("FormularioLogin en tiempo real", () => {
  it("muestra el error del correo al salir del campo", async () => {
    const { default: FormularioLogin } = await import("../components/FormularioLogin.jsx");
    render(<FormularioLogin onIniciarSesion={() => {}} />);

    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "ana@yahoo.com" } });
    expect(screen.queryByText(/Usa un correo/)).toBeNull();
    fireEvent.blur(screen.getByLabelText("Correo"));

    expect(screen.getByText(/Usa un correo/)).toBeTruthy();
  });
});
