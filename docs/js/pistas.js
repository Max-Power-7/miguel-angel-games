/**
 * Pistas de música de la web: una para el rincón y una por juego, todas generadas por código en el navegador.
 * Las toca musica.js; aquí solo hay datos.
 *
 * Cada pista tiene:
 * - `id`: el del juego (o `rincon`); la música sigue a la vista que está abierta.
 * - `nombre`: título que muestra el reproductor.
 * - `bpm`, `raiz` (nota MIDI de la tónica) y `escala` (nombre de una de ESCALAS de musica.js).
 * - `kit`: percusión; cada entrada dice qué instrumento de audio.js usa y con qué opciones.
 * - `instrumentos`: bajo, melodía, arpegio y colchón (acordes), con su octava relativa (`oct`).
 * - `capas`: sonidos continuos de ambiente (zumbido, viento, hinchada).
 * - `secciones`: cada una tiene un acorde por compás (grado de la escala) y patrones de 16 pasos
 *   (semicorcheas). En los patrones, `x` toca, `X` toca acentuado, `.` calla y `-` alarga la nota anterior.
 *   En el bajo, `o` toca la octava y `5` la quinta. `relleno` reemplaza la batería del último compás.
 * - `orden`: en qué orden suenan las secciones; al terminar vuelve a empezar con melodías algo distintas.
 */
