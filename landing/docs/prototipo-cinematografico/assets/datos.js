/* Nativa 360 · Fuente común de datos de la landing.
   Todo dato que aparece en más de una sección vive aquí.
   Los campos `confirmado: false` quedan pendientes de validar con la tienda
   antes de activar enlaces o publicar. */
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
    {
      id: "magnesio-potasio",
      imagen: "img/carrusel/magnesio-y-potasio.webp",
      video: "videos/magnesio-potasio.mp4",
      intro: null, // clip opcional que se reproduce una vez al llegar a la lámina
      titulo: "Magnesio y potasio",
      marca: "Total Natural",
      alt: "Magnesio y potasio de Total Natural. Frasco de 60 cápsulas. Cada cápsula contiene 36 mg de magnesio y 95 mg de potasio.",
      datos: [
        ["Marca", "Total Natural"],
        ["Presentación", "Frasco de 60 cápsulas"],
        ["Magnesio", "36 mg por cápsula"],
        ["Potasio", "95 mg por cápsula"],
      ],
    },
    {
      id: "arnica-calendula",
      imagen: "img/carrusel/arnica-y-calendula.webp",
      video: "videos/arnica-calendula.mp4",
      intro: null, // clip opcional que se reproduce una vez al llegar a la lámina
      titulo: "Árnica y caléndula",
      marca: "Herbarium",
      alt: "Árnica y caléndula de Herbarium. Ungüento de aplicación cutánea. Contenido neto de 260 g.",
      datos: [
        ["Marca", "Herbarium"],
        ["Formato", "Ungüento"],
        ["Aplicación", "Cutánea"],
        ["Contenido neto", "260 g"],
      ],
    },
    {
      id: "vinagre-manzana",
      imagen: "img/carrusel/vinagre-de-manzana.webp",
      video: "videos/vinagre-manzana.mp4",
      intro: null, // clip opcional que se reproduce una vez al llegar a la lámina
      titulo: "Vinagre de manzana",
      marca: "Isáu",
      alt: "Vinagre de manzana Isáu. Botella de 500 mL. Manzanas y agua. Crudo y sin filtrar.",
      datos: [
        ["Marca", "Isáu"],
        ["Presentación", "Botella de 500 mL"],
        ["Ingredientes", "Manzanas y agua"],
        ["Proceso", "Crudo y sin filtrar"],
      ],
    },
  ],

  productos: [
    {
      id: "minerals",
      supplier: "Lab Phyto",
      name: "Magnesio y potasio",
      brand: "Total Natural",
      type: "Minerales",
      quantity: "60 cápsulas",
      facts: [
        ["Magnesio por cápsula", "36 mg"],
        ["Potasio por cápsula", "95 mg"],
      ],
      pack: "img/referencias/catalogo-magnesio-potasio.webp",
      photo: "img/magnesio-total-natural.webp",
      photoAlt: "Frasco de magnesio y potasio Total Natural sobre piedra clara.",
    },
    {
      id: "ointment",
      supplier: "Secreto Natural",
      name: "Árnica y caléndula",
      brand: "Herbarium",
      type: "Ungüento",
      quantity: "260 g",
      facts: [
        ["Aplicación", "Cutánea"],
        ["Ingredientes destacados", "Árnica y caléndula"],
      ],
      pack: "img/referencias/catalogo-arnica-calendula.webp",
      photo: "img/arnica-calendula-herbarium.webp",
      photoAlt: "Tarro de ungüento de árnica y caléndula Herbarium con flores de caléndula.",
    },
    {
      id: "vinegar",
      supplier: "Vida Maple",
      name: "Vinagre de manzana",
      brand: "Isáu",
      type: "Vinagre",
      quantity: "500 mL",
      facts: [
        ["Ingredientes", "Manzanas y agua"],
        ["Proceso", "Crudo y sin filtrar"],
      ],
      pack: "img/referencias/catalogo-vinagre-manzana.webp",
      photo: "img/vinagre-manzana-isau.webp",
      photoAlt: "Botella de vinagre de manzana Isáu junto a rodajas de manzana.",
    },
  ],

  // Ejemplos tomados de los catálogos mientras no exista integración con el inventario.
  categorias: [
    {
      name: "Vitaminas",
      icon: "img/categorias/vitaminas.webp",
      items: [
        ["Mega Biotina", "Total Natural"],
        ["Extreme Complejo B", "Advance"],
      ],
    },
    {
      name: "Superalimentos",
      icon: "img/categorias/superalimentos.webp",
      items: [
        ["Maca roja en polvo", "Isáu · 150 g"],
        ["Moringa peruana", "Isáu · 100 g y 200 g"],
      ],
    },
    {
      name: "Tés e infusiones",
      icon: "img/categorias/tes-e-infusiones.webp",
      items: [
        ["Té de ciprés", "30 unidades"],
        ["Té de romero y perejil", "30 unidades"],
      ],
    },
    {
      name: "Cuidado personal",
      icon: "img/categorias/cuidado-personal.webp",
      items: [
        ["Ungüento de árnica y caléndula", "Herbarium"],
        ["Ungüento de solda, consolda y romero", "Herbarium"],
      ],
    },
    {
      name: "Deportistas",
      icon: "img/categorias/deportistas.webp",
      items: [
        ["Extreme Whey Protein", "Advance"],
        ["Creatina monohidratada", "Advance"],
      ],
    },
  ],
};
