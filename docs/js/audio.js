/**
 * Base de audio de la web: un único AudioContext con sus buses y los instrumentos sintetizados.
 * Toda la música y los efectos se generan por código (osciladores y ruido): no hay samples ni pistas de terceros.
 *
 * Cadena: instrumentos → bus de música (con filtro según la hora) o bus de efectos → maestro → compresor → parlantes.
 * El contexto se crea recién con el primer gesto del visitante, porque los navegadores bloquean el audio antes.
 *
 * Se carga como script clásico y deja `window.AUDIO`.
 */
window.AUDIO = (() => {
    let ctx = null;
    let maestro = null;
    let busMusica = null;
    let filtroMusica = null;
    let busEfectos = null;
    let ruidoBlanco = null;

    /** Crea el contexto y los buses la primera vez; después devuelve el mismo. */
    function contexto() {
        if (ctx) return ctx;
        const Clase = window.AudioContext || window.webkitAudioContext;
        if (!Clase) return null;
        ctx = new Clase();

        // 1. Compresor final: evita que la suma de capas sature.
        const compresor = ctx.createDynamicsCompressor();
        compresor.threshold.value = -14;
        compresor.ratio.value = 4;
        compresor.connect(ctx.destination);

        // 2. Maestro: el volumen de la música lo maneja musica.js en su propio bus.
        maestro = ctx.createGain();
        maestro.gain.value = 0.9;
        maestro.connect(compresor);

        // 3. Música: pasa por un filtro que de noche la vuelve más suave.
        filtroMusica = ctx.createBiquadFilter();
        filtroMusica.type = "lowpass";
        filtroMusica.frequency.value = 18000;
        filtroMusica.connect(maestro);
        busMusica = ctx.createGain();
        busMusica.gain.value = 0;
        busMusica.connect(filtroMusica);

        // 4. Efectos de interfaz.
        busEfectos = ctx.createGain();
        busEfectos.gain.value = 0.55;
        busEfectos.connect(maestro);

        // 5. Un segundo de ruido blanco que reutilizan todos los instrumentos de percusión.
        ruidoBlanco = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const datos = ruidoBlanco.getChannelData(0);
        for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
        return ctx;
    }

    /** Reanuda el contexto si el navegador lo suspendió (pestaña en segundo plano, primer gesto). */
    function despertar() {
        const c = contexto();
        if (c && c.state === "suspended") c.resume();
        return c;
    }

    /**
     * Frecuencia de una nota MIDI (69 = La 440).
     * @param {number} midi
     */
    function hz(midi) {
        return 440 * 2 ** ((midi - 69) / 12);
    }

    /**
     * Envolvente de volumen: sube en `a` segundos hasta `v`, se sostiene y cae exponencialmente hasta `t + d`.
     * @returns {GainNode}
     */
    function envolvente(t, v, a, d, destino) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + a);
        g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(d, a + 0.01));
        g.connect(destino);
        return g;
    }

    /**
     * Instrumentos. Todos reciben el instante `t` (segundos del contexto), el destino y opciones.
     * Las opciones comunes son `v` (volumen), `d` (duración) y `f` (frecuencia en Hz) o `midi`.
     */
    const INSTRUMENTOS = {
        /** Bombo: seno que cae de `f0` a `f1`. Con `sucio` se le suma un golpe de ruido (industrial). */
        bombo(t, destino, o = {}) {
            const d = o.d ?? 0.32;
            const osc = ctx.createOscillator();
            osc.frequency.setValueAtTime(o.f0 ?? 140, t);
            osc.frequency.exponentialRampToValueAtTime(o.f1 ?? 44, t + 0.11);
            osc.connect(envolvente(t, o.v ?? 0.8, 0.003, d, destino));
            osc.start(t);
            osc.stop(t + d + 0.05);
            if (o.sucio) INSTRUMENTOS.ruido(t, destino, { tipo: "lowpass", f: 900, v: o.sucio, d: 0.08 });
        },

        /** Ruido filtrado: platillos, cajas, palmas, viento y la hinchada (según el filtro). */
        ruido(t, destino, o = {}) {
            const d = o.d ?? 0.06;
            const fuente = ctx.createBufferSource();
            fuente.buffer = ruidoBlanco;
            const filtro = ctx.createBiquadFilter();
            filtro.type = o.tipo ?? "highpass";
            filtro.frequency.setValueAtTime(o.f ?? 7000, t);
            if (o.f2) filtro.frequency.exponentialRampToValueAtTime(o.f2, t + d);
            filtro.Q.value = o.q ?? 0.8;
            fuente.connect(filtro).connect(envolvente(t, o.v ?? 0.2, o.a ?? 0.002, d, destino));
            fuente.start(t, Math.random() * 0.5);
            fuente.stop(t + d + 0.05);
        },

        /** Caja: cuerpo tonal corto más ruido de bordona. */
        caja(t, destino, o = {}) {
            INSTRUMENTOS.ruido(t, destino, {
                tipo: "bandpass",
                f: o.f ?? 2200,
                q: 0.7,
                v: o.v ?? 0.35,
                d: o.d ?? 0.16,
            });
            INSTRUMENTOS.tono(t, destino, { f: o.cuerpo ?? 190, onda: "triangle", v: (o.v ?? 0.35) * 0.6, d: 0.08 });
        },

        /** Palmas: tres ráfagas de ruido muy seguidas. */
        palmas(t, destino, o = {}) {
            for (let i = 0; i < 3; i++) {
                INSTRUMENTOS.ruido(t + i * 0.011, destino, {
                    tipo: "bandpass",
                    f: 1400,
                    q: 1.2,
                    v: o.v ?? 0.3,
                    d: 0.09,
                });
            }
        },

        /** Tambor grave o timbal: seno con caída de afinación más larga que el bombo. */
        tambor(t, destino, o = {}) {
            const d = o.d ?? 0.5;
            const osc = ctx.createOscillator();
            osc.frequency.setValueAtTime(o.f ?? 110, t);
            osc.frequency.exponentialRampToValueAtTime((o.f ?? 110) * 0.6, t + d);
            osc.connect(envolvente(t, o.v ?? 0.5, 0.004, d, destino));
            osc.start(t);
            osc.stop(t + d + 0.05);
            INSTRUMENTOS.ruido(t, destino, { tipo: "lowpass", f: 600, v: (o.v ?? 0.5) * 0.3, d: 0.05 });
        },

        /** Metal: dos cuadradas desafinadas entre sí con filtro pasa banda (chatarra, espadas). */
        metal(t, destino, o = {}) {
            const d = o.d ?? 0.25;
            const f = o.f ?? 820;
            const filtro = ctx.createBiquadFilter();
            filtro.type = "bandpass";
            filtro.frequency.value = f * 2.1;
            filtro.Q.value = 6;
            filtro.connect(envolvente(t, o.v ?? 0.18, 0.001, d, destino));
            for (const relacion of [1, 1.47, 2.09]) {
                const osc = ctx.createOscillator();
                osc.type = "square";
                osc.frequency.value = f * relacion;
                osc.connect(filtro);
                osc.start(t);
                osc.stop(t + d + 0.05);
            }
        },

        /**
         * Tono simple con onda, filtro, vibrato y deslizamiento opcionales: bajo, melodías, silbatos.
         * `corte` aplica un pasa bajos; `desde` desliza la afinación desde otra frecuencia.
         */
        tono(t, destino, o = {}) {
            const d = o.d ?? 0.2;
            const f = o.f ?? hz(o.midi ?? 60);
            const osc = ctx.createOscillator();
            osc.type = o.onda ?? "square";
            osc.frequency.setValueAtTime(o.desde ?? f, t);
            if (o.desde) osc.frequency.exponentialRampToValueAtTime(f, t + (o.glide ?? 0.05));
            if (o.detune) osc.detune.value = o.detune;
            let salida = envolvente(t, o.v ?? 0.15, o.a ?? 0.005, d, destino);
            if (o.corte) {
                const filtro = ctx.createBiquadFilter();
                filtro.type = "lowpass";
                filtro.frequency.setValueAtTime(o.corte, t);
                if (o.corteFin) filtro.frequency.exponentialRampToValueAtTime(o.corteFin, t + d);
                filtro.Q.value = o.q ?? 1;
                filtro.connect(salida);
                salida = filtro;
            }
            if (o.vibrato) {
                const lfo = ctx.createOscillator();
                const cantidad = ctx.createGain();
                lfo.frequency.value = o.vibratoVel ?? 5.5;
                cantidad.gain.value = f * o.vibrato;
                lfo.connect(cantidad).connect(osc.frequency);
                lfo.start(t);
                lfo.stop(t + d + 0.05);
            }
            osc.connect(salida);
            osc.start(t);
            osc.stop(t + d + 0.05);
        },

        /** Campanita (glockenspiel, caja musical): seno con un armónico agudo y caída larga. */
        campana(t, destino, o = {}) {
            const f = o.f ?? hz(o.midi ?? 72);
            INSTRUMENTOS.tono(t, destino, { f, onda: "sine", v: o.v ?? 0.16, d: o.d ?? 0.9, a: 0.002 });
            INSTRUMENTOS.tono(t, destino, { f: f * 2.76, onda: "sine", v: (o.v ?? 0.16) * 0.3, d: 0.25, a: 0.002 });
            if (o.desafinada)
                INSTRUMENTOS.tono(t, destino, { f: f * 1.013, onda: "sine", v: (o.v ?? 0.16) * 0.6, d: o.d ?? 0.9 });
        },

        /** Punteo (laúd, arpa): triangular con un pasa bajos que se cierra rápido. */
        punteo(t, destino, o = {}) {
            INSTRUMENTOS.tono(t, destino, {
                f: o.f ?? hz(o.midi ?? 60),
                onda: o.onda ?? "triangle",
                v: o.v ?? 0.2,
                d: o.d ?? 0.5,
                a: 0.002,
                corte: o.corte ?? 3200,
                corteFin: 500,
            });
        },

        /**
         * Colchón de acordes: varias sierras desafinadas con ataque lento.
         * @param {number[]} o.notas Notas MIDI del acorde.
         */
        colchon(t, destino, o = {}) {
            const d = o.d ?? 2;
            const filtro = ctx.createBiquadFilter();
            filtro.type = "lowpass";
            filtro.frequency.value = o.corte ?? 1400;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(o.v ?? 0.05, t + (o.a ?? 0.4));
            g.gain.setValueAtTime(o.v ?? 0.05, t + d * 0.75);
            g.gain.linearRampToValueAtTime(0.0001, t + d);
            filtro.connect(g).connect(destino);
            for (const midi of o.notas ?? [60, 64, 67]) {
                for (const desvio of [-7, 7]) {
                    const osc = ctx.createOscillator();
                    osc.type = o.onda ?? "sawtooth";
                    osc.frequency.value = hz(midi);
                    osc.detune.value = desvio;
                    osc.connect(filtro);
                    osc.start(t);
                    osc.stop(t + d + 0.05);
                }
            }
        },
    };

    /**
     * Capa continua (zumbido, viento, hinchada) que suena hasta que se llama a la función devuelta.
     * @param {{tipo: "tono"|"ruido", f: number, onda?: OscillatorType, filtro?: BiquadFilterType, q?: number,
     *          v: number, lfo?: number, lfoCantidad?: number}} o
     * @param {AudioNode} destino
     * @returns {(t: number) => void} Detiene la capa en el instante `t`.
     */
    function capaContinua(o, destino) {
        const t = ctx.currentTime;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(o.v, t + 2);
        g.connect(destino);

        let fuente;
        if (o.tipo === "ruido") {
            fuente = ctx.createBufferSource();
            fuente.buffer = ruidoBlanco;
            fuente.loop = true;
        } else {
            fuente = ctx.createOscillator();
            fuente.type = o.onda ?? "sine";
            fuente.frequency.value = o.f;
        }
        const filtro = ctx.createBiquadFilter();
        filtro.type = o.filtro ?? "lowpass";
        filtro.frequency.value = o.tipo === "ruido" ? o.f : (o.corte ?? 20000);
        filtro.Q.value = o.q ?? 0.7;
        fuente.connect(filtro).connect(g);

        // Vaivén lento del volumen (luces que titilan, hinchada que sube y baja).
        let lfo = null;
        if (o.lfo) {
            lfo = ctx.createOscillator();
            const cantidad = ctx.createGain();
            lfo.frequency.value = o.lfo;
            cantidad.gain.value = o.v * (o.lfoCantidad ?? 0.5);
            lfo.connect(cantidad).connect(g.gain);
            lfo.start(t);
        }
        fuente.start(t);

        return (fin) => {
            g.gain.cancelScheduledValues(fin);
            g.gain.setValueAtTime(g.gain.value, fin);
            g.gain.linearRampToValueAtTime(0.0001, fin + 1.2);
            fuente.stop(fin + 1.3);
            if (lfo) lfo.stop(fin + 1.3);
        };
    }

    /**
     * Ajusta el filtro de la música según la hora: de día abierto, de tarde algo más cálido y de noche suave.
     * @param {"dia"|"tarde"|"noche"} tema
     */
    function tonoSegunHora(tema) {
        if (!ctx) return;
        const corte = { dia: 18000, tarde: 7000, noche: 3200 }[tema] ?? 18000;
        filtroMusica.frequency.setTargetAtTime(corte, ctx.currentTime, 0.8);
    }

    return {
        contexto,
        despertar,
        hz,
        INSTRUMENTOS,
        capaContinua,
        tonoSegunHora,
        get ctx() {
            return ctx;
        },
        get busMusica() {
            return busMusica;
        },
        get busEfectos() {
            return busEfectos;
        },
    };
})();