window.PISTAS = [
    {
        id: "rincon",
        nombre: "El rincón de Miguel",
        bpm: 100,
        raiz: 60,
        escala: "mayor",
        kit: {
            bombo: { inst: "bombo", v: 0.55, f0: 120 },
            palmas: { inst: "palmas", v: 0.16 },
            sonaja: { inst: "ruido", f: 9000, v: 0.05, d: 0.04 },
        },
        instrumentos: {
            bajo: { inst: "punteo", oct: -2, v: 0.28, d: 0.35, corte: 1200 },
            melodia: { inst: "campana", oct: 1, v: 0.13 },
            arpegio: { inst: "punteo", oct: 0, v: 0.07, d: 0.25 },
            colchon: { inst: "colchon", oct: 0, v: 0.025, onda: "triangle", corte: 1800 },
        },
        secciones: {
            A: {
                acordes: [0, 4, 5, 3],
                bateria: { bombo: "x.......x.x.....", palmas: "....x.......x...", sonaja: "x.xxx.xxx.xxx.xx" },
                bajo: "x..x..x.x..x..o.",
                melodia: "x.x.x-..x.xx-...",
                arpegio: "",
                colchon: true,
            },
            B: {
                acordes: [3, 4, 2, 5],
                bateria: { bombo: "x.......x.......", palmas: "....x.......x..x", sonaja: "x.x.x.x.x.x.x.x." },
                bajo: "x...x.5.x...x.o.",
                melodia: "x-.xx-.xx-.x..x.",
                arpegio: "x.x.x.x.x.x.x.x.",
                colchon: true,
            },
            C: {
                acordes: [5, 3, 0, 4],
                bateria: { sonaja: "x...x...x...x..." },
                bajo: "x-------x-------",
                melodia: "x---x---x-x-x---",
                arpegio: "xxxxxxxxxxxxxxxx",
                colchon: true,
            },
        },
        orden: ["A", "A", "B", "A", "C", "B"],
    },
    {
        id: "nivel-cero",
        nombre: "Zumbido amarillo",
        bpm: 66,
        raiz: 50,
        escala: "frigio",
        kit: {
            pasos: { inst: "tambor", f: 60, v: 0.35, d: 0.6 },
            golpe: { inst: "ruido", tipo: "lowpass", f: 300, v: 0.25, d: 0.5 },
            tic: { inst: "ruido", tipo: "bandpass", f: 3800, q: 8, v: 0.05, d: 0.03 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "sine", oct: -2, v: 0.2, a: 0.3 },
            melodia: { inst: "campana", oct: 1, v: 0.09, d: 2.2, desafinada: true },
            colchon: { inst: "colchon", oct: -1, v: 0.03, onda: "sawtooth", corte: 700, a: 1.5 },
        },
        capas: [
            // El zumbido de los tubos fluorescentes: 60 Hz con armónicos y un titileo lento.
            { tipo: "tono", f: 60, onda: "sine", v: 0.12 },
            { tipo: "tono", f: 120, onda: "sawtooth", corte: 900, v: 0.018, lfo: 0.13, lfoCantidad: 0.8 },
            { tipo: "ruido", f: 4200, filtro: "bandpass", q: 3, v: 0.012, lfo: 0.07 },
        ],
        secciones: {
            A: {
                acordes: [0, 0, 1, 0],
                bateria: { tic: "......x........." },
                bajo: "x---------------",
                melodia: "",
                colchon: true,
            },
            B: {
                acordes: [0, 5, 1, 4],
                bateria: { tic: "x.......x......." },
                bajo: "x---------------",
                melodia: "x---..x-----x---",
                colchon: true,
            },
            C: {
                acordes: [1, 0, 1, 6],
                bateria: { pasos: "x.......x.......", golpe: "..............x." },
                bajo: "x-------x-------",
                melodia: "....x-------....",
                colchon: false,
            },
        },
        orden: ["A", "B", "A", "C", "B", "C"],
    },
    {
        id: "tank-sniper",
        nombre: "Fuego desde la loma",
        bpm: 112,
        raiz: 45,
        escala: "menor",
        kit: {
            redoble: { inst: "caja", v: 0.22, f: 2600, d: 0.12 },
            timbal: { inst: "tambor", f: 82, v: 0.55, d: 0.7 },
            platillo: { inst: "ruido", f: 5000, v: 0.1, d: 0.8 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "sawtooth", oct: -1, v: 0.12, d: 0.18, corte: 700 },
            melodia: { inst: "tono", onda: "sawtooth", oct: 1, v: 0.09, a: 0.06, corte: 1900, vibrato: 0.006 },
            colchon: { inst: "colchon", oct: 0, v: 0.035, corte: 1100 },
        },
        secciones: {
            A: {
                acordes: [0, 0, 5, 4],
                bateria: { redoble: "X.xxX.x.X.xxX.x.", timbal: "x.......x......." },
                relleno: { redoble: "XxxxXxxxXxXxXXXX", timbal: "x...x...x.x.x.x." },
                bajo: "x.xxx.xxx.xxx.xx",
                melodia: "",
                colchon: true,
            },
            B: {
                acordes: [0, 5, 2, 6],
                bateria: { redoble: "X.x.X.x.X.xxX.x.", timbal: "x.......x...x...", platillo: "x..............." },
                bajo: "x.xxx.xxx.xxo.oo",
                melodia: "x--.x.x-x---x.x.",
                colchon: true,
            },
            C: {
                acordes: [3, 4, 0, 4],
                bateria: { redoble: "XxxxXxxxXxxxXxxx", timbal: "x...x...x...x..." },
                bajo: "x...x...x...x...",
                melodia: "x-----x-x-----x-",
                colchon: true,
            },
        },
        orden: ["A", "B", "B", "C", "A", "B"],
    },
    {
        id: "guerra-ferrosa",
        nombre: "Colmena de chatarra",
        bpm: 126,
        raiz: 40,
        escala: "frigio",
        kit: {
            bombo: { inst: "bombo", v: 0.85, f0: 160, f1: 40, sucio: 0.25 },
            chapa: { inst: "metal", f: 640, v: 0.09, d: 0.14 },
            caja: { inst: "caja", v: 0.3, f: 1800, cuerpo: 160 },
            hat: { inst: "ruido", f: 9500, v: 0.06, d: 0.03 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "square", oct: -1, v: 0.1, d: 0.12, corte: 900, corteFin: 200, q: 6 },
            melodia: { inst: "tono", onda: "sawtooth", oct: 1, v: 0.07, d: 0.12, corte: 2600 },
            colchon: { inst: "colchon", oct: -1, v: 0.03, corte: 600 },
        },
        capas: [{ tipo: "tono", f: 41.2, onda: "sawtooth", corte: 160, v: 0.06 }],
        secciones: {
            A: {
                acordes: [0, 0, 1, 0],
                bateria: { bombo: "x...x...x...x...", chapa: "..x...x...x...xx", hat: "xxxxxxxxxxxxxxxx" },
                bajo: "xxoxxxoxxxoxxo5x",
                melodia: "",
                colchon: true,
            },
            B: {
                acordes: [0, 5, 1, 6],
                bateria: { bombo: "x...x...x...x.x.", caja: "....x.......x...", chapa: "..x...x...x...x." },
                bajo: "xxoxxxoxxxoxxo5x",
                melodia: "x.x.xx..x.x.x-..",
                colchon: true,
            },
            C: {
                acordes: [1, 1, 0, 0],
                bateria: { bombo: "x.......x.......", caja: "........x.......", chapa: "x.x.x.x.x.x.x.x." },
                relleno: { bombo: "x.x.x.x.xxxxxxxx", caja: "....x...x.x.xxxx" },
                bajo: "x-------x-------",
                melodia: "x---x---x-x-x---",
                colchon: true,
            },
        },
        orden: ["A", "B", "A", "B", "C", "B"],
    },
    {
        id: "furia-de-palitos",
        nombre: "¡Pelea de palitos!",
        bpm: 150,
        raiz: 57,
        escala: "dorico",
        kit: {
            bombo: { inst: "bombo", v: 0.6, f0: 180 },
            caja: { inst: "ruido", tipo: "bandpass", f: 2000, v: 0.22, d: 0.1 },
            hat: { inst: "ruido", f: 10000, v: 0.05, d: 0.025 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "triangle", oct: -2, v: 0.3, d: 0.12 },
            melodia: { inst: "tono", onda: "square", oct: 0, v: 0.07, d: 0.11, vibrato: 0.004 },
            arpegio: { inst: "tono", onda: "square", oct: 1, v: 0.035, d: 0.06 },
        },
        secciones: {
            A: {
                acordes: [0, 6, 5, 4],
                bateria: { bombo: "x...x...x...x...", caja: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
                bajo: "x.o.x.o.x.o.x.o.",
                melodia: "x.xxx.x.x.xxx.x.",
                arpegio: "",
            },
            B: {
                acordes: [3, 4, 0, 0],
                bateria: { bombo: "x..x..x.x..x..x.", caja: "....x.......x.xx", hat: "xxxxxxxxxxxxxxxx" },
                bajo: "x.ox.ox.x.ox.oxo",
                melodia: "x--.x--.x.x.x---",
                arpegio: "xxxxxxxxxxxxxxxx",
            },
            C: {
                acordes: [5, 4, 3, 4],
                bateria: { bombo: "x.......x.......", caja: "....x.......x..." },
                relleno: { bombo: "x.x.x.x.x.x.xxxx", caja: "x.x.x.x.xxxxxxxx" },
                bajo: "x...x...x...x...",
                melodia: "x-x-x-x-x---x---",
                arpegio: "x.x.x.x.x.x.x.x.",
            },
        },
        orden: ["A", "A", "B", "A", "C", "B"],
    },
    {
        id: "legiones-de-oro",
        nombre: "Marcha dorada",
        bpm: 118,
        raiz: 55,
        escala: "mixolidio",
        kit: {
            tambor: { inst: "tambor", f: 130, v: 0.4, d: 0.35 },
            pandereta: { inst: "ruido", f: 7500, v: 0.07, d: 0.09 },
            bombo: { inst: "tambor", f: 70, v: 0.45, d: 0.5 },
        },
        instrumentos: {
            bajo: { inst: "punteo", oct: -2, v: 0.25, d: 0.4, corte: 900 },
            melodia: { inst: "tono", onda: "triangle", oct: 1, v: 0.15, a: 0.03, vibrato: 0.008 },
            arpegio: { inst: "punteo", oct: 0, v: 0.12, d: 0.35 },
            colchon: { inst: "colchon", oct: -1, v: 0.025, corte: 900 },
        },
        secciones: {
            A: {
                acordes: [0, 6, 3, 0],
                bateria: { bombo: "x.......x.......", tambor: "....x.x.....x.x.", pandereta: "x.x.x.x.x.x.x.x." },
                bajo: "x.......x...5...",
                melodia: "x-x.x-x.x---x.x.",
                arpegio: "x.x.x.x.x.x.x.x.",
                colchon: true,
            },
            B: {
                acordes: [3, 4, 6, 0],
                bateria: { bombo: "x...x...x...x...", tambor: "..x...x...x.x.x.", pandereta: "xxxxxxxxxxxxxxxx" },
                bajo: "x...5...x...5...",
                melodia: "x---x-x-x---x---",
                arpegio: "xxxxxxxxxxxxxxxx",
                colchon: true,
            },
            C: {
                acordes: [5, 3, 4, 4],
                bateria: { tambor: "x.......x......." },
                bajo: "x---------------",
                melodia: "x-------x---x---",
                arpegio: "x.x.x.x.x.x.x.x.",
                colchon: true,
            },
        },
        orden: ["A", "A", "B", "C", "A", "B"],
    },
    {
        id: "cancha-brava",
        nombre: "Hinchada brava",
        bpm: 104,
        raiz: 53,
        escala: "mayor",
        kit: {
            surdo: { inst: "tambor", f: 75, v: 0.55, d: 0.45 },
            tamborim: { inst: "ruido", tipo: "bandpass", f: 3200, q: 4, v: 0.14, d: 0.05 },
            ganza: { inst: "ruido", f: 8500, v: 0.05, d: 0.05 },
            silbato: { inst: "tono", onda: "sine", f: 2900, v: 0.06, d: 0.18, vibrato: 0.03, vibratoVel: 30 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "triangle", oct: -2, v: 0.3, d: 0.18 },
            melodia: { inst: "tono", onda: "sawtooth", oct: 0, v: 0.06, d: 0.15, corte: 2400 },
            colchon: { inst: "colchon", oct: 0, v: 0.03, corte: 1600 },
        },
        // La hinchada: ruido de voces que sube y baja.
        capas: [{ tipo: "ruido", f: 900, filtro: "bandpass", q: 0.6, v: 0.04, lfo: 0.09, lfoCantidad: 0.7 }],
        secciones: {
            A: {
                acordes: [0, 3, 4, 0],
                bateria: { surdo: "....X.......X...", tamborim: "x.xx.x.xx.x.xx.x", ganza: "xxxxxxxxxxxxxxxx" },
                bajo: "x..x..x.x..x..x.",
                melodia: "x.x..x.x-.x.x...",
                colchon: true,
            },
            B: {
                acordes: [5, 3, 4, 4],
                bateria: { surdo: "x...X...x...X...", tamborim: "x.xx.x.xx.x.xx.x", ganza: "xxxxxxxxxxxxxxxx" },
                bajo: "x..o..x.x..o..x.",
                melodia: "x--.x--.x--.x...",
                colchon: true,
            },
            C: {
                acordes: [0, 4, 0, 4],
                bateria: { surdo: "X...X...X...X...", silbato: "x...........x..." },
                bajo: "x.......x.......",
                melodia: "x---x---x---x---",
                colchon: true,
            },
        },
        orden: ["A", "B", "A", "C", "B", "A"],
    },
    {
        id: "fronteras-del-eco",
        nombre: "Costa del Eco",
        bpm: 84,
        raiz: 50,
        escala: "dorico",
        kit: {
            guerra: { inst: "tambor", f: 65, v: 0.5, d: 0.8 },
            redoble: { inst: "tambor", f: 160, v: 0.2, d: 0.2 },
            platillo: { inst: "ruido", f: 6000, v: 0.07, d: 1.2 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "triangle", oct: -2, v: 0.25, d: 0.8, a: 0.05 },
            melodia: { inst: "tono", onda: "sawtooth", oct: 0, v: 0.07, a: 0.12, corte: 1300, vibrato: 0.006 },
            arpegio: { inst: "punteo", oct: 1, v: 0.09, d: 0.7, corte: 4200 },
            colchon: { inst: "colchon", oct: 0, v: 0.035, corte: 1200, a: 0.8 },
        },
        capas: [{ tipo: "ruido", f: 500, filtro: "lowpass", v: 0.025, lfo: 0.05 }],
        secciones: {
            A: {
                acordes: [0, 6, 3, 0],
                bateria: {},
                bajo: "x-------x-------",
                melodia: "x-----x-x-------",
                arpegio: "x.x.x.x.x.x.x.x.",
                colchon: true,
            },
            B: {
                acordes: [0, 5, 6, 4],
                bateria: { guerra: "x.....x...x.....", redoble: "....x.x.....xxxx", platillo: "x..............." },
                bajo: "x.....x...x.....",
                melodia: "x---x-x-x---x-x-",
                arpegio: "xxxxxxxxxxxxxxxx",
                colchon: true,
            },
            C: {
                acordes: [3, 4, 0, 0],
                bateria: { guerra: "x.......x......." },
                bajo: "x-------x-------",
                melodia: "x-------x---x---",
                arpegio: "x...x...x...x...",
                colchon: true,
            },
        },
        orden: ["A", "A", "B", "B", "C", "A"],
    },
    {
        id: "pulso-cubico",
        nombre: "Pulso neón",
        bpm: 128,
        raiz: 57,
        escala: "menor",
        // Esta pista hace que la web «salte» con cada pulso (ver app.js y vistas.css).
        pulsa: true,
        kit: {
            bombo: { inst: "bombo", v: 0.85, f0: 150, f1: 45 },
            palmas: { inst: "palmas", v: 0.22 },
            hat: { inst: "ruido", f: 9000, v: 0.08, d: 0.05 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "sawtooth", oct: -2, v: 0.14, d: 0.12, corte: 1200, corteFin: 300, q: 4 },
            melodia: { inst: "tono", onda: "square", oct: 1, v: 0.06, d: 0.14, detune: 8 },
            arpegio: { inst: "tono", onda: "sawtooth", oct: 1, v: 0.04, d: 0.08, corte: 3500 },
            colchon: { inst: "colchon", oct: 0, v: 0.035, corte: 2200 },
        },
        secciones: {
            A: {
                acordes: [0, 5, 2, 6],
                bateria: { bombo: "x...x...x...x...", palmas: "....x.......x...", hat: "..x...x...x...x." },
                bajo: ".xx.oxx..xx.oxx.",
                melodia: "",
                arpegio: "xxxxxxxxxxxxxxxx",
                colchon: true,
            },
            B: {
                acordes: [0, 5, 2, 6],
                bateria: { bombo: "x...x...x...x...", palmas: "....x.......x...", hat: "xxx.xxx.xxx.xxx." },
                bajo: ".xx.oxx..xx.oxx.",
                melodia: "x.x.xx.xx.x.x-x.",
                arpegio: "xxxxxxxxxxxxxxxx",
                colchon: true,
            },
            C: {
                acordes: [5, 6, 0, 0],
                bateria: { hat: "x.x.x.x.x.x.x.x." },
                relleno: { bombo: "x.x.x.x.xxxxxxxx", palmas: "....x...x.x.xxxx" },
                bajo: "x---------------",
                melodia: "x---x---x-x-x---",
                arpegio: "x.x.x.x.x.x.x.x.",
                colchon: true,
            },
        },
        orden: ["A", "B", "B", "C", "B", "A"],
    },
    {
        id: "ascensor-de-anomalias",
        nombre: "Quince pisos abajo",
        bpm: 84,
        raiz: 48,
        escala: "frigio",
        kit: {
            motor: { inst: "tambor", f: 48, v: 0.4, d: 0.5 },
            cadena: { inst: "metal", f: 520, v: 0.035, d: 0.35 },
            rele: { inst: "ruido", tipo: "bandpass", f: 2600, q: 7, v: 0.07, d: 0.03 },
        },
        instrumentos: {
            bajo: { inst: "tono", onda: "triangle", oct: -1, v: 0.18, a: 0.04, corte: 500 },
            // Musiquita de ascensor, pero con la caja un poco desafinada.
            melodia: { inst: "campana", oct: 1, v: 0.085, d: 1.1, desafinada: true },
            arpegio: { inst: "punteo", oct: 0, v: 0.045, d: 0.3 },
            colchon: { inst: "colchon", oct: 0, v: 0.022, onda: "triangle", corte: 900, a: 1.2 },
        },
        // El motor del ascensor, siempre bajando.
        capas: [
            { tipo: "tono", f: 55, onda: "sine", v: 0.09, lfo: 0.2, lfoCantidad: 0.4 },
            { tipo: "ruido", f: 260, filtro: "lowpass", v: 0.03, lfo: 0.08 },
        ],
        secciones: {
            A: {
                acordes: [0, 5, 3, 1],
                bateria: { motor: "x.......x.......", rele: "....x.......x..." },
                bajo: "x---..5-x---..o.",
                melodia: "x..x--..x.x-....",
                arpegio: "",
                colchon: true,
            },
            B: {
                acordes: [3, 5, 1, 0],
                bateria: { motor: "x.....x.x.......", rele: "..x...x...x...x.", cadena: "............x..." },
                bajo: "x-..x-..x-..5-..",
                melodia: "x-x-..x-....x---",
                arpegio: "x...x...x...x...",
                colchon: true,
            },
            C: {
                acordes: [0, 1, 0, 1],
                bateria: { rele: "x...............", cadena: "........x......." },
                bajo: "x---------------",
                melodia: "......x---......",
                colchon: true,
            },
        },
        orden: ["A", "B", "A", "C", "B", "C"],
    },
];
