/* Nativa 360 · Fuente común de datos de la landing.
   Todo dato que aparece en más de una sección vive aquí.
   Los campos `confirmado: false` quedan pendientes de validar con la tienda
   antes de activar enlaces o publicar. */
/* Arman cada entrada a partir de una fila corta, para no repetir las
   mismas claves en cada producto. El resultado tiene la forma de siempre. */
const lamina = (id, archivo, titulo, marca, alt, datos) => ({
  id,
  imagen: `img/carrusel/${archivo}.webp`,
  video: `videos/${id}.mp4`,
  intro: null, // clip opcional que se reproduce una vez al llegar a la lámina
  titulo,
  marca,
  alt,
  datos: [["Marca", marca], ...datos],
});
const producto = ([id, supplier, name, brand, type, quantity], facts, [pack, photo, photoAlt]) => ({
  id,
  supplier,
  name,
  brand,
  type,
  quantity,
  facts,
  pack: `img/referencias/${pack}.webp`,
  photo: `img/${photo}.webp`,
  photoAlt,
});
// Cada ejemplo va como «nombre | detalle».
const categoria = (name, archivo, ...items) => ({
  name,
  icon: `img/categorias/${archivo}.webp`,
  items: items.map((item) => item.split(" | ")),
});

window.NATIVA = {
  contacto: {
    // Números tomados del sello que aportó la tienda. Pendientes de confirmación.
    telefono: { visible: "+506 2101 5147", enlace: "tel:+50621015147", confirmado: false },
    whatsapp: { visible: "+506 6450 7142", enlace: "https://wa.me/50664507142", confirmado: false },
    // La dirección y el pin exactos están por confirmar. No usar la Municipalidad como ubicación.
    direccion: {
      visible: "San Isidro de El General, Pérez Zeledón. Dirección exacta por confirmar.",
      mapa: null,
      confirmado: false,
    },
    horario: {
      confirmado: false,
      filas: [
        ["Lunes a viernes", "8 a. m. – 6 p. m."],
        ["Sábados", "8 a. m. – 4 p. m."],
        ["Domingos", "Cerrado"],
      ],
    },
  },

  /* Escenas con movimiento ambiental.
     `video` queda en null hasta tener un clip verificado (ver ../ui-spec.md).
     Mientras sea null no se solicita ningún archivo de video. */
  escenas: {
    portada: { imagen: "img/portada.webp", video: "videos/portada.mp4" },
  },

  carrusel: [
    lamina(
      "magnesio-potasio",
      "magnesio-y-potasio",
      "Magnesio y potasio",
      "Total Natural",
      "Magnesio y potasio de Total Natural. Frasco de 60 cápsulas. Cada cápsula contiene 36 mg de magnesio y 95 mg de potasio.",
      [
        ["Presentación", "Frasco de 60 cápsulas"],
        ["Magnesio", "36 mg por cápsula"],
        ["Potasio", "95 mg por cápsula"],
      ],
    ),
    lamina(
      "arnica-calendula",
      "arnica-y-calendula",
      "Árnica y caléndula",
      "Herbarium",
      "Árnica y caléndula de Herbarium. Ungüento de aplicación cutánea. Contenido neto de 260 g.",
      [
        ["Formato", "Ungüento"],
        ["Aplicación", "Cutánea"],
        ["Contenido neto", "260 g"],
      ],
    ),
    lamina(
      "vinagre-manzana",
      "vinagre-de-manzana",
      "Vinagre de manzana",
      "Isáu",
      "Vinagre de manzana Isáu. Botella de 500 mL. Manzanas y agua. Crudo y sin filtrar.",
      [
        ["Presentación", "Botella de 500 mL"],
        ["Ingredientes", "Manzanas y agua"],
        ["Proceso", "Crudo y sin filtrar"],
      ],
    ),
  ],

  productos: [
    producto(
      ["minerals", "Lab Phyto", "Magnesio y potasio", "Total Natural", "Minerales", "60 cápsulas"],
      [
        ["Magnesio por cápsula", "36 mg"],
        ["Potasio por cápsula", "95 mg"],
      ],
      [
        "catalogo-magnesio-potasio",
        "magnesio-total-natural",
        "Frasco de magnesio y potasio Total Natural sobre piedra clara.",
      ],
    ),
    producto(
      ["ointment", "Secreto Natural", "Árnica y caléndula", "Herbarium", "Ungüento", "260 g"],
      [
        ["Aplicación", "Cutánea"],
        ["Ingredientes destacados", "Árnica y caléndula"],
      ],
      [
        "catalogo-arnica-calendula",
        "arnica-calendula-herbarium",
        "Tarro de ungüento de árnica y caléndula Herbarium con flores de caléndula.",
      ],
    ),
    producto(
      ["vinegar", "Vida Maple", "Vinagre de manzana", "Isáu", "Vinagre", "500 mL"],
      [
        ["Ingredientes", "Manzanas y agua"],
        ["Proceso", "Crudo y sin filtrar"],
      ],
      [
        "catalogo-vinagre-manzana",
        "vinagre-manzana-isau",
        "Botella de vinagre de manzana Isáu junto a rodajas de manzana.",
      ],
    ),
  ],

  // Ejemplos tomados de los catálogos mientras no exista integración con el inventario.
  categorias: [
    categoria(
      "Vitaminas",
      "vitaminas",
      "Mega Biotina | Total Natural",
      "Extreme Complejo B | Advance",
    ),
    categoria(
      "Superalimentos",
      "superalimentos",
      "Maca roja en polvo | Isáu · 150 g",
      "Moringa peruana | Isáu · 100 g y 200 g",
    ),
    categoria(
      "Tés e infusiones",
      "tes-e-infusiones",
      "Té de ciprés | 30 unidades",
      "Té de romero y perejil | 30 unidades",
    ),
    categoria(
      "Cuidado personal",
      "cuidado-personal",
      "Ungüento de árnica y caléndula | Herbarium",
      "Ungüento de solda, consolda y romero | Herbarium",
    ),
    categoria(
      "Deportistas",
      "deportistas",
      "Extreme Whey Protein | Advance",
      "Creatina monohidratada | Advance",
    ),
  ],
};
