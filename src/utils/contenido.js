// Contenido fijo de la tienda: artículos del blog, equipo y datos de Nosotros/Contacto.
// Está separado de los componentes para que las páginas solo se encarguen de mostrarlo.

export const ARTICULOS_BLOG = [
  {
    id: "como-elegir-tu-poleron",
    titulo: "Cómo elegir tu polerón ideal",
    fecha: "2026-11-02",
    imagen: "/img/poleron-negro.webp",
    resumen: "Corte, tela y talla: tres claves para que tu polerón te dure varios inviernos.",
    contenido: [
      "Un buen polerón parte por la tela. El algodón perchado abriga sin pesar y se vuelve más suave con cada lavado; las mezclas con poliéster secan más rápido y mantienen mejor la forma.",
      "El corte define el estilo: el oversize va con jeans rectos o cargo, mientras que el corte regular combina con todo y es el más fácil de usar a diario.",
      "Para acertar con la talla, mide el ancho de un polerón que ya te quede bien y compáralo con nuestra guía en la descripción de cada producto. Si dudas entre dos tallas, en oversize elige la menor.",
    ],
  },
  {
    id: "cuidado-de-la-ropa",
    titulo: "5 consejos para cuidar tu ropa de algodón",
    fecha: "2026-11-15",
    imagen: "/img/polera-blanca.jpg",
    resumen: "Lavar al revés, agua fría y nada de secadora: así tus poleras se ven como nuevas.",
    contenido: [
      "Lava tus prendas al revés y con agua fría: los estampados y el color duran mucho más.",
      "Evita la secadora. El calor encoge el algodón y debilita las costuras; mejor sécalas a la sombra.",
      "Separa la ropa blanca de la de color, no sobrecargues la lavadora y usa poco detergente: el exceso deja la tela rígida.",
      "Guarda los polerones doblados y no colgados, así no se deforman los hombros.",
    ],
  },
  {
    id: "estampado-fuma",
    titulo: "Así nace un estampado Fuma",
    fecha: "2026-12-01",
    imagen: "/img/polera-estampada-fuma.webp",
    resumen: "Del boceto a la serigrafía: te mostramos el proceso detrás de nuestra polera estampada.",
    contenido: [
      "Cada diseño parte como un boceto a mano que luego se digitaliza y se separa por colores.",
      "En serigrafía cada color necesita su propio marco. Por eso nuestros estampados usan pocos colores: se ven limpios y resisten más lavados.",
      "Las primeras poleras de cada tanda se revisan una por una antes de llegar a la tienda.",
    ],
  },
];

export function buscarArticulo(id) {
  return ARTICULOS_BLOG.find((articulo) => articulo.id === id) ?? null;
}

// Integrantes del equipo que desarrolló la tienda (página Nosotros).
export const EQUIPO = [
  { nombre: "Vicente Mendoza", rol: "Usuarios, registro y seguridad", github: "vicemendoza1408" },
  { nombre: "Isai Sepúlveda", rol: "Inventario, inicio de sesión y panel de administración", github: "isai683" },
  { nombre: "Martín Mariñán", rol: "Contenido, contacto y documentación", github: "Martin7341" },
];

// Video embebido en Nosotros: cómo se estampa una polera con serigrafía (YouTube, "SCREEN PRINTING T Shirts
// From Start To Finish!"). Para cambiarlo por un video propio, reemplaza solo el id.
export const ID_VIDEO_NOSOTROS = "ktM6GBCRMI0";

// Ubicación de la tienda que se muestra en Contacto (Google Maps embebido, sin clave de API).
export const DIRECCION_TIENDA = "Av. Providencia 1234, Providencia, Santiago";
export const MAPA_TIENDA = `https://www.google.com/maps?q=${encodeURIComponent(DIRECCION_TIENDA)}&output=embed`;
