/**
 * Lógica de la página: arma la lista de juegos, muestra la ficha y las capturas del juego elegido,
 * y maneja las ventanas de «Sobre mí» y «Créditos» y el cambio de modo noche/día.
 *
 * Lee `window.MARCA` (js/marca.js) y `window.JUEGOS` (js/juegos.js). Es un script clásico, sin módulos,
 * para que la página funcione también abriendo index.html con doble clic.
 */
(() => {
    const MARCA = window.MARCA;
    const JUEGOS = window.JUEGOS;
    const $ = (id) => document.getElementById(id);

    /** Segundos entre captura y captura cuando nadie toca la vitrina. */
    const PASO_AUTOMATICO = 6000;
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let juegoActual = null;
    let capturaActual = 0;
    let temporizador = null;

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

    /** Copia los textos de la marca en la página (nombre, lema, autor, Sobre mí y Créditos). */
    function aplicarMarca() {
        document.querySelectorAll("[data-marca]").forEach((nodo) => {
            nodo.textContent = MARCA[nodo.dataset.marca];
        });
        $("sobre-mi-texto").replaceChildren(...MARCA.sobreMi.map((parrafo) => h("p", {}, [parrafo])));
        $("creditos-lista").replaceChildren(
            ...MARCA.creditos.flatMap(([rol, nombre]) => [h("dt", {}, [rol]), h("dd", {}, [nombre])])
        );
    }

    /** Arma la columna de la derecha con una tarjeta por juego. */
    function armarLista() {
        $("lista-cuenta").textContent = `(${JUEGOS.length})`;
        const tarjetas = JUEGOS.map((juego) => {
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
                { type: "button", class: "tarjeta", "data-juego": juego.id, "aria-pressed": "false" },
                [portada, textos]
            );
            boton.style.setProperty("--color", juego.color);
            boton.addEventListener("click", () => {
                elegirJuego(juego.id);
                // En celular la vitrina queda arriba: se sube para ver el juego elegido.
                if (window.matchMedia("(max-width: 860px)").matches) {
                    $("captura").scrollIntoView({ behavior: sinMovimiento ? "auto" : "smooth", block: "center" });
                }
            });
            return h("li", {}, [boton]);
        });
        $("lista").replaceChildren(...tarjetas);
    }

    /**
     * Muestra un juego: cambia el color de acento, llena la ficha y arma las miniaturas.
     * @param {string} id Identificador del juego; si no existe, se muestra el primero.
     */
    function elegirJuego(id) {
        // 1. Se busca el juego; uno desconocido (por ejemplo una dirección vieja) cae en el primero.
        const juego = JUEGOS.find((j) => j.id === id) ?? JUEGOS[0];
        juegoActual = juego;
        document.documentElement.style.setProperty("--acento", juego.color);

        // 2. Ficha: textos, destacados y botón de descarga (desactivado mientras no haya una descarga pública).
        $("ficha-nombre").textContent = juego.nombre;
        $("ficha-version").textContent = `v${juego.version}`;
        $("ficha-genero").textContent = juego.genero;
        $("ficha-resumen").textContent = juego.resumen;
        $("ficha-destacados").replaceChildren(...juego.destacados.map((texto) => h("li", {}, [texto])));
        $("ficha-nota").textContent = juego.nota ?? "";

        const descarga = $("ficha-descarga");
        if (juego.descarga) {
            descarga.href = juego.descarga;
            descarga.removeAttribute("aria-disabled");
            descarga.textContent = "Descargar para Windows";
            $("ficha-aviso").textContent = "";
        } else {
            descarga.removeAttribute("href");
            descarga.setAttribute("aria-disabled", "true");
            descarga.textContent = "Descargar";
            $("ficha-aviso").textContent = "Muy pronto";
        }

        // 3. Lista: se marca la tarjeta elegida.
        document.querySelectorAll(".tarjeta").forEach((tarjeta) => {
            tarjeta.setAttribute("aria-pressed", String(tarjeta.dataset.juego === juego.id));
        });

        // 4. Miniaturas de las capturas; la vitrina arranca en la portada.
        $("miniaturas").replaceChildren(
            ...juego.capturas.map((captura, i) => {
                const boton = h("button", { type: "button", class: "miniatura", "aria-label": captura.texto }, [
                    h("img", { src: captura.src, alt: "", width: "160", height: "90" }),
                ]);
                boton.addEventListener("click", () => {
                    mostrarCaptura(i);
                    reiniciarAutomatico();
                });
                return boton;
            })
        );
        mostrarCaptura(0, true);
        reiniciarAutomatico();

        // 5. La dirección guarda el juego elegido (#tank-sniper) para poder compartirlo.
        if (location.hash.slice(1) !== juego.id) history.replaceState(null, "", `#${juego.id}`);
        document.title = `${juego.nombre} · ${MARCA.nombre}`;
    }

    /**
     * Cambia la imagen grande de la vitrina con un pequeño fundido.
     * @param {number} indice Posición de la captura; da la vuelta en los extremos.
     * @param {boolean} [inmediato] Sin fundido (al cambiar de juego).
     */
    function mostrarCaptura(indice, inmediato = false) {
        const capturas = juegoActual.capturas;
        capturaActual = (indice + capturas.length) % capturas.length;
        const captura = capturas[capturaActual];
        const imagen = $("captura");

        const poner = () => {
            imagen.src = captura.src;
            imagen.alt = captura.texto;
            $("captura-texto").textContent = captura.texto;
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

    /** Conecta flechas, teclado, ventanas y el botón de tema. */
    function conectarControles() {
        $("anterior").addEventListener("click", () => {
            mostrarCaptura(capturaActual - 1);
            reiniciarAutomatico();
        });
        $("siguiente").addEventListener("click", () => {
            mostrarCaptura(capturaActual + 1);
            reiniciarAutomatico();
        });

        // La vitrina se queda quieta mientras el mouse está encima.
        const vitrina = document.querySelector(".vitrina");
        vitrina.addEventListener("mouseenter", () => clearInterval(temporizador));
        vitrina.addEventListener("mouseleave", reiniciarAutomatico);

        // Flechas del teclado: izquierda/derecha cambian de captura (si no hay una ventana abierta).
        document.addEventListener("keydown", (evento) => {
            if (document.querySelector("dialog[open]")) return;
            if (evento.key === "ArrowLeft") mostrarCaptura(capturaActual - 1);
            else if (evento.key === "ArrowRight") mostrarCaptura(capturaActual + 1);
            else return;
            reiniciarAutomatico();
        });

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

        // Tema: noche por defecto; el elegido se recuerda en este navegador.
        const botonTema = $("cambiar-tema");
        const pintarBotonTema = () => {
            const dia = document.documentElement.dataset.theme === "light";
            botonTema.firstElementChild.textContent = dia ? "🌙" : "☀️";
            botonTema.setAttribute("aria-label", dia ? "Cambiar a modo noche" : "Cambiar a modo día");
        };
        botonTema.addEventListener("click", () => {
            const nuevo = document.documentElement.dataset.theme === "light" ? "dark" : "light";
            document.documentElement.dataset.theme = nuevo;
            try {
                localStorage.setItem("tema", nuevo);
            } catch {
                /* Sin almacenamiento: el cambio dura hasta recargar. */
            }
            pintarBotonTema();
        });
        pintarBotonTema();

        // Si cambia la dirección (#otro-juego), se muestra ese juego.
        window.addEventListener("hashchange", () => elegirJuego(location.hash.slice(1)));
    }

    // Arranque: marca, lista, controles y el juego de la dirección (o el primero).
    aplicarMarca();
    armarLista();
    conectarControles();
    elegirJuego(location.hash.slice(1));
})();
