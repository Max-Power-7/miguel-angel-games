/**
 * Lógica de la página. La web funciona como un juego: la portada es «el rincón» (el cuaderno de Miguel Ángel)
 * y cada juego es un cartucho; al elegirlo, la página entera se transforma en su mundo (fondo, marcos,
 * letras, música y sonidos), con una cortina de entrada.
 *
 * También maneja la vitrina de capturas, el momento del día (día, tarde y noche, automático por la hora),
 * el reproductor de música, los efectos al pasar y tocar, a Bit (el robot ayudante) y las ventanas.
 *
 * Lee `window.MARCA` y `window.JUEGOS` (datos) y usa `MUSICA`, `SONIDOS`, `AUDIO` y `ESCENAS`.
 * Es un script clásico, sin módulos, para que la página funcione también abriendo index.html con doble clic.
 */
(() => {
    const MARCA = window.MARCA;
    const JUEGOS = window.JUEGOS;
    const { MUSICA, SONIDOS, AUDIO, ESCENAS } = window;
    const RINCON = "rincon";
    const raiz = document.documentElement;
    const $ = (id) => document.getElementById(id);

    /** Milisegundos entre captura y captura cuando nadie toca la vitrina. */
    const PASO_AUTOMATICO = 6000;
    /** Cuánto dura la cortina al cambiar de mundo (cubrir + mostrar). */
    const CORTINA_CUBRE = 380;
    const CORTINA_TOTAL = 1150;
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let vistaActual = null;
    let capturas = [];
    let capturaActual = 0;
    let temporizador = null;
    let fraseActual = 0;
    let globoTemporizador = null;

    /**
     * Crea un elemento con atributos e hijos. Los textos se asignan con textContent: nunca se inyecta HTML.
     * @param {string} etiqueta
     * @param {Record<string, string>} [atributos]
     * @param {(Node|string)[]} [hijos]
     */
    function h(etiqueta, atributos = {}, hijos = []) {
        const nodo = document.createElement(etiqueta);
        for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
        for (const hijo of hijos) nodo.append(hijo);
        return nodo;
    }

    /** Juego por id, o nada si es el rincón o un id desconocido. */
    const juegoPorId = (id) => JUEGOS.find((j) => j.id === id) ?? null;

    // ---------- Marca y lista ----------

    /** Copia los textos de la marca en la página (nombre, autor, Sobre mí y Créditos). */
    function aplicarMarca() {
        document.querySelectorAll("[data-marca]").forEach((nodo) => {
            nodo.textContent = MARCA[nodo.dataset.marca];
        });
        $("logo-lema").textContent = MARCA.lema;
        $("sobre-mi-texto").replaceChildren(...MARCA.sobreMi.map((parrafo) => h("p", {}, [parrafo])));
        $("creditos-lista").replaceChildren(
            ...MARCA.creditos.flatMap(([rol, nombre]) => [h("dt", {}, [rol]), h("dd", {}, [nombre])])
        );
    }

    /** Arma la columna de la derecha con un cartucho por juego. */
    function armarLista() {
        $("lista-cuenta").textContent = `(${JUEGOS.length})`;
        const tarjetas = JUEGOS.map((juego, i) => {
            const portada = h("img", {
                class: "tarjeta__portada",
                src: juego.capturas[0].src,
                alt: "",
                loading: "lazy",
                width: "160",
                height: "90",
            });
            const textos = h("span", { class: "tarjeta__textos" }, [
                h("span", { class: "tarjeta__nombre" }, [juego.nombre]),
                h("span", { class: "tarjeta__genero" }, [juego.genero]),
            ]);
            const boton = h(
                "button",
                {
                    type: "button",
                    class: "tarjeta",
                    "data-juego": juego.id,
                    "data-sonido": "tarjeta",
                    "data-indice": String(i),
                    "aria-pressed": "false",
                },
                [h("span", { class: "tarjeta__muesca", "aria-hidden": "true" }), portada, textos]
            );
            boton.style.setProperty("--color", juego.color);
            boton.addEventListener("click", () => irA(juego.id));
            return h("li", {}, [boton]);
        });
        $("lista").replaceChildren(...tarjetas);
    }

    /**
     * Cambia de mundo a través de la dirección (#id), para que el botón «atrás» del navegador también funcione.
     * @param {string} id Juego o `rincon`.
     */
    function irA(id) {
        const destino = id === RINCON ? "" : id;
        if (location.hash.slice(1) === destino) return;
        location.hash = destino;
    }

    // ---------- Vistas (mundos) ----------

    /**
     * Abre un mundo: cortina de entrada, colores, fondo, música, ficha, vitrina y robot.
     * @param {string} id Juego o `rincon`; uno desconocido abre el rincón.
     */
    function abrirVista(id) {
        // 1. Se resuelve el destino; si ya está abierto no se hace nada.
        const juego = juegoPorId(id);
        const destino = juego ? juego.id : RINCON;
        if (destino === vistaActual) return;
        const primera = vistaActual === null;
        vistaActual = destino;

        // 2. Cortina (no en la primera carga ni si el sistema pide menos movimiento).
        const cortina = $("cortina");
        const aplicar = () => pintarVista(juego);
        if (primera || sinMovimiento) {
            aplicar();
            return;
        }
        cortina.dataset.para = destino;
        $("cortina-nombre").textContent = juego ? juego.nombre : MARCA.rincon.titulo;
        $("cortina-entrada").textContent = juego ? (juego.entrada ?? "") : MARCA.rincon.entrada;
        cortina.classList.remove("cortina--abre");
        void cortina.offsetWidth;
        cortina.classList.add("cortina--cubre");
        setTimeout(aplicar, CORTINA_CUBRE);
        setTimeout(() => {
            cortina.classList.remove("cortina--cubre");
            cortina.classList.add("cortina--abre");
        }, CORTINA_TOTAL);
    }

    /**
     * Pinta todo lo que depende del mundo abierto.
     * @param {object|null} juego Nada para el rincón.
     */
    function pintarVista(juego) {
        const id = juego ? juego.id : RINCON;

        // 1. Mundo: atributo que usa vistas.css, color de acento y fondo animado.
        raiz.dataset.vista = id;
        raiz.style.setProperty("--acento", juego ? juego.color : "#ff6b4a");
        ESCENAS.montar(id, $("escena"), $("pantalla"));
        pintarColorNavegador();

        // 2. Música y efectos del mundo.
        MUSICA.seguirVista(id);
        SONIDOS.vista = id;

        // 3. Ficha, vitrina y lista.
        if (juego) llenarFichaJuego(juego);
        else llenarFichaRincon();
        capturas = juego
            ? juego.capturas
            : JUEGOS.map((j) => ({ src: j.capturas[0].src, texto: `${j.nombre} · ${j.genero}`, juego: j.id }));
        armarMiniaturas();
        mostrarCaptura(0, true);
        reiniciarAutomatico();
        $("vitrina-entrar").hidden = Boolean(juego);
        document.querySelectorAll(".tarjeta").forEach((tarjeta) => {
            tarjeta.setAttribute("aria-pressed", String(tarjeta.dataset.juego === id));
        });

        // 4. Título de la pestaña y saludo de Bit.
        document.title = juego ? `${juego.nombre} · ${MARCA.nombre}` : MARCA.nombre;
        // En celular el globo taparía el texto: allí Bit solo habla cuando lo tocan.
        fraseActual = 0;
        if (!window.matchMedia("(max-width: 860px)").matches) {
            decir(juego ? (juego.frases?.[0] ?? MARCA.robot.presentacion) : MARCA.robot.presentacion);
        }

        // 5. En celular se vuelve arriba para ver el mundo nuevo desde el principio.
        window.scrollTo({ top: 0, behavior: sinMovimiento ? "auto" : "smooth" });
    }

    /** Ficha de un juego: textos, destacados y botones de descarga (el de Android, solo si el juego tiene APK). */
    function llenarFichaJuego(juego) {
        $("ficha-nombre").textContent = juego.nombre;
        $("ficha-version").textContent = `v${juego.version}`;
        $("ficha-genero").textContent = juego.genero;
        $("ficha-resumen").textContent = juego.resumen;
        $("ficha-destacados").replaceChildren(...juego.destacados.map((texto) => h("li", {}, [texto])));
        $("ficha-nota").textContent = juego.nota ?? "";

        const descarga = $("ficha-descarga");
        descarga.dataset.accion = "descargar";
        if (juego.descarga) {
            descarga.href = juego.descarga;
            descarga.removeAttribute("aria-disabled");
            descarga.textContent = "⬇ Descargar para Windows";
            $("ficha-aviso").textContent = "";
        } else {
            descarga.removeAttribute("href");
            descarga.setAttribute("aria-disabled", "true");
            descarga.textContent = "Descargar";
            $("ficha-aviso").textContent = "Muy pronto";
        }

        mostrarAndroid(juego.android);
    }

    /**
     * Muestra el botón de Android con su dirección o lo oculta.
     * @param {string} [direccion] APK del juego; sin ella el botón desaparece.
     */
    function mostrarAndroid(direccion) {
        const android = $("ficha-android");
        android.hidden = !direccion;
        if (direccion) {
            android.href = direccion;
            android.textContent = "⬇ Descargar para Android";
        } else {
            android.removeAttribute("href");
        }
    }

    /** Ficha del rincón: bienvenida, lista de juegos terminados y el botón del dado. */
    function llenarFichaRincon() {
        const r = MARCA.rincon;
        $("ficha-nombre").textContent = r.titulo;
        $("ficha-version").textContent = `${JUEGOS.length} juegos`;
        $("ficha-genero").textContent = r.lema;
        $("ficha-resumen").textContent = r.bienvenida;
        $("ficha-destacados").replaceChildren(
            ...JUEGOS.map((j) => h("li", { class: "hecho" }, [`${j.nombre} · ${j.genero}`]))
        );
        $("ficha-nota").textContent = r.nota;

        const boton = $("ficha-descarga");
        boton.dataset.accion = "azar";
        boton.href = "#";
        boton.removeAttribute("aria-disabled");
        boton.textContent = r.botonAzar;
        mostrarAndroid();
        $("ficha-aviso").textContent = "";
    }

    /** Copia el color de la barra del mundo en la barra del navegador del celular. */
    function pintarColorNavegador() {
        const color = getComputedStyle(raiz).getPropertyValue("--color-navegador").trim();
        if (color) document.querySelector('meta[name="theme-color"]').setAttribute("content", color);
    }

    // ---------- Vitrina ----------

    /** Arma las miniaturas de las capturas del mundo abierto. */
    function armarMiniaturas() {
        $("miniaturas").replaceChildren(
            ...capturas.map((captura, i) => {
                const boton = h(
                    "button",
                    {
                        type: "button",
                        class: "miniatura",
                        "aria-label": captura.texto,
                        "data-sonido": "miniatura",
                        "data-indice": String(i),
                    },
                    [h("img", { src: captura.src, alt: "", width: "160", height: "90" })]
                );
                boton.addEventListener("click", () => {
                    mostrarCaptura(i);
                    reiniciarAutomatico();
                });
                return boton;
            })
        );
    }

    /**
     * Cambia la imagen grande de la vitrina con un pequeño fundido.
     * @param {number} indice Posición de la captura; da la vuelta en los extremos.
     * @param {boolean} [inmediato] Sin fundido (al cambiar de mundo).
     */
    function mostrarCaptura(indice, inmediato = false) {
        capturaActual = (indice + capturas.length) % capturas.length;
        const captura = capturas[capturaActual];
        const imagen = $("captura");

        const poner = () => {
            imagen.src = captura.src;
            imagen.alt = captura.texto;
            $("captura-texto").textContent = captura.texto;
            const juego = juegoPorId(captura.juego);
            if (juego) $("vitrina-entrar").textContent = `${MARCA.rincon.botonEntrar}: ${juego.nombre} ›`;
            imagen.classList.remove("cambiando");
        };

        if (inmediato || sinMovimiento) {
            poner();
        } else {
            imagen.classList.add("cambiando");
            setTimeout(poner, 220);
        }

        document.querySelectorAll(".miniatura").forEach((boton, i) => {
            boton.setAttribute("aria-current", String(i === capturaActual));
        });
    }

    /** Vuelve a empezar el paso automático de capturas (no corre si el sistema pide menos movimiento). */
    function reiniciarAutomatico() {
        clearInterval(temporizador);
        if (sinMovimiento) return;
        temporizador = setInterval(() => mostrarCaptura(capturaActual + 1), PASO_AUTOMATICO);
    }

    // ---------- Momento del día ----------

    const ORDEN_TEMAS = ["auto", "dia", "tarde", "noche"];
    const ICONOS_TEMA = { dia: "☀️", tarde: "🌇", noche: "🌙" };

    /** Aplica el momento del día según el modo elegido (automático usa la hora del reloj). */
    function aplicarTema() {
        const modo = raiz.dataset.modoTema || "auto";
        const tema = modo === "auto" ? window.momentoDelDia() : modo;
        raiz.dataset.tema = tema;
        AUDIO.tonoSegunHora(tema);
        $("cambiar-tema").firstElementChild.textContent = ICONOS_TEMA[tema];
        const nombre = MARCA.temas[tema];
        $("tema-texto").textContent = modo === "auto" ? `${nombre} (auto)` : nombre;
        $("cambiar-tema").setAttribute(
            "aria-label",
            `Momento del día: ${modo === "auto" ? `${MARCA.temas.auto}, ahora ${nombre}` : nombre}. Tocar para cambiar.`
        );
        pintarColorNavegador();
    }

    /** Pasa al siguiente modo: automático → día → tarde → noche → automático. */
    function siguienteTema() {
        const actual = raiz.dataset.modoTema || "auto";
        const modo = ORDEN_TEMAS[(ORDEN_TEMAS.indexOf(actual) + 1) % ORDEN_TEMAS.length];
        raiz.dataset.modoTema = modo;
        try {
            localStorage.setItem("mag:tema", modo);
        } catch {
            /* Sin almacenamiento: dura hasta recargar. */
        }
        aplicarTema();
    }

    // ---------- Bit, el robot ----------

    /**
     * Muestra una frase en el globo de Bit durante unos segundos.
     * @param {string} texto
     */
    function decir(texto) {
        const globo = $("robot-globo");
        globo.textContent = texto;
        globo.classList.add("robot__globo--visible");
        $("robot-zona").classList.remove("robot--salta");
        void globo.offsetWidth;
        $("robot-zona").classList.add("robot--salta");
        clearTimeout(globoTemporizador);
        globoTemporizador = setTimeout(() => globo.classList.remove("robot__globo--visible"), 6500);
    }

    /** Frases que Bit puede decir en el mundo abierto: las del juego y, después, las generales. */
    function frasesDelMundo() {
        const juego = juegoPorId(vistaActual);
        return [...(juego?.frases ?? [MARCA.robot.presentacion]), ...MARCA.robot.frases];
    }

    // ---------- Reproductor ----------

    /** Conecta el panel de música con musica.js y lo mantiene al día. */
    function conectarReproductor() {
        const elegir = $("radio-elegir");
        const volumen = $("radio-volumen");

        MUSICA.alCambiar((e) => {
            // 1. Lista de pistas: automática, las generadas y los MP3 importados.
            const opciones = [
                { id: "auto", nombre: "🎮 Automática (la del mundo)" },
                ...e.pistas.map((p) => ({ id: p.id, nombre: `♪ ${p.nombre}` })),
                ...e.importadas.map((p) => ({ id: p.id, nombre: `📁 ${p.nombre}` })),
            ];
            if (elegir.options.length !== opciones.length) {
                elegir.replaceChildren(...opciones.map((o) => h("option", { value: o.id }, [o.nombre])));
            }
            elegir.value = e.eleccion;

            // 2. Estado: qué suena, pausa y volumen.
            $("radio-pista").textContent = !e.iniciada
                ? "Toca la página para empezar"
                : e.activa
                  ? (e.sonando ?? "—")
                  : "En pausa";
            $("radio-play").textContent = e.activa ? "⏸ Pausa" : "▶ Tocar";
            volumen.value = String(Math.round(e.volumen * 100));
            $("radio-volumen-valor").textContent = `${Math.round(e.volumen * 100)} %`;
            raiz.classList.toggle("con-musica", e.iniciada && e.activa);
        });

        $("radio-play").addEventListener("click", () => MUSICA.alternar());
        $("radio-siguiente").addEventListener("click", () => {
            const valores = [...elegir.options].map((o) => o.value).filter((v) => v !== "auto");
            const i = valores.indexOf(MUSICA.estado().eleccion);
            MUSICA.elegir(valores[(i + 1) % valores.length]);
        });
        elegir.addEventListener("change", () => MUSICA.elegir(elegir.value));
        volumen.addEventListener("input", () => MUSICA.fijarVolumen(Number(volumen.value) / 100));
        $("radio-mp3").addEventListener("change", (evento) => {
            MUSICA.importar(evento.target.files);
            evento.target.value = "";
        });

        const efectos = $("radio-efectos");
        efectos.checked = SONIDOS.activos;
        efectos.addEventListener("change", () => {
            if (efectos.checked !== SONIDOS.activos) SONIDOS.alternar();
        });

        // El panel se cierra al tocar fuera de él.
        document.addEventListener("click", (evento) => {
            const radio = $("radio");
            if (radio.open && !radio.contains(evento.target)) radio.open = false;
        });
    }

    // ---------- Controles ----------

    /** Conecta flechas, teclado, ventanas, robot, tema, sonidos y el primer gesto. */
    function conectarControles() {
        $("anterior").addEventListener("click", () => {
            mostrarCaptura(capturaActual - 1);
            reiniciarAutomatico();
        });
        $("siguiente").addEventListener("click", () => {
            mostrarCaptura(capturaActual + 1);
            reiniciarAutomatico();
        });
        $("vitrina-entrar").addEventListener("click", () => {
            const destino = capturas[capturaActual]?.juego;
            if (destino) {
                SONIDOS.clic("tarjeta", capturaActual);
                irA(destino);
            }
        });
        $("ir-rincon").addEventListener("click", () => irA(RINCON));

        // La vitrina se queda quieta mientras el mouse está encima.
        const vitrina = document.querySelector(".vitrina");
        vitrina.addEventListener("mouseenter", () => clearInterval(temporizador));
        vitrina.addEventListener("mouseleave", reiniciarAutomatico);

        // Flechas del teclado: izquierda/derecha cambian de captura (si no hay una ventana abierta ni se escribe).
        document.addEventListener("keydown", (evento) => {
            if (document.querySelector("dialog[open]")) return;
            if (evento.target.closest?.("input, select")) return;
            if (evento.key === "ArrowLeft") mostrarCaptura(capturaActual - 1);
            else if (evento.key === "ArrowRight") mostrarCaptura(capturaActual + 1);
            else return;
            reiniciarAutomatico();
        });

        // Botón de la ficha: descarga (con festejo) o, en el rincón, un juego al azar.
        $("ficha-descarga").addEventListener("click", (evento) => {
            const boton = evento.currentTarget;
            if (boton.dataset.accion === "azar") {
                evento.preventDefault();
                SONIDOS.clic("boton");
                const otros = JUEGOS.filter((j) => j.id !== vistaActual);
                irA(otros[Math.floor(Math.random() * otros.length)].id);
            } else if (boton.hasAttribute("href")) {
                SONIDOS.descarga();
            } else {
                evento.preventDefault();
            }
        });

        // Botón de Android: mismo festejo que el de Windows.
        $("ficha-android").addEventListener("click", () => SONIDOS.descarga());

        // Ventanas: se abren desde la barra y se cierran con el botón, con Esc o tocando afuera.
        document.querySelectorAll("[data-abrir]").forEach((boton) => {
            boton.addEventListener("click", () => $(boton.dataset.abrir).showModal());
        });
        document.querySelectorAll("dialog").forEach((ventana) => {
            ventana.querySelector("[data-cerrar]").addEventListener("click", () => ventana.close());
            ventana.addEventListener("click", (evento) => {
                if (evento.target === ventana) ventana.close();
            });
        });

        // Bit: cada toque, otra frase.
        $("robot").addEventListener("click", () => {
            const frases = frasesDelMundo();
            fraseActual = (fraseActual + 1) % frases.length;
            SONIDOS.clic("robot", fraseActual);
            decir(frases[fraseActual]);
        });

        // Momento del día: botón y revisión cada minuto (en automático cambia solo al pasar la hora).
        $("cambiar-tema").addEventListener("click", siguienteTema);
        setInterval(() => {
            if ((raiz.dataset.modoTema || "auto") === "auto") aplicarTema();
        }, 60000);

        // Sonidos: un solo oyente para toda la página. Pasar por encima suena una vez por elemento.
        let ultimo = null;
        document.addEventListener("pointerover", (evento) => {
            const elemento = evento.target.closest?.("[data-sonido], .boton-chico, .boton-principal");
            if (elemento === ultimo) return;
            ultimo = elemento;
            if (elemento && evento.pointerType === "mouse") SONIDOS.encima(Number(elemento.dataset.indice ?? 0));
        });
        document.addEventListener("click", (evento) => {
            const elemento = evento.target.closest?.("[data-sonido]");
            if (elemento && elemento.dataset.sonido !== "tarjeta") {
                SONIDOS.clic(elemento.dataset.sonido, Number(elemento.dataset.indice ?? 0));
            } else if (elemento) {
                SONIDOS.clic("tarjeta", Number(elemento.dataset.indice ?? 0));
            }
        });

        // Primer gesto: recién ahí el navegador deja sonar la música.
        const arrancar = () => {
            MUSICA.iniciar();
            AUDIO.tonoSegunHora(raiz.dataset.tema);
            window.removeEventListener("pointerdown", arrancar);
            window.removeEventListener("keydown", arrancar);
        };
        window.addEventListener("pointerdown", arrancar);
        window.addEventListener("keydown", arrancar);

        // Pulso de la música: la página «salta» a tiempo (vistas.css decide cuánto en cada mundo).
        window.addEventListener("mag:pulso", (evento) => {
            if (sinMovimiento) return;
            raiz.classList.add(evento.detail.fuerte ? "pulso-fuerte" : "pulso");
            setTimeout(() => raiz.classList.remove("pulso", "pulso-fuerte"), 140);
        });

        // Si cambia la dirección (#otro-juego, o vacía para el rincón), se abre ese mundo.
        window.addEventListener("hashchange", () => abrirVista(location.hash.slice(1) || RINCON));
    }

    // Arranque: marca, lista, controles, momento del día y el mundo de la dirección (o el rincón).
    aplicarMarca();
    armarLista();
    conectarReproductor();
    conectarControles();
    aplicarTema();
    abrirVista(location.hash.slice(1) || RINCON);
})();
