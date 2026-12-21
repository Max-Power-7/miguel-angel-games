/**
 * Reproductor de música de la web. Toca las pistas de pistas.js con un secuenciador propio y también MP3
 * que importe el visitante.
 *
 * Reglas:
 * 1. Empieza después del primer gesto (clic, toque o tecla), porque los navegadores bloquean el audio antes,
 *    y entra con un fundido de tres segundos al 50 % de volumen por defecto.
 * 2. En modo «automático» la música sigue a la vista: cada juego tiene su pista y al cambiar de juego
 *    una se apaga mientras la otra entra.
 * 3. Cada pista recorre sus secciones en orden y, al dar la vuelta, cambia parte de sus melodías para que
 *    no suene siempre igual.
 * 4. Los MP3 importados se reproducen solo en este navegador: no se suben a ningún lado y se olvidan al cerrar.
 * 5. Volumen, pista elegida y si la música está prendida se guardan en localStorage.
 *
 * Se carga como script clásico y deja `window.MUSICA`. Necesita `window.AUDIO` y `window.PISTAS`.
 */
window.MUSICA = (() => {
    const AUDIO = window.AUDIO;
    const PISTAS = window.PISTAS;
    const CLAVE = "mag:musica";

    /** Escalas como distancias en semitonos desde la tónica. */
    const ESCALAS = {
        mayor: [0, 2, 4, 5, 7, 9, 11],
        menor: [0, 2, 3, 5, 7, 8, 10],
        dorico: [0, 2, 3, 5, 7, 9, 10],
        frigio: [0, 1, 3, 5, 7, 8, 10],
        mixolidio: [0, 2, 4, 5, 7, 9, 10],
    };

    /** Cuánto se adelanta el secuenciador (segundos) y cada cuánto revisa (milisegundos). */
    const ADELANTO = 0.12;
    const REVISION = 25;

    const guardado = leer();
    let volumen = guardado.volumen ?? 0.5;
    let activa = guardado.activa ?? true;
    let eleccion = guardado.pista ?? "auto";
    let vista = "rincon";
    let iniciada = false;

    let reproduccion = null;
    let temporizador = null;
    const importadas = [];
    const reproductorMp3 = new Audio();
    reproductorMp3.loop = true;
    const oyentes = new Set();

    /** Lee las preferencias guardadas; si el almacenamiento falla, usa las de fábrica. */
    function leer() {
        try {
            return JSON.parse(localStorage.getItem(CLAVE)) ?? {};
        } catch {
            return {};
        }
    }

    /** Guarda volumen, encendido y pista (las importadas no se guardan: duran lo que dura la visita). */
    function guardar() {
        try {
            const pista = eleccion.startsWith("mp3:") ? "auto" : eleccion;
            localStorage.setItem(CLAVE, JSON.stringify({ volumen, activa, pista }));
        } catch {
            /* Sin almacenamiento: las preferencias duran hasta recargar. */
        }
    }

    /** Avisa a la interfaz (el reproductor de la barra) que algo cambió. */
    function avisar() {
        const e = estado();
        for (const oyente of oyentes) oyente(e);
    }

    /** Estado actual, para pintar el reproductor. */
    function estado() {
        const pista = pistaQueSuena();
        return {
            iniciada,
            activa,
            volumen,
            eleccion,
            sonando: pista ? pista.nombre : null,
            pistas: PISTAS.map(({ id, nombre }) => ({ id, nombre })),
            importadas: importadas.map(({ nombre }, i) => ({ id: `mp3:${i}`, nombre })),
        };
    }

    /** La pista que corresponde ahora: la elegida a mano o, en automático, la de la vista abierta. */
    function pistaQueSuena() {
        if (eleccion.startsWith("mp3:")) {
            const mp3 = importadas[Number(eleccion.slice(4))];
            return mp3 ? { id: eleccion, nombre: mp3.nombre, mp3 } : null;
        }
        const id = eleccion === "auto" ? vista : eleccion;
        return PISTAS.find((p) => p.id === id) ?? PISTAS[0];
    }

    // ---------- Secuenciador ----------

    /**
     * Generador pseudoaleatorio con semilla (mulberry32): la misma semilla da la misma melodía.
     * @param {string} texto Semilla.
     */
    function azar(texto) {
        let a = 0;
        for (const letra of texto) a = (Math.imul(a ^ letra.charCodeAt(0), 2654435761) + 7) | 0;
        return () => {
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    /**
     * Convierte un grado de la escala en nota MIDI.
     * @param {object} pista
     * @param {number} grado Puede ser negativo o pasar de la octava.
     * @param {number} octava Octavas a sumar.
     */
    function gradoAMidi(pista, grado, octava) {
        const escala = ESCALAS[pista.escala] ?? ESCALAS.mayor;
        const n = escala.length;
        const vueltas = Math.floor(grado / n);
        return pista.raiz + escala[((grado % n) + n) % n] + 12 * (vueltas + octava);
    }

    /**
     * Motivo melódico de un compás: para cada paso, cuántos grados sobre la raíz del acorde va la nota.
     * Los compases 1 y 3 de una sección repiten el mismo motivo, el 2 tiene otro y el 4 (el cierre)
     * cambia en cada vuelta: así la melodía se reconoce pero no se repite idéntica.
     */
    function motivo(r, seccion, compas) {
        const tipo = [0, 1, 0, 2][compas % 4];
        const clave = `${r.pista.id}:${seccion}:${tipo}:${tipo === 2 ? r.vuelta : 0}`;
        if (r.motivos[clave]) return r.motivos[clave];

        // 1. Paseo al azar por la escala, con saltos cortos y sin salirse de un rango cantable.
        const dado = azar(clave);
        const pasos = [];
        let actual = [0, 2, 4][Math.floor(dado() * 3)];
        for (let i = 0; i < 16; i++) {
            // 2. En los tiempos fuertes la nota cae en el acorde, para que suene «afinada» con la armonía.
            if (i % 4 === 0) {
                const delAcorde = [0, 2, 4, 7];
                actual = delAcorde.reduce((a, b) => (Math.abs(b - actual) < Math.abs(a - actual) ? b : a));
            } else {
                actual += [-2, -1, -1, 1, 1, 2][Math.floor(dado() * 6)];
            }
            actual = Math.max(-2, Math.min(9, actual));
            pasos.push(actual);
        }

        // 3. El compás de cierre termina en la raíz del acorde.
        if (tipo === 2) pasos[12] = pasos[13] = pasos[14] = pasos[15] = 0;
        r.motivos[clave] = pasos;
        return pasos;
    }

    /** Cuántos pasos dura una nota: ella más los `-` que la siguen. */
    function largo(patron, paso) {
        let n = 1;
        while (paso + n < 16 && patron[paso + n] === "-") n++;
        return n;
    }

    /**
     * Toca un instrumento con las opciones de la pista.
     * @param {object} ajustes Entrada de `kit` o de `instrumentos` (`inst` y sus opciones).
     */
    function tocar(ajustes, t, destino, extra = {}) {
        const instrumento = AUDIO.INSTRUMENTOS[ajustes.inst];
        if (instrumento) instrumento(t, destino, { ...ajustes, ...extra });
    }

    /**
     * Programa todo lo que suena en un paso (una semicorchea) de la pista.
     * @param {object} r Reproducción en curso.
     * @param {number} t Instante del contexto en que cae el paso.
     */
    function programarPaso(r, t) {
        const pista = r.pista;
        const idSeccion = pista.orden[r.orden];
        const seccion = pista.secciones[idSeccion];
        const paso = r.paso;
        const compas = r.compas;
        const acorde = seccion.acordes[compas];
        const semicorchea = 60 / pista.bpm / 4;
        const ins = pista.instrumentos ?? {};

        // 1. Percusión (en el último compás de la sección entra el relleno, si lo hay).
        const ultimo = compas === seccion.acordes.length - 1;
        const bateria = ultimo && seccion.relleno ? { ...seccion.bateria, ...seccion.relleno } : seccion.bateria;
        for (const [nombre, patron] of Object.entries(bateria ?? {})) {
            const golpe = patron[paso];
            if (golpe !== "x" && golpe !== "X") continue;
            const ajustes = pista.kit[nombre];
            if (ajustes) tocar(ajustes, t, r.salida, golpe === "X" ? { v: (ajustes.v ?? 0.3) * 1.35 } : {});
        }

        // 2. Bajo: raíz del acorde, su octava (`o`) o su quinta (`5`).
        const bajo = seccion.bajo?.[paso];
        if (ins.bajo && (bajo === "x" || bajo === "o" || bajo === "5")) {
            const midi =
                gradoAMidi(pista, acorde + (bajo === "5" ? 4 : 0), ins.bajo.oct ?? -2) + (bajo === "o" ? 12 : 0);
            const n = largo(seccion.bajo, paso);
            tocar(ins.bajo, t, r.salida, { midi, d: n > 1 ? n * semicorchea : (ins.bajo.d ?? semicorchea * 1.5) });
        }

        // 3. Melodía: el motivo de la sección se monta sobre el acorde del compás.
        const nota = seccion.melodia?.[paso];
        if (ins.melodia && (nota === "x" || nota === "X")) {
            const grado = acorde + motivo(r, idSeccion, compas)[paso];
            const n = largo(seccion.melodia, paso);
            tocar(ins.melodia, t, r.salida, {
                midi: gradoAMidi(pista, grado, ins.melodia.oct ?? 0),
                d: n > 1 ? n * semicorchea : (ins.melodia.d ?? semicorchea * 1.6),
            });
        }

        // 4. Arpegio: recorre las notas del acorde hacia arriba.
        if (ins.arpegio && seccion.arpegio?.[paso] === "x") {
            const tonos = [0, 2, 4, 7];
            const grado = acorde + tonos[r.arpegio++ % tonos.length];
            tocar(ins.arpegio, t, r.salida, { midi: gradoAMidi(pista, grado, ins.arpegio.oct ?? 0) });
        }

        // 5. Colchón: el acorde entero, sostenido todo el compás.
        if (ins.colchon && seccion.colchon && paso === 0) {
            const notas = [0, 2, 4].map((g) => gradoAMidi(pista, acorde + g, ins.colchon.oct ?? 0));
            tocar(ins.colchon, t, r.salida, { notas, d: semicorchea * 16 });
        }

        // 6. Pulso para la interfaz (cada negra), sincronizado con lo que se oye.
        if (paso % 4 === 0) {
            const espera = Math.max(0, (t - AUDIO.ctx.currentTime) * 1000);
            const detalle = { fuerte: paso === 0, pista: pista.id };
            setTimeout(() => window.dispatchEvent(new CustomEvent("mag:pulso", { detail: detalle })), espera);
        }
    }

    /** Avanza un paso: compás, sección y vuelta completa. */
    function avanzar(r) {
        r.tiempo += 60 / r.pista.bpm / 4;
        r.paso++;
        if (r.paso < 16) return;
        r.paso = 0;
        r.compas++;
        const seccion = r.pista.secciones[r.pista.orden[r.orden]];
        if (r.compas < seccion.acordes.length) return;
        r.compas = 0;
        r.orden++;
        if (r.orden < r.pista.orden.length) return;
        r.orden = 0;
        r.vuelta++;
    }

    /** Revisa periódicamente y programa los pasos que caen dentro del margen de adelanto. */
    function revisar() {
        const r = reproduccion;
        if (!r) return;
        const ahora = AUDIO.ctx.currentTime;
        // Si la pestaña estuvo dormida, se salta lo atrasado en vez de tocarlo todo de golpe.
        if (r.tiempo < ahora - 0.25) r.tiempo = ahora + 0.05;
        while (r.tiempo < ahora + ADELANTO) {
            programarPaso(r, r.tiempo);
            avanzar(r);
        }
    }

    /** Arranca una pista generada con su propia salida (para poder fundirla al cambiar). */
    function arrancarPista(pista) {
        const ctx = AUDIO.ctx;
        const salida = ctx.createGain();
        salida.gain.setValueAtTime(0.0001, ctx.currentTime);
        salida.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
        salida.connect(AUDIO.busMusica);
        reproduccion = {
            pista,
            salida,
            tiempo: ctx.currentTime + 0.1,
            paso: 0,
            compas: 0,
            orden: 0,
            vuelta: 0,
            arpegio: 0,
            motivos: {},
            capas: (pista.capas ?? []).map((capa) => AUDIO.capaContinua(capa, salida)),
        };
        if (!temporizador) temporizador = setInterval(revisar, REVISION);
    }

    /** Apaga la pista generada con un fundido corto; las notas ya programadas se apagan solas. */
    function detenerPista() {
        const r = reproduccion;
        reproduccion = null;
        if (!r) return;
        const t = AUDIO.ctx.currentTime;
        r.salida.gain.cancelScheduledValues(t);
        r.salida.gain.setValueAtTime(r.salida.gain.value, t);
        r.salida.gain.linearRampToValueAtTime(0.0001, t + 1.2);
        r.capas.forEach((detener) => detener(t));
        setTimeout(() => r.salida.disconnect(), 2600);
    }

    /** Detiene el MP3 importado si está sonando. */
    function detenerMp3() {
        reproductorMp3.pause();
    }

    /** Pone a sonar lo que corresponde según la elección y la vista (o nada si la música está apagada). */
    function sincronizar() {
        if (!iniciada) return avisar();
        const pista = activa ? pistaQueSuena() : null;

        if (!pista || pista.mp3) detenerPista();
        if (!pista || !pista.mp3) detenerMp3();

        if (pista?.mp3) {
            if (reproductorMp3.src !== pista.mp3.url) reproductorMp3.src = pista.mp3.url;
            reproductorMp3.volume = volumen;
            reproductorMp3.play().catch(() => {});
        } else if (pista && reproduccion?.pista.id !== pista.id) {
            detenerPista();
            arrancarPista(pista);
        }
        avisar();
    }

    // ---------- API para la interfaz ----------

    /** Primer gesto del visitante: crea el audio y sube el volumen con un fundido. */
    function iniciar() {
        if (iniciada) return;
        const ctx = AUDIO.despertar();
        if (!ctx) return;
        iniciada = true;
        AUDIO.busMusica.gain.setValueAtTime(0.0001, ctx.currentTime);
        AUDIO.busMusica.gain.linearRampToValueAtTime(volumen, ctx.currentTime + 3);
        sincronizar();
    }

    /** La interfaz avisa que cambió la vista (rincón o un juego). */
    function seguirVista(id) {
        vista = id;
        if (eleccion === "auto") sincronizar();
        else avisar();
    }

    /** Elige una pista: `auto`, el id de una pista o `mp3:<n>`. */
    function elegir(valor) {
        eleccion = valor;
        activa = true;
        guardar();
        iniciar();
        sincronizar();
    }

    /** Prende o apaga la música. */
    function alternar() {
        activa = !activa;
        guardar();
        if (!iniciada) iniciar();
        else sincronizar();
    }

    /** Cambia el volumen (0 a 1). */
    function fijarVolumen(valor) {
        volumen = Math.max(0, Math.min(1, valor));
        guardar();
        if (iniciada) AUDIO.busMusica.gain.setTargetAtTime(volumen, AUDIO.ctx.currentTime, 0.1);
        reproductorMp3.volume = volumen;
        avisar();
    }

    /**
     * Agrega MP3 elegidos por el visitante y pone a sonar el primero.
     * @param {FileList} archivos
     */
    function importar(archivos) {
        const antes = importadas.length;
        for (const archivo of archivos) {
            if (!archivo.type.startsWith("audio/")) continue;
            importadas.push({ nombre: archivo.name.replace(/\.[^.]+$/, ""), url: URL.createObjectURL(archivo) });
        }
        if (importadas.length > antes) elegir(`mp3:${antes}`);
    }

    /** Suscribe una función a los cambios del reproductor y la llama enseguida. */
    function alCambiar(oyente) {
        oyentes.add(oyente);
        oyente(estado());
    }

    return { iniciar, seguirVista, elegir, alternar, fijarVolumen, importar, alCambiar, estado };
})();
