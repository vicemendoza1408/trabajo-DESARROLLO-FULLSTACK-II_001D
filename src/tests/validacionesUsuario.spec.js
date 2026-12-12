import { calcularDigitoVerificador, esCorreoPermitido, esRunValido, normalizarRun, validarUsuario } from "../utils/validaciones.js";
import { COMUNAS, REGIONES, comunasDeRegion } from "../utils/regiones.js";

// Datos válidos de un usuario (registro).
function usuarioValido(cambios = {}) {
  return {
    run: "12.345.678-5",
    nombre: "Ana",
    apellidos: "Pérez Soto",
    correo: "ana@gmail.com",
    contrasena: "clave1",
    confirmacion: "clave1",
    telefono: "",
    fechaNacimiento: "",
    region: "Valparaíso",
    comuna: "Viña del Mar",
    direccion: "Av. Libertad 100",
    rol: "",
    ...cambios,
  };
}

// Pruebas de las reglas de RUN, correo y usuario del enunciado (funciones puras).
describe("validación de RUN", () => {
  it("acepta un RUN con dígito verificador correcto, con o sin puntos y guion", () => {
    expect(esRunValido("123456785")).toBeTrue();
    expect(esRunValido("12.345.678-5")).toBeTrue();
    expect(esRunValido("11111111-1")).toBeTrue();
  });

  it("rechaza un dígito verificador incorrecto o un formato inválido", () => {
    expect(esRunValido("123456789")).toBeFalse();
    expect(esRunValido("12345")).toBeFalse();
    expect(esRunValido("")).toBeFalse();
    expect(esRunValido(undefined)).toBeFalse();
  });

  it("calcula los dígitos especiales K y 0", () => {
    // Busca un número cuyo dígito sea K y lo valida escrito en minúscula.
    let conK = 1000000;
    while (calcularDigitoVerificador(String(conK)) !== "K") {
      conK++;
    }
    expect(esRunValido(`${conK}k`)).toBeTrue();
    // Busca un número cuyo dígito sea 0 y lo valida.
    let cuerpo = 1000000;
    while (calcularDigitoVerificador(String(cuerpo)) !== "0") {
      cuerpo++;
    }
    expect(esRunValido(`${cuerpo}0`)).toBeTrue();
  });

  it("normaliza el RUN quitando puntos y guion", () => {
    expect(normalizarRun("12.345.678-k")).toBe("12345678K");
    expect(normalizarRun(null)).toBe("");
  });
});

describe("validación de correo con dominios permitidos", () => {
  it("acepta solo @duoc.cl, @profesor.duoc.cl y @gmail.com", () => {
    expect(esCorreoPermitido("a@duoc.cl")).toBeTrue();
    expect(esCorreoPermitido("profe@profesor.duoc.cl")).toBeTrue();
    expect(esCorreoPermitido("Ana@Gmail.com")).toBeTrue();
    expect(esCorreoPermitido("ana@hotmail.com")).toBeFalse();
    expect(esCorreoPermitido("ana gmail.com")).toBeFalse();
    expect(esCorreoPermitido(`${"a".repeat(95)}@gmail.com`)).toBeFalse();
  });
});

describe("validarUsuario", () => {
  it("no devuelve errores con datos válidos", () => {
    expect(validarUsuario(usuarioValido(), { conConfirmacion: true })).toEqual({});
  });

  it("marca todos los campos obligatorios vacíos", () => {
    const errores = validarUsuario({}, { conRol: true, conConfirmacion: false });
    expect(Object.keys(errores).sort()).toEqual(
      ["apellidos", "comuna", "contrasena", "correo", "direccion", "nombre", "region", "rol", "run"].sort()
    );
  });

  it("aplica los largos máximos, la contraseña de 4 a 10 y la confirmación", () => {
    const errores = validarUsuario(
      usuarioValido({
        nombre: "a".repeat(51),
        apellidos: "b".repeat(101),
        direccion: "c".repeat(301),
        contrasena: "123",
        confirmacion: "otra",
        telefono: "123",
        fechaNacimiento: "2999-01-01",
      }),
      { conConfirmacion: true }
    );
    expect(Object.keys(errores).length).toBe(7);
  });

  it("al editar la contraseña puede quedar vacía", () => {
    expect(validarUsuario(usuarioValido({ contrasena: "", confirmacion: "", rol: "CLIENTE" }), { esNuevo: false, conRol: true })).toEqual({});
  });

  it("en el mantenedor exige un tipo de usuario válido", () => {
    expect(validarUsuario(usuarioValido({ rol: "JEFE" }), { conRol: true }).rol).toBeDefined();
  });
});

describe("regiones y comunas", () => {
  it("tiene las 16 regiones de Chile", () => {
    expect(REGIONES.length).toBe(16);
  });

  it("filtra las comunas de la región elegida", () => {
    const comunas = comunasDeRegion("Valparaíso");
    expect(comunas.length).toBeGreaterThan(0);
    expect(comunas.every((comuna) => comuna.idRegion === 6000)).toBeTrue();
    expect(comunas.some((comuna) => comuna.nombre === "Viña del Mar")).toBeTrue();
    expect(COMUNAS.length).toBeGreaterThan(300);
  });

  it("una región desconocida no tiene comunas", () => {
    expect(comunasDeRegion("Marte")).toEqual([]);
  });
});
