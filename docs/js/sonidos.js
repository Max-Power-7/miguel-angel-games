/**
 * Efectos de sonido de la interfaz: cada mundo (el rincón y cada juego) suena distinto.
 * Al pasar el cursor suena algo suave y al hacer clic algo más marcado; la nota cambia según qué
 * elemento es (tarjeta, captura, flecha, botón) y su posición, para que no suene siempre igual.
 * Descargar un juego tiene su propio festejo.
 *
 * Se pueden apagar desde el reproductor; la preferencia se guarda en localStorage.
 * Se carga como script clásico y deja `window.SONIDOS`. Necesita `window.AUDIO`.
 */
window.SONIDOS = (() => {
    const AUDIO = window.AUDIO;
    const I = AUDIO.INSTRUMENTOS;
    const CLAVE = "mag:efectos";

    let activos = true;
    try {
        activos = localStorage.getItem(CLAVE) !== "no";
    } catch {
        /* Sin almacenamiento: quedan prendidos. */
    }
    let vista = "rincon";
    let ultimoEncima = 0;

    /** Notas de una escala pentatónica para que los efectos «afinen» entre sí. */
    const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
    const nota = (base, i) => AUDIO.hz(base + PENTA[Math.abs(i) % PENTA.length]);

    /**
     * Cómo suena cada mundo. `encima` recibe el índice del elemento; `clic` el tipo y el índice;
     * `descarga` es el festejo del botón de descarga. `d` es el bus de efectos.
     */
    const PERFILES = {
        // Rincón: lápiz sobre papel y un xilófono de juguete.
        rincon: {
            encima: (t, d, i) => I.campana(t, d, { f: nota(84, i), v: 0.06, d: 0.25 }),
            clic: (t, d, tipo, i) => {
                I.ruido(t, d, { tipo: "bandpass", f: 3000, q: 2, v: 0.08, d: 0.05 });
                I.campana(t, d, { f: nota(76, i), v: 0.12, d: 0.4 });
                I.campana(t + 0.07, d, { f: nota(83, i), v: 0.1, d: 0.5 });
            },
            descarga: (t, d) => [72, 76, 79, 84].forEach((m, k) => I.campana(t + k * 0.08, d, { midi: m, v: 0.13 })),
        },
        // Nivel Cero: zumbido de tubo fluorescente y el «clonc» de una cinta VHS.
        "nivel-cero": {
            encima: (t, d) => I.tono(t, d, { f: 120, onda: "sawtooth", v: 0.05, d: 0.09, corte: 2400 }),
            clic: (t, d, tipo, i) => {
                I.tambor(t, d, { f: 55 + (i % 3) * 8, v: 0.4, d: 0.25 });
                I.ruido(t + 0.02, d, { tipo: "bandpass", f: 1200, q: 3, v: 0.12, d: 0.12 });
            },
            descarga: (t, d) => {
                I.ruido(t, d, { f: 3000, v: 0.12, d: 0.6 });
                I.campana(t + 0.3, d, { midi: 62, v: 0.12, d: 1.6, desafinada: true });
            },
        },
        // Tank Sniper: cerrojo del fusil al pasar y cañonazo al hacer clic.
        "tank-sniper": {
            encima: (t, d) => {
                I.ruido(t, d, { tipo: "bandpass", f: 2500, q: 3, v: 0.1, d: 0.03 });
                I.ruido(t + 0.04, d, { tipo: "bandpass", f: 1800, q: 3, v: 0.08, d: 0.03 });
            },
            clic: (t, d, tipo) => {
                const fuerte = tipo === "tarjeta" || tipo === "boton";
                I.bombo(t, d, { f0: 90, f1: 30, v: fuerte ? 0.8 : 0.5, d: 0.5 });
                I.ruido(t, d, { tipo: "lowpass", f: 1800, f2: 200, v: fuerte ? 0.35 : 0.2, d: 0.6 });
            },
            descarga: (t, d) => {
                I.tono(t, d, { f: 1400, desde: 2400, glide: 0.5, onda: "sine", v: 0.05, d: 0.55 });
                I.bombo(t + 0.55, d, { f0: 80, f1: 25, v: 0.9, d: 0.8 });
                I.ruido(t + 0.55, d, { tipo: "lowpass", f: 2000, f2: 150, v: 0.4, d: 1.2 });
            },
        },
        // Guerra Ferrosa: chapas y engranajes.
        "guerra-ferrosa": {
            encima: (t, d, i) => I.metal(t, d, { f: 900 + (i % 4) * 120, v: 0.05, d: 0.08 }),
            clic: (t, d, tipo, i) => {
                I.metal(t, d, { f: 500 + (i % 3) * 90, v: 0.12, d: 0.3 });
                I.bombo(t, d, { f0: 120, v: 0.4, d: 0.2, sucio: 0.15 });
            },
            descarga: (t, d) => {
                I.tono(t, d, { f: 220, desde: 110, glide: 0.4, onda: "sawtooth", v: 0.08, d: 0.5, corte: 1500 });
                I.metal(t + 0.45, d, { f: 700, v: 0.16, d: 0.6 });
            },
        },
        // Furia de Palitos: golpes y barridos de pelea.
        "furia-de-palitos": {
            encima: (t, d) => I.ruido(t, d, { tipo: "bandpass", f: 900, f2: 3500, q: 2, v: 0.09, d: 0.1 }),
            clic: (t, d, tipo, i) => {
                I.bombo(t, d, { f0: 200 + (i % 3) * 40, f1: 60, v: 0.6, d: 0.18 });
                I.ruido(t, d, { tipo: "highpass", f: 2500, v: 0.18, d: 0.07 });
            },
            descarga: (t, d) => {
                [69, 72, 76, 81].forEach((m, k) =>
                    I.tono(t + k * 0.07, d, { midi: m, onda: "square", v: 0.06, d: 0.12 })
                );
                I.bombo(t + 0.3, d, { f0: 220, f1: 50, v: 0.7, d: 0.3 });
            },
        },
        // Legiones de Oro: monedas.
        "legiones-de-oro": {
            encima: (t, d, i) => I.campana(t, d, { f: nota(91, i), v: 0.05, d: 0.18 }),
            clic: (t, d) => {
                I.tono(t, d, { f: 988, onda: "square", v: 0.05, d: 0.08 });
                I.tono(t + 0.08, d, { f: 1319, onda: "square", v: 0.05, d: 0.25 });
            },
            descarga: (t, d) => {
                [67, 72, 76, 79].forEach((m, k) =>
                    I.tono(t + k * 0.12, d, { midi: m, onda: "sawtooth", v: 0.06, d: 0.3, corte: 2200 })
                );
                I.tono(t + 0.48, d, { midi: 84, onda: "sawtooth", v: 0.07, d: 0.9, corte: 2400, vibrato: 0.01 });
            },
        },
        // Cancha Brava: toques de pelota y silbato.
        "cancha-brava": {
            encima: (t, d, i) => I.tambor(t, d, { f: 180 + (i % 4) * 30, v: 0.18, d: 0.08 }),
            clic: (t, d, tipo) => {
                if (tipo === "tarjeta" || tipo === "boton") {
                    I.tono(t, d, { f: 2900, onda: "sine", v: 0.07, d: 0.25, vibrato: 0.03, vibratoVel: 30 });
                } else {
                    I.tambor(t, d, { f: 140, v: 0.4, d: 0.12 });
                }
            },
            descarga: (t, d) => {
                I.ruido(t, d, { tipo: "bandpass", f: 900, q: 0.5, v: 0.25, d: 1.6, a: 0.3 });
                I.tono(t, d, { f: 2900, onda: "sine", v: 0.07, d: 0.2, vibrato: 0.03, vibratoVel: 30 });
                I.tono(t + 0.3, d, { f: 2900, onda: "sine", v: 0.07, d: 0.6, vibrato: 0.03, vibratoVel: 30 });
            },
        },
        // Fronteras del Eco: pergamino, espadas y cuerno de guerra.
        "fronteras-del-eco": {
            encima: (t, d) => I.ruido(t, d, { tipo: "bandpass", f: 4500, q: 1, v: 0.06, d: 0.06 }),
            clic: (t, d, tipo, i) => I.metal(t, d, { f: 1100 + (i % 3) * 150, v: 0.1, d: 0.45 }),
            descarga: (t, d) => {
                I.tono(t, d, { midi: 50, onda: "sawtooth", v: 0.1, a: 0.15, d: 0.7, corte: 900 });
                I.tono(t + 0.7, d, { midi: 57, onda: "sawtooth", v: 0.1, a: 0.1, d: 1.2, corte: 1100 });
            },
        },
        // Pulso Cúbico: notas de sintetizador que suben según el elemento.
        "pulso-cubico": {
            encima: (t, d, i) => I.tono(t, d, { f: nota(69, i), onda: "square", v: 0.04, d: 0.07 }),
            clic: (t, d, tipo, i) => {
                [0, 4, 7].forEach((s, k) =>
                    I.tono(t + k * 0.04, d, { f: nota(69 + s, i), onda: "sawtooth", v: 0.04, d: 0.1, corte: 4000 })
                );
            },
            descarga: (t, d) => {
                I.ruido(t, d, { tipo: "bandpass", f: 400, f2: 8000, q: 2, v: 0.12, d: 0.7 });
                I.bombo(t + 0.7, d, { v: 0.8 });
                [69, 76, 81].forEach((m) =>
                    I.tono(t + 0.7, d, { midi: m, onda: "sawtooth", v: 0.04, d: 0.6, corte: 3000 })
                );
            },
        },
        // Ascensor de Anomalías: relé al pasar, botón de piso con su «ding» y las hojas que se cierran al descargar.
        "ascensor-de-anomalias": {
            encima: (t, d) => I.ruido(t, d, { tipo: "bandpass", f: 2600, q: 6, v: 0.09, d: 0.03 }),
            clic: (t, d, tipo, i) => {
                I.tambor(t, d, { f: 90, v: 0.25, d: 0.08 });
                I.campana(t + 0.04, d, { f: nota(74, i), v: 0.11, d: 0.7 });
            },
            descarga: (t, d) => {
                I.campana(t, d, { midi: 79, v: 0.13, d: 0.8 });
                I.campana(t + 0.28, d, { midi: 75, v: 0.13, d: 1.1 });
                I.ruido(t + 0.4, d, { tipo: "lowpass", f: 700, v: 0.16, d: 0.6 });
                I.tambor(t + 1, d, { f: 60, v: 0.5, d: 0.4 });
            },
        },
    };

    /** Devuelve el perfil de la vista actual, o el del rincón si no hay uno propio. */
    function perfil() {
        return PERFILES[vista] ?? PERFILES.rincon;
    }

    /** Instante y bus listos para sonar, o nada si los efectos están apagados o no hay audio todavía. */
    function preparar() {
        if (!activos) return null;
        const ctx = AUDIO.despertar();
        return ctx ? [ctx.currentTime + 0.01, AUDIO.busEfectos] : null;
    }

    /**
     * Sonido suave al pasar el cursor. No suena más de una vez cada 60 ms para no saturar al recorrer la lista.
     * @param {number} [indice] Posición del elemento (cambia la nota).
     */
    function encima(indice = 0) {
        const ahora = performance.now();
        if (ahora - ultimoEncima < 60) return;
        ultimoEncima = ahora;
        // Antes del primer gesto el navegador no deja sonar nada: no se intenta.
        if (!AUDIO.ctx) return;
        const listo = preparar();
        if (listo) perfil().encima(...listo, indice);
    }

    /**
     * Sonido al hacer clic.
     * @param {string} tipo `tarjeta`, `miniatura`, `flecha`, `boton`, `ventana` o `robot`.
     * @param {number} [indice]
     */
    function clic(tipo, indice = 0) {
        const listo = preparar();
        if (listo) perfil().clic(...listo, tipo, indice);
    }

    /** Festejo al descargar un juego. */
    function descarga() {
        const listo = preparar();
        if (listo) perfil().descarga(...listo);
    }

    /** Prende o apaga los efectos y lo recuerda. */
    function alternar() {
        activos = !activos;
        try {
            localStorage.setItem(CLAVE, activos ? "si" : "no");
        } catch {
            /* Sin almacenamiento: dura hasta recargar. */
        }
        return activos;
    }

    return {
        encima,
        clic,
        descarga,
        alternar,
        get activos() {
            return activos;
        },
        set vista(id) {
            vista = id;
        },
    };
})();
