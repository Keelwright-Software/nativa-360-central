/* Nativa 360 · Controlador de portada y carrusel cinematográfico.
   - Movimiento ambiental solo en la escena visible y activa.
   - Se detiene al salir de pantalla, al ocultar la pestaña o si el visitante lo pausa.
   - Con movimiento reducido o ahorro de datos queda la imagen estática.
   - Videos opcionales: solo se solicitan si su ruta existe en datos.js. */
(() => {
  const D = window.NATIVA;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  // Nombre con que se recuerda en el navegador si el visitante pausó el movimiento.
  const MOTION_PREFERENCE = "nativa-movimiento";
  let userPaused = false;
  try {
    userPaused = localStorage.getItem(MOTION_PREFERENCE) === "pausado";
  } catch {}

  const canMove = () => !reduced.matches && !saveData;
  const scenes = []; // { el, visible, update() }

  /* ── Máscaras: zonas donde se permite movimiento menos zonas protegidas ──
     Coordenadas en % de la imagen: [x, y, ancho, alto, radio]. */
  function maskFor({ allow = [[0, 0, 100, 100]], protect = [], blur = 1.4 }) {
    const r = ([x, y, w, h, rad = 0], fill) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}"/>`;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">` +
      `<defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter>` +
      `<mask id="m"><rect width="100" height="100" fill="#fff"/><g filter="url(#b)">${protect.map((p) => r(p, "#000")).join("")}</g></mask></defs>` +
      `<g mask="url(#m)"><g filter="url(#b)">${allow.map((a) => r(a, "#fff")).join("")}</g></g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  /* Construye capas: tipo → elementos <i> */
  function layer(type, opts = {}) {
    const el = document.createElement("div");
    el.className = `nv-amb amb-${type}` + (opts.light === false ? "" : " is-light");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--mask", maskFor(opts));
    if (opts.tint) el.style.setProperty("--tint", opts.tint);
    if (opts.glow) el.style.setProperty("--glow", opts.glow);
    // Ruta absoluta: las variables CSS se resolverían contra la hoja de estilos.
    if (opts.photo)
      el.style.setProperty("--photo", `url("${new URL(opts.photo, document.baseURI).href}")`);
    const pts = opts.points || [null];
    const count = opts.count || pts.length;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("i");
      const p = pts[i];
      if (p) {
        dot.style.setProperty("--x", p[0] + "%");
        dot.style.setProperty("--y", p[1] + "%");
        if (p[2]) dot.style.setProperty(type === "rings" ? "--w" : "--s", p[2] + "%");
        dot.style.setProperty("--d", (p[3] || 0) + "s");
      }
      el.append(dot);
    }
    return el;
  }

  /* Recetas de movimiento por escena (zonas medidas sobre los PNG de 1672 × 941). */
  const RECIPES = {
    portada: () => [
      // Luz turquesa en el fondo: ni el lado izquierdo del texto ni los envases.
      layer("beam", {
        allow: [[38, 0, 62, 82]],
        protect: [
          [50.5, 34, 16.5, 54, 3],
          [64.5, 2, 12.5, 86, 3],
          [73, 49, 22.5, 39, 3],
        ],
        blur: 1.8,
      }),
      // Reflejo sobre la cara frontal de la piedra.
      layer("stone", {
        allow: [[33, 86, 67, 14]],
        protect: [
          [50.5, 34, 16.5, 54, 3],
          [64.5, 2, 12.5, 86, 3],
          [73, 49, 22.5, 39, 3],
        ],
        blur: 1.2,
      }),
      // Brisa en las hojas del borde superior derecho.
      layer("leaves", {
        light: false,
        photo: D.escenas.portada.imagen,
        allow: [[83, 0, 17, 47]],
        protect: [
          [64.5, 0, 13, 88, 3],
          [73, 49, 22.5, 39, 3],
        ],
        blur: 1.1,
      }),
    ],
    "magnesio-potasio": () => [
      layer("water", {
        tint: "rgba(235,255,255,.75)",
        count: 2,
        allow: [[0, 80, 100, 20]],
        protect: [[39.5, 0, 25.5, 100, 4]],
        blur: 1.3,
      }),
      layer("glints", {
        allow: [[0, 0, 100, 100]],
        blur: 0,
        points: [
          [16.5, 79, 2.6, 0],
          [24.8, 88.5, 1.8, 1.4],
          [91.5, 83.5, 2.2, 2.6],
          [12.5, 85, 1.6, 3.4],
        ],
      }),
    ],
    "arnica-calendula": () => [
      layer("water", {
        tint: "rgba(255,226,150,.8)",
        count: 2,
        allow: [[0, 79, 100, 21]],
        protect: [
          [34.5, 0, 35, 100, 4],
          [5, 70, 16, 26, 6],
          [74, 74, 17, 24, 6],
        ],
        blur: 1.3,
      }),
      layer("glow", {
        glow: "rgba(255,214,120,.55)",
        count: 2,
        allow: [[0, 78, 100, 22]],
        protect: [[34.5, 0, 35, 100, 4]],
        blur: 1.4,
      }),
      layer("rings", {
        allow: [[0, 76, 100, 24]],
        protect: [[34.5, 0, 35, 100, 4]],
        blur: 0.6,
        points: [
          [26.5, 92.5, 9, 0],
          [26.5, 92.5, 9, 2.5],
          [70.5, 91.5, 8, 1.2],
          [70.5, 91.5, 8, 3.7],
        ],
      }),
    ],
    "vinagre-manzana": () => [
      layer("water", {
        tint: "rgba(255,226,232,.75)",
        count: 2,
        allow: [[0, 80, 100, 20]],
        protect: [
          [42.5, 0, 16, 100, 3],
          [12, 68, 16, 26, 6],
          [64.5, 78, 15.5, 17, 5],
        ],
        blur: 1.3,
      }),
      layer("glow", {
        glow: "rgba(255,170,190,.5)",
        count: 2,
        allow: [[0, 79, 100, 21]],
        protect: [[42.5, 0, 16, 100, 3]],
        blur: 1.4,
      }),
      layer("rings", {
        allow: [[0, 78, 100, 22]],
        protect: [
          [42.5, 0, 16, 100, 3],
          [64.5, 79, 15.5, 14, 5],
          [12, 68, 16, 22, 6],
        ],
        blur: 0.6,
        points: [
          [72, 91, 17, 0],
          [72, 91, 17, 2.5],
          [20, 90, 17, 1.3],
          [20, 90, 17, 3.8],
        ],
      }),
    ],
  };

  /* Punto de la base de cada producto, para las ondas de llegada: [x, y, ancho] en %. */
  const ARRIVAL = {
    "magnesio-potasio": [52, 82.5, 30],
    "arnica-calendula": [52, 80, 40],
    "vinagre-manzana": [50.5, 83, 24],
  };

  /* Video opcional sobre la escena. Muestra el PNG hasta que el clip reproduce. */
  function attachVideo(stage, src, poster) {
    if (!src) return null;
    const v = document.createElement("video");
    // Sin loop nativo: el clip se funde con el PNG en su último medio segundo y
    // reinicia desde el fotograma 0 (que coincide con el PNG), así el empalme no salta.
    Object.assign(v, { muted: true, loop: false, playsInline: true, preload: "none", poster });
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    v.className = "nv-video";
    v.src = src;
    v.addEventListener("playing", () => {
      v.classList.add("is-ready");
      stage.classList.add("has-video-ready");
    });
    v.addEventListener("error", () => {
      v.remove();
      stage.classList.remove("has-video-ready");
    });
    v.addEventListener("timeupdate", () => {
      if (v.duration && v.duration - v.currentTime < 0.7) v.classList.add("is-seam");
    });
    v.addEventListener("ended", () => {
      v.currentTime = 0;
      v.classList.remove("is-seam");
      v.play().catch(() => {});
    });
    stage.append(v);
    return v;
  }
  function attachIntro(stage, src) {
    if (!src) return null;
    const v = document.createElement("video");
    Object.assign(v, { muted: true, loop: false, playsInline: true, preload: "auto" });
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-hidden", "true");
    v.className = "nv-intro";
    v.src = src;
    v.addEventListener("error", () => v.remove());
    stage.append(v);
    return v;
  }
  function playIfAllowed(v, should) {
    if (!v || !v.isConnected) return;
    if (should) {
      v.play().catch(() => {}); // reproducción bloqueada: queda la imagen fija
    } else if (!v.paused) v.pause();
  }

  /* ── Control global de movimiento ── */
  const toggles = [];
  function syncMotion() {
    root.classList.toggle("nv-no-motion", !canMove());
    for (const b of toggles) {
      b.setAttribute("aria-pressed", String(userPaused));
      const label = userPaused ? "Reanudar movimiento" : "Pausar movimiento";
      b.setAttribute("aria-label", label);
      b.title = label;
    }
    scenes.forEach((s) => s.update());
  }
  function makeToggle(extraClass = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = ("nv-motion " + extraClass).trim();
    b.innerHTML =
      '<svg class="nv-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.4" height="12" rx="1"/><rect x="9.6" y="2" width="3.4" height="12" rx="1"/></svg>' +
      '<svg class="nv-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L5.2 1.5A.8.8 0 0 0 4 2.2Z"/></svg>';
    b.addEventListener("click", () => {
      userPaused = !userPaused;
      try {
        localStorage.setItem(MOTION_PREFERENCE, userPaused ? "pausado" : "activo");
      } catch {}
      syncMotion();
    });
    toggles.push(b);
    return b;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const s = scenes.find((x) => x.el === e.target);
        if (s) {
          s.visible = e.isIntersecting;
          s.update();
        }
      }
    },
    { threshold: 0.08 },
  );

  /* ── Portada ── */
  const cover = document.querySelector(".nativa-cover");
  if (cover) {
    const stage = cover.querySelector(".nv-stage");
    stage.classList.add("is-active");
    let ready = false;
    if (canMove()) RECIPES.portada().forEach((l) => stage.append(l));
    const video = attachVideo(stage, D.escenas.portada.video, D.escenas.portada.imagen);
    cover.append(makeToggle());
    const s = {
      el: cover,
      visible: true,
      update() {
        const live = ready && s.visible && !userPaused && canMove() && !document.hidden;
        cover.classList.toggle("is-live", live);
        playIfAllowed(video, live);
      },
    };
    scenes.push(s);
    io.observe(cover);
    // La escena ambiental empieza cuando termina la entrada del texto.
    setTimeout(
      () => {
        ready = true;
        s.update();
      },
      reduced.matches ? 0 : 900,
    );

    // Ajuste del titular: si la fuente disponible es más ancha que Bodoni MT,
    // reduce el tamaño para que ninguna línea invada los productos ni se corte.
    const h1 = cover.querySelector("h1");
    const fit = () => {
      h1.style.setProperty("--fit", "1");
      const avail = h1.clientWidth;
      const widest = Math.max(
        ...[...h1.children].map((l) => {
          const r = document.createRange();
          r.selectNodeContents(l);
          return r.getBoundingClientRect().width;
        }),
      );
      if (widest > avail) h1.style.setProperty("--fit", ((avail / widest) * 0.98).toFixed(3));
    };
    let t;
    addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(fit, 80);
    });
    fit();
    if (document.fonts) document.fonts.ready.then(fit).catch(() => {});
  }

  /* ── Carrusel ── */
  const show = document.querySelector(".nv-showcase");
  if (show) {
    const slides = D.carrusel;
    const viewport = show.querySelector(".nv-viewport");
    const dotsBox = show.querySelector(".nv-dots");
    const counter = show.querySelector(".nv-current");
    const live = show.querySelector("#nv-live");
    const facts = show.querySelector(".nv-facts");
    const zoom = show.querySelector(".nv-zoom");
    viewport.replaceChildren();
    const built = slides.map((item, i) => {
      const fig = document.createElement("figure");
      fig.className = "nv-scene nv-stage" + (i === 0 ? " is-active" : "");
      fig.setAttribute("role", "group");
      fig.setAttribute("aria-roledescription", "diapositiva");
      fig.setAttribute("aria-label", `${i + 1} de ${slides.length}: ${item.titulo}`);
      if (i !== 0) fig.setAttribute("aria-hidden", "true");
      const img = new Image(1672, 941);
      img.src = item.imagen;
      img.alt = item.alt;
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      fig.append(img);
      if (canMove() && RECIPES[item.id]) RECIPES[item.id]().forEach((l) => fig.append(l));
      // Capa de llegada: destello y ondas en la base del producto.
      const base = ARRIVAL[item.id] || [50, 82, 28];
      const arrive = document.createElement("div");
      arrive.className = "nv-arrive";
      arrive.setAttribute("aria-hidden", "true");
      arrive.innerHTML = '<i class="flash"></i><i class="burst"></i><i class="burst"></i>';
      arrive.querySelectorAll(".burst").forEach((b) => {
        b.style.setProperty("--x", base[0] + "%");
        b.style.setProperty("--y", base[1] + "%");
        b.style.setProperty("--w", base[2] + "%");
      });
      fig.append(arrive);
      viewport.append(fig);
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Mostrar ${item.titulo}`);
      dot.setAttribute("aria-current", String(i === 0));
      dot.addEventListener("click", () => go(i));
      dotsBox.append(dot);
      return { fig, dot, video: null, intro: null, item };
    });

    let index = 0;
    const s = {
      el: show,
      visible: false,
      update() {
        const on = s.visible && !userPaused && canMove() && !document.hidden;
        show.classList.toggle("is-live", on);
        // El clip del producto espera a que termine la llegada: lámina quieta, luego movimiento.
        built.forEach((b, i) =>
          playIfAllowed(
            b.video,
            on &&
              i === index &&
              !b.fig.classList.contains("is-arriving") &&
              !b.fig.classList.contains("is-intro"),
          ),
        );
      },
    };
    scenes.push(s);
    io.observe(show);

    // Los videos se preparan solo cuando el carrusel se acerca a la pantalla.
    const near = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        near.disconnect();
        built.forEach((b) => {
          if (!canMove()) return;
          b.video = attachVideo(b.fig, b.item.video, b.item.imagen);
          b.intro = attachIntro(b.fig, b.item.intro);
        });
        s.update();
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(show);

    let settleTimer, arriveTimer;
    function go(next, dir) {
      if (dir === undefined) dir = next > index ? 1 : -1;
      next = (next + built.length) % built.length;
      if (next === index) return;
      const prev = built[index],
        cur = built[next];
      clearTimeout(settleTimer);
      clearTimeout(arriveTimer);
      built.forEach((b) => {
        b.fig.classList.remove("is-leaving", "is-entering", "is-arriving", "is-intro");
        if (b.intro) {
          b.intro.pause();
          b.intro.classList.remove("is-playing");
        }
      });
      for (const b of [prev, cur]) b.fig.style.setProperty("--dir", dir);
      if (cur.video) {
        cur.video.pause();
        cur.video.classList.remove("is-seam");
        try {
          cur.video.currentTime = 0;
        } catch {}
      }
      prev.fig.classList.remove("is-active");
      prev.fig.classList.add("is-leaving");
      prev.fig.setAttribute("aria-hidden", "true");
      void cur.fig.offsetWidth; // reinicia la animación si se repite la lámina
      cur.fig.classList.add("is-active", "is-entering");
      cur.fig.removeAttribute("aria-hidden");
      arrive(cur);
      const done = () => {
        prev.fig.classList.remove("is-leaving");
        cur.fig.classList.remove("is-entering");
      };
      if (reduced.matches) done();
      else settleTimer = setTimeout(done, 380);
      built.forEach((b, i) => b.dot.setAttribute("aria-current", String(i === next)));
      index = next;
      counter.textContent = `0${index + 1} / 0${built.length}`;
      live.textContent = `${cur.item.titulo}, ${index + 1} de ${built.length}`;
      if (facts.open) fillFacts();
      s.update();
    }

    /* Llegada: si hay clip de entrada verificado, se reproduce una vez (el producto
       gira y vuelve a su pose). Si no, la escena se asienta con destello y ondas.
       En ambos casos el ambiente arranca después, con la lámina ya quieta. */
    function arrive(b) {
      if (!canMove()) return;
      const fallback = () => {
        b.fig.classList.remove("is-intro");
        b.fig.classList.add("is-arriving");
        arriveTimer = setTimeout(() => {
          b.fig.classList.remove("is-arriving");
          s.update();
        }, 1250);
      };
      if (b.intro && !userPaused) {
        b.fig.classList.add("is-intro");
        b.intro.currentTime = 0;
        b.intro.classList.add("is-playing");
        b.intro.onended = () => {
          b.intro.classList.remove("is-playing");
          b.fig.classList.remove("is-intro");
          s.update();
        };
        b.intro.play().catch(() => {
          b.intro.classList.remove("is-playing");
          fallback();
        });
      } else fallback();
    }

    show.querySelector(".nv-prev").addEventListener("click", () => go(index - 1));
    show.querySelector(".nv-next").addEventListener("click", () => go(index + 1));
    show.addEventListener("keydown", (e) => {
      if (facts.open || zoom.open) return;
      if (
        e.target.closest(".nv-dots, .nv-controls button") &&
        !["ArrowLeft", "ArrowRight"].includes(e.key)
      )
        return;
      const map = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: built.length - 1 };
      if (e.key in map) {
        e.preventDefault();
        go(map[e.key]);
      }
    });

    // Deslizamiento horizontal (táctil, lápiz o arrastre con mouse).
    let sx = 0,
      sy = 0,
      tracking = false;
    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      tracking = true;
      sx = e.clientX;
      sy = e.clientY;
      if (e.pointerType === "mouse") viewport.classList.add("is-dragging");
    });
    const end = (e) => {
      if (!tracking) return;
      tracking = false;
      viewport.classList.remove("is-dragging");
      const dx = sx - e.clientX,
        dy = sy - e.clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + Math.sign(dx));
    };
    viewport.addEventListener("pointerup", end);
    viewport.addEventListener("pointercancel", () => {
      tracking = false;
      viewport.classList.remove("is-dragging");
    });
    viewport.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") end(e);
    });

    // Ficha legible con los datos exactos de la guía.
    function fillFacts() {
      const item = built[index].item;
      facts.querySelector("h2").textContent = item.titulo;
      facts.querySelector(".nv-brand").textContent = item.marca;
      const dl = facts.querySelector("dl");
      dl.replaceChildren();
      for (const [k, v] of item.datos) {
        const dt = document.createElement("dt");
        dt.textContent = k;
        const dd = document.createElement("dd");
        dd.textContent = v;
        dl.append(dt, dd);
      }
    }
    show.querySelector(".nv-read").addEventListener("click", () => {
      fillFacts();
      facts.showModal();
    });

    // Ampliar la lámina en celular: imagen completa con desplazamiento y zoom del navegador.
    show.querySelector(".nv-zoom-btn").addEventListener("click", () => {
      const item = built[index].item;
      const img = zoom.querySelector("img");
      img.src = item.imagen;
      img.alt = item.alt;
      zoom.showModal();
      zoom.querySelector(".nv-pan").scrollLeft = 0;
    });

    for (const d of [facts, zoom]) {
      d.querySelector(".nv-close").addEventListener("click", () => d.close());
      d.addEventListener("click", (e) => {
        if (e.target === d) d.close();
      });
    }

    show.querySelector(".nv-controls").append(makeToggle("nv-carousel-motion"));
  }

  document.addEventListener("visibilitychange", () => scenes.forEach((s) => s.update()));
  if (reduced.addEventListener) reduced.addEventListener("change", syncMotion);
  else reduced.addListener(syncMotion);
  syncMotion();
})();
