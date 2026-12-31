/**
 * Fondos animados de cada mundo: el rincón (cuaderno) y uno por juego.
 * Cada escena es un dibujo SVG hecho a mano en código (sin imágenes externas) que se pone detrás de las cajas.
 * Los colores no están aquí: salen de vistas.css según el mundo y el momento del día (día, tarde o noche).
 *
 * El marcado es fijo y lo escribe este archivo; nunca lleva datos del visitante ni de juegos.js, por eso se
 * puede insertar como HTML sin riesgo.
 *
 * Se carga como script clásico y deja `window.ESCENAS` con `montar(id, contenedor, capa)`.
 */
window.ESCENAS = (() => {
    /** Envuelve el dibujo en un SVG que llena la pantalla y se recorta desde abajo. */
    const svg = (contenido, extra = "") =>
        `<svg class="escena__svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">${contenido}</svg>${extra}`;

    /**
     * Repite un trozo de SVG `n` veces.
     * @param {number} n
     * @param {(i: number) => string} hacer
     */
    const repetir = (n, hacer) => Array.from({ length: n }, (_, i) => hacer(i)).join("");

    /** Número pseudoaleatorio fijo (siempre el mismo para el mismo `i`), para que el dibujo no cambie al recargar. */
    const fijo = (i, semilla = 1) => {
        const x = Math.sin(i * 12.9898 + semilla * 78.233) * 43758.5453;
        return x - Math.floor(x);
    };

    // ---------- Rincón: el cuaderno de Miguel ----------
    const rincon = svg(`
        <g class="e-sol"><circle cx="1440" cy="130" r="58"/>${repetir(
            12,
            (i) =>
                `<line x1="1440" y1="130" x2="${1440 + Math.cos((i * Math.PI) / 6) * 105}" y2="${130 + Math.sin((i * Math.PI) / 6) * 105}"/>`
        )}</g>
        <g class="e-luna"><path d="M1460 70 a70 70 0 1 0 40 120 a56 56 0 1 1 -40 -120z"/></g>
        <g class="e-estrellas">${repetir(
            14,
            (i) =>
                `<path style="--d:${(fijo(i) * 3).toFixed(2)}s" transform="translate(${80 + fijo(i, 2) * 1440} ${40 + fijo(i, 3) * 260}) scale(${0.6 + fijo(i, 4) * 0.8})" d="M0 -14 L4 -4 L14 -4 L6 3 L9 14 L0 7 L-9 14 L-6 3 L-14 -4 L-4 -4 Z"/>`
        )}</g>
        <g class="e-garabato">
            <path d="M70 760 q30 -60 60 0 t60 0 t60 0"/>
            <path d="M120 560 c-40 0 -40 -50 0 -50 c60 0 60 80 0 80 c-90 0 -90 -120 0 -120"/>
            <path d="M1500 560 l20 -50 l20 50 l-50 -32 h60 z"/>
            <path d="M1430 820 q40 -40 80 0 q-40 40 -80 0z M1470 800 v40"/>
            <path d="M60 300 l40 20 l-40 20 M110 300 l40 20 l-40 20"/>
            <path d="M1520 700 h-60 m0 0 l15 -15 m-15 15 l15 15"/>
        </g>
        <g class="e-control" transform="translate(40 830) rotate(-8)">
            <rect x="0" y="0" width="150" height="70" rx="35"/>
            <path d="M30 35 h30 M45 20 v30"/><circle cx="105" cy="28" r="7"/><circle cx="122" cy="44" r="7"/>
        </g>
        <g class="e-cohete" transform="translate(1480 300) rotate(20)">
            <path d="M0 -60 q25 30 20 80 h-40 q-5 -50 20 -80z"/><circle cx="0" cy="-10" r="9"/>
            <path d="M-20 20 l-18 22 h18 M20 20 l18 22 h-18"/><path class="e-fuego" d="M-12 24 q12 40 24 0"/>
        </g>
        <text class="e-nota" x="1330" y="880" transform="rotate(-6 1330 880)">¡GG!</text>
        <g class="e-avion"><path d="M0 0 L90 30 L0 60 L20 30 Z M20 30 L90 30"/></g>
    `);

    // ---------- Nivel Cero: los Backrooms en cinta VHS ----------
    const nivelCero = svg(`
        ${repetir(9, (i) => `<line class="e-junta" x1="${i * 200}" y1="0" x2="${i * 200}" y2="800"/>`)}
        <rect class="e-puerta" x="40" y="330" width="150" height="470"/>
        <rect class="e-puerta" x="1430" y="380" width="120" height="420"/>
        <g class="e-ojos"><ellipse cx="96" cy="470" rx="7" ry="4"/><ellipse cx="128" cy="470" rx="7" ry="4"/></g>
        <rect class="e-alfombra" x="0" y="790" width="1600" height="110"/>
        ${repetir(
            7,
            (i) =>
                `<ellipse class="e-mancha" cx="${fijo(i, 5) * 1600}" cy="${820 + fijo(i, 6) * 60}" rx="${60 + fijo(i, 7) * 90}" ry="${10 + fijo(i, 8) * 14}"/>`
        )}
        ${repetir(
            6,
            (i) =>
                `<g class="e-luz" style="--d:${(fijo(i, 9) * 5).toFixed(2)}s"><rect x="${70 + i * 270}" y="10" width="190" height="34" rx="3"/><rect class="e-luz__brillo" x="${40 + i * 270}" y="44" width="250" height="160"/></g>`
        )}
    `);

    /** Lo que va sobre las cajas en cada mundo (capa `.pantalla`): por ahora, el texto de la cámara VHS. */
    const CAPAS = {
        "nivel-cero": `<div class="vhs"><span class="vhs__play">▶ PLAY</span><span class="vhs__sp">SP</span><span class="vhs__hora" id="vhs-hora"></span></div>`,
        // El indicador de piso baja del 15 a la planta baja; la tira de números la mueve el CSS.
        "ascensor-de-anomalias": `<div class="indicador"><span class="indicador__flecha">▼</span><span class="indicador__visor"><span class="indicador__tira">${Array.from({ length: 16 }, (_, i) => `<b>${15 - i || "PB"}</b>`).join("")}</span></span></div>`,
    };

    // ---------- Tank Sniper: campo de batalla visto desde la loma ----------
    const tankSniper = svg(`
        <circle class="e-astro" cx="1220" cy="210" r="70"/>
        <g class="e-helicoptero">
            <ellipse cx="0" cy="0" rx="46" ry="16"/><rect x="30" y="-6" width="80" height="8"/>
            <rect x="-6" y="-26" width="12" height="12"/><rect class="e-helice" x="-70" y="-30" width="140" height="5"/>
            <line x1="-24" y1="16" x2="-24" y2="28"/><line x1="24" y1="16" x2="24" y2="28"/><line x1="-40" y1="28" x2="40" y2="28"/>
        </g>
        <path class="e-cerro-lejos" d="M0 560 Q200 470 420 540 T860 520 T1300 500 T1600 540 V900 H0Z"/>
        <circle class="e-explosion" cx="420" cy="560" r="40"/>
        <circle class="e-explosion e-explosion--2" cx="980" cy="530" r="30"/>
        ${repetir(
            6,
            (i) =>
                `<circle class="e-humo" style="--d:${(i * 0.9).toFixed(1)}s" cx="${400 + (i % 3) * 300}" cy="560" r="${26 + (i % 3) * 10}"/>`
        )}
        <path class="e-cerro" d="M0 650 Q300 560 640 640 T1300 610 T1600 640 V900 H0Z"/>
        <path class="e-cerro-cerca" d="M0 780 Q260 700 560 760 Q900 830 1150 700 Q1350 600 1600 690 V900 H0Z"/>
        <g class="e-tanque" transform="translate(1300 640)">
            <rect x="-90" y="0" width="180" height="40" rx="18"/>
            <rect x="-55" y="-34" width="100" height="38" rx="10"/>
            <rect class="e-canon" x="40" y="-24" width="130" height="12" rx="4"/>
            ${repetir(5, (i) => `<circle class="e-rueda" cx="${-68 + i * 34}" cy="30" r="12"/>`)}
        </g>
        ${repetir(
            14,
            (i) =>
                `<rect class="e-saco" x="${i * 120 + (i % 2) * 40}" y="${846 - (i % 2) * 20}" width="120" height="54" rx="26"/>`
        )}
    `);

    // ---------- Vigías: Guerra Ferrosa: Ciudad Bastión contra la Colmena de chatarra ----------
    const guerraFerrosa = svg(`
        <defs><pattern id="e-peligro" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="30" height="60" class="e-peligro__a"/><rect x="30" width="30" height="60" class="e-peligro__b"/></pattern></defs>
        ${repetir(
            3,
            (i) =>
                `<polygon class="e-foco" style="--d:${i * 2.3}s" points="${300 + i * 500},900 ${250 + i * 500},0 ${350 + i * 500},0"/>`
        )}
        ${repetir(16, (i) => {
            const alto = 180 + fijo(i, 11) * 320;
            return `<rect class="e-edificio" x="${i * 100}" y="${820 - alto}" width="${86 + fijo(i, 12) * 20}" height="${alto + 80}"/>`;
        })}
        ${repetir(
            40,
            (i) =>
                `<rect class="e-ventana" style="--d:${(fijo(i, 13) * 6).toFixed(2)}s" x="${Math.floor(fijo(i, 14) * 16) * 100 + 20 + (i % 3) * 22}" y="${560 + fijo(i, 15) * 220}" width="12" height="16"/>`
        )}
        ${repetir(4, (i) => {
            const x = 180 + i * 400;
            const y = 760 - (i % 2) * 50;
            return `<g class="e-bicho" style="--d:${i * 0.7}s" transform="translate(${x} ${y})">
                <path d="M-60 0 L-40 -50 L-10 -70 L30 -62 L58 -30 L60 0 Z"/>
                <path class="e-pata" d="M-40 0 L-56 40 M-10 0 L-16 44 M20 0 L26 44 M48 0 L64 40"/>
                <circle class="e-nucleo" cx="2" cy="-30" r="13"/></g>`;
        })}
        ${repetir(
            8,
            (i) =>
                `<circle class="e-chispa" style="--d:${(fijo(i, 16) * 3).toFixed(2)}s" cx="${fijo(i, 17) * 1600}" cy="0" r="3"/>`
        )}
        <rect x="0" y="866" width="1600" height="34" fill="url(#e-peligro)"/>
    `);

    // ---------- Furia de Palitos: arena de pelea ----------
    const palito = (lado) => `
        <g class="e-palito e-palito--${lado}">
            <circle cx="0" cy="-150" r="22"/>
            <path d="M0 -128 L0 -50 M0 -50 L-30 0 M0 -50 L30 0"/>
            <path class="e-brazo-atras" d="M0 -110 L-34 -84 L-20 -60"/>
            <path class="e-brazo-golpe" d="M0 -110 L30 -100 L62 -108"/>
        </g>`;
    const furiaDePalitos = svg(`
        ${repetir(
            24,
            (i) =>
                `<line class="e-velocidad" style="--d:${(fijo(i, 18) * 1.5).toFixed(2)}s" x1="800" y1="520" x2="${800 + Math.cos((i / 24) * Math.PI * 2) * 1400}" y2="${520 + Math.sin((i / 24) * Math.PI * 2) * 1400}"/>`
        )}
        <text class="e-vs" x="800" y="560" text-anchor="middle">VS</text>
        <polygon class="e-foco-arena" points="640,0 960,0 1250,860 350,860"/>
        <ellipse class="e-piso" cx="800" cy="860" rx="640" ry="70"/>
        <g transform="translate(560 840)">${palito("izq")}</g>
        <g transform="translate(1040 840) scale(-1 1)">${palito("der")}</g>
        ${repetir(
            18,
            (i) =>
                `<circle class="e-elemento e-elemento--${["fuego", "rayo", "hielo", "veneno", "sombra", "espada"][i % 6]}" style="--d:${(fijo(i, 19) * 5).toFixed(2)}s" cx="${fijo(i, 20) * 1600}" cy="900" r="${5 + fijo(i, 21) * 7}"/>`
        )}
    `);

    // ---------- Legiones de Oro: la batalla en un solo carril ----------
    const castillo = (x, lado) => `
        <g class="e-castillo e-castillo--${lado}" transform="translate(${x} 720)">
            <rect x="-70" y="-170" width="140" height="170"/>
            <rect x="-100" y="-230" width="50" height="230"/><rect x="50" y="-230" width="50" height="230"/>
            <path d="M-100 -230 v-18 h12 v18 h14 v-18 h12 v18 M50 -230 v-18 h12 v18 h14 v-18 h12 v18"/>
            <path class="e-puerta-castillo" d="M-26 0 v-60 a26 26 0 0 1 52 0 v60z"/>
            <line x1="${lado === "azul" ? -75 : 75}" y1="-248" x2="${lado === "azul" ? -75 : 75}" y2="-320"/>
            <path class="e-bandera" d="M${lado === "azul" ? -75 : 75} -320 l${lado === "azul" ? 60 : -60} 16 l${lado === "azul" ? -60 : 60} 16z"/>
            <circle class="e-antorcha" cx="-40" cy="-120" r="10"/><circle class="e-antorcha" cx="40" cy="-120" r="10"/>
        </g>`;
    const guerrero = (i, lado) => `
        <g class="e-guerrero e-guerrero--${lado}" style="--d:${i * 1.6}s">
            <circle cx="0" cy="-44" r="10"/><rect x="-10" y="-34" width="20" height="26" rx="4"/>
            <path d="M-6 -8 v14 M6 -8 v14"/><line class="e-lanza" x1="14" y1="-60" x2="14" y2="0"/>
        </g>`;
    const legionesDeOro = svg(`
        <circle class="e-astro" cx="800" cy="170" r="70"/>
        ${repetir(
            4,
            (i) =>
                `<g class="e-nube" style="--d:${i * -14}s" transform="translate(0 ${90 + i * 70})"><ellipse cx="0" cy="0" rx="90" ry="28"/><ellipse cx="50" cy="-18" rx="56" ry="30"/></g>`
        )}
        <path class="e-cerro" d="M0 620 Q400 500 800 600 T1600 580 V900 H0Z"/>
        <rect class="e-carril" x="0" y="720" width="1600" height="90"/>
        <path class="e-carril__borde" d="M0 720 H1600 M0 810 H1600"/>
        ${castillo(150, "azul")}${castillo(1450, "rojo")}
        <g transform="translate(0 780)">${repetir(4, (i) => guerrero(i, "azul"))}${repetir(4, (i) => guerrero(i, "rojo"))}</g>
        ${repetir(
            10,
            (i) =>
                `<g class="e-moneda" style="--d:${(fijo(i, 22) * 6).toFixed(2)}s" transform="translate(${100 + fijo(i, 23) * 1400} 0)"><ellipse cx="0" cy="0" rx="14" ry="14"/><text x="0" y="5" text-anchor="middle">$</text></g>`
        )}
    `);

    // ---------- Cancha Brava: el estadio cerrado ----------
    const canchaBrava = svg(`
        <rect class="e-tribuna" x="0" y="0" width="1600" height="250"/>
        ${repetir(
            90,
            (i) =>
                `<circle class="e-hincha e-hincha--${i % 3}" style="--d:${(fijo(i, 24) * 2).toFixed(2)}s" cx="${(i % 30) * 54 + 20 + (Math.floor(i / 30) % 2) * 27}" cy="${60 + Math.floor(i / 30) * 60}" r="13"/>`
        )}
        ${repetir(
            8,
            (i) =>
                `<circle class="e-flash" style="--d:${(fijo(i, 25) * 4).toFixed(2)}s" cx="${fijo(i, 26) * 1600}" cy="${40 + fijo(i, 27) * 180}" r="6"/>`
        )}
        <rect class="e-pared" x="0" y="240" width="1600" height="26"/>
        <g class="e-lineas">
            <rect x="60" y="300" width="1480" height="580"/>
            <line x1="800" y1="300" x2="800" y2="880"/>
            <circle cx="800" cy="590" r="110"/><circle cx="800" cy="590" r="6" class="e-punto"/>
            <rect x="60" y="440" width="190" height="300"/><rect x="1350" y="440" width="190" height="300"/>
            <rect x="60" y="520" width="70" height="140"/><rect x="1470" y="520" width="70" height="140"/>
        </g>
        ${[120, 1480]
            .map(
                (x) =>
                    `<g class="e-torre"><polygon class="e-cono" points="${x - 40},40 ${x + 40},40 ${x === 120 ? 900 : 700},900 ${x === 120 ? 300 : 100},900"/><rect x="${x - 50}" y="10" width="100" height="40" rx="6" class="e-lampara"/></g>`
            )
            .join("")}
        <g class="e-pelota"><circle r="20"/><path d="M0 -10 l9 6 -3 10 h-12 l-3 -10z"/></g>
    `);

    // ---------- Fronteras del Eco: la Corona del Alba contra los Clanes de la Ceniza ----------
    const fronterasDelEco = svg(`
        <defs>
            <linearGradient id="e-alba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="e-alba-1"/><stop offset="1" class="e-alba-2"/></linearGradient>
            <linearGradient id="e-ceniza" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="e-ceniza-1"/><stop offset="1" class="e-ceniza-2"/></linearGradient>
        </defs>
        <rect x="0" y="0" width="800" height="900" fill="url(#e-alba)"/>
        <rect x="800" y="0" width="800" height="900" fill="url(#e-ceniza)"/>
        <g class="e-rayos" transform="translate(280 380)">${repetir(
            10,
            (i) =>
                `<polygon points="0,0 ${Math.cos(i * 0.628) * 700},${Math.sin(i * 0.628) * 700} ${Math.cos(i * 0.628 + 0.12) * 700},${Math.sin(i * 0.628 + 0.12) * 700}"/>`
        )}</g>
        <path class="e-luna-roja" d="M1300 150 a80 80 0 1 0 50 140 a64 64 0 1 1 -50 -140z"/>
        <path class="e-montana" d="M0 600 L180 420 L320 560 L470 380 L650 590 L800 480 L960 600 L1120 400 L1280 560 L1430 430 L1600 590 V900 H0Z"/>
        <path class="e-pasto" d="M0 720 Q400 680 760 720 V900 H0Z"/>
        <path class="e-tierra" d="M840 720 Q1200 680 1600 720 V900 H840Z"/>
        <path class="e-rio" d="M800 640 C760 720 860 780 790 900 L850 900 C900 780 820 720 860 640Z"/>
        <g class="e-castillo" transform="translate(220 720)">
            <rect x="-80" y="-160" width="160" height="160"/><rect x="-110" y="-220" width="50" height="220"/><rect x="60" y="-220" width="50" height="220"/>
            <polygon class="e-techo" points="-120,-220 -85,-290 -50,-220"/><polygon class="e-techo" points="50,-220 85,-290 120,-220"/>
            <polygon class="e-techo" points="-40,-160 0,-240 40,-160"/>
        </g>
        <g class="e-choza" transform="translate(1380 720)">
            <rect x="-110" y="-90" width="220" height="90"/><polygon class="e-techo" points="-150,-90 0,-200 150,-90"/>
            <path class="e-cuerno" d="M-40 -150 q-50 -40 -20 -90 M40 -150 q50 -40 20 -90"/>
        </g>
        <g class="e-estandarte e-estandarte--alba" transform="translate(60 640)"><line x1="0" y1="0" x2="0" y2="200"/><path d="M0 4 h70 v100 l-35 -20 l-35 20z"/><circle cx="35" cy="44" r="14" class="e-emblema"/></g>
        <g class="e-estandarte e-estandarte--ceniza" transform="translate(1540 640)"><line x1="0" y1="0" x2="0" y2="200"/><path d="M0 4 h-70 v100 l35 -20 l35 20z"/><circle cx="-35" cy="44" r="14" class="e-emblema"/></g>
        <g class="e-ave"><path d="M0 0 q-20 -18 -40 -4 M0 0 q20 -18 40 -4"/></g>
        ${repetir(
            12,
            (i) =>
                `<circle class="e-brasa" style="--d:${(fijo(i, 28) * 6).toFixed(2)}s" cx="${900 + fijo(i, 29) * 700}" cy="900" r="${2 + fijo(i, 30) * 4}"/>`
        )}
    `);

    // ---------- Pulso Cúbico: neón al ritmo de la música ----------
    const pulsoCubico = svg(
        `
        <defs><linearGradient id="e-sol-neon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="e-sol-1"/><stop offset="1" class="e-sol-2"/></linearGradient></defs>
        <g class="e-sol-grupo">
            <circle cx="800" cy="470" r="230" fill="url(#e-sol-neon)"/>
            ${repetir(6, (i) => `<rect class="e-corte" x="560" y="${500 + i * 30}" width="480" height="${4 + i * 2.5}"/>`)}
        </g>
        ${repetir(22, (i) => {
            const alto = 60 + fijo(i, 31) * 200;
            return `<rect class="e-torre-neon" x="${i * 75}" y="${600 - alto}" width="${50 + fijo(i, 32) * 20}" height="${alto}"/>`;
        })}
        ${repetir(
            10,
            (i) =>
                `<rect class="e-diamante" style="--d:${(fijo(i, 33) * 4).toFixed(2)}s" x="${fijo(i, 34) * 1600}" y="${60 + fijo(i, 35) * 400}" width="14" height="14" transform="rotate(45 ${fijo(i, 34) * 1600 + 7} ${60 + fijo(i, 35) * 400 + 7})"/>`
        )}
    `,
        `<div class="e-grilla"></div>
        <svg class="e-pista" viewBox="0 0 1600 120" preserveAspectRatio="xMidYMax slice">
            <rect class="e-suelo" x="0" y="96" width="1600" height="24"/>
            ${repetir(9, (i) => `<polygon class="e-pincho" points="${200 + i * 160 + (i % 2) * 40},96 ${230 + i * 160 + (i % 2) * 40},40 ${260 + i * 160 + (i % 2) * 40},96"/>`)}
            <g class="e-cubo-viaje"><g class="e-cubo"><rect x="-24" y="-48" width="48" height="48" rx="4"/><rect class="e-cubo__ojo" x="-12" y="-36" width="8" height="10"/><rect class="e-cubo__ojo" x="6" y="-36" width="8" height="10"/><rect class="e-cubo__ojo" x="-10" y="-16" width="20" height="4"/></g></g>
        </svg>`
    );

    // ---------- Ascensor de Anomalías: el pasillo visto desde la cabina, entre las dos hojas de la puerta ----------
    const ascensor = svg(`
        <rect class="a-pared" x="0" y="0" width="1600" height="900"/>
        <polygon class="a-techo" points="0,0 1600,0 960,330 640,330"/>
        <polygon class="a-suelo" points="0,900 1600,900 960,560 640,560"/>
        <rect class="a-fondo" x="640" y="330" width="320" height="230"/>
        ${repetir(9, (i) => `<line class="a-junta" x1="${i * 200}" y1="900" x2="${640 + i * 40}" y2="560"/>`)}
        ${repetir(5, (i) => {
            const k = 1 - 0.62 ** i;
            return `<path class="a-junta" d="M${640 * k} ${330 * k} V${900 - 340 * k} H${1600 - 640 * k} V${330 * k}"/>`;
        })}
        <polygon class="a-lampara" points="700,120 900,120 860,190 740,190"/>
        <g class="a-visita" transform="translate(300 800)">
            <path d="M-26 0 L-18 -120 Q-34 -210 0 -214 Q34 -210 18 -120 L26 0 Z"/>
            <path class="a-brazo" d="M-24 -196 Q-52 -110 -40 -18 M24 -196 Q52 -110 40 -18"/>
            <g class="a-cabeza"><ellipse cx="0" cy="-246" rx="24" ry="32"/><circle class="a-ojo" cx="-9" cy="-250" r="4"/><circle class="a-ojo" cx="9" cy="-250" r="4"/><path class="a-sonrisa" d="M-14 -234 Q0 -220 14 -234"/></g>
        </g>
        <g class="a-hoja a-hoja--izq"><rect x="-800" y="0" width="860" height="900"/>${repetir(5, (i) => `<line x1="${-740 + i * 180}" y1="0" x2="${-740 + i * 180}" y2="900"/>`)}<rect class="a-goma" x="50" y="0" width="14" height="900"/></g>
        <g class="a-hoja a-hoja--der"><rect x="1540" y="0" width="860" height="900"/>${repetir(5, (i) => `<line x1="${1620 + i * 180}" y1="0" x2="${1620 + i * 180}" y2="900"/>`)}<rect class="a-goma" x="1536" y="0" width="14" height="900"/></g>
    `);

    /** Escenas por mundo (el id es el de juegos.js; `rincon` es la portada). */
    const ESCENAS = {
        rincon,
        "nivel-cero": nivelCero,
        "tank-sniper": tankSniper,
        "guerra-ferrosa": guerraFerrosa,
        "furia-de-palitos": furiaDePalitos,
        "legiones-de-oro": legionesDeOro,
        "cancha-brava": canchaBrava,
        "fronteras-del-eco": fronterasDelEco,
        "pulso-cubico": pulsoCubico,
        "ascensor-de-anomalias": ascensor,
    };

    let reloj = null;

    /** Fecha y hora al estilo de una cámara VHS: «AM 03:13 DIC.21 2026». */
    function horaVhs() {
        const ahora = new Date();
        const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
        const h = ahora.getHours();
        const dos = (n) => String(n).padStart(2, "0");
        return `${h < 12 ? "AM" : "PM"} ${dos(h % 12 || 12)}:${dos(ahora.getMinutes())}:${dos(ahora.getSeconds())}  ${meses[ahora.getMonth()]}.${dos(ahora.getDate())} ${ahora.getFullYear()}`;
    }

    /**
     * Pone la escena de un mundo en el contenedor (reemplaza la anterior).
     * @param {string} id Mundo; si no tiene escena propia se usa la del rincón.
     * @param {HTMLElement} contenedor Fondo, detrás de las cajas.
     * @param {HTMLElement} capa Capa por encima de todo (no recibe clics).
     */
    function montar(id, contenedor, capa) {
        clearInterval(reloj);
        const plantilla = document.createElement("template");
        plantilla.innerHTML = ESCENAS[id] ?? ESCENAS.rincon;
        contenedor.replaceChildren(plantilla.content);
        const encima = document.createElement("template");
        encima.innerHTML = CAPAS[id] ?? "";
        capa.replaceChildren(encima.content);

        // El reloj de la cinta VHS avanza de verdad.
        const hora = capa.querySelector("#vhs-hora");
        if (hora) {
            hora.textContent = horaVhs();
            reloj = setInterval(() => (hora.textContent = horaVhs()), 1000);
        }
    }

    return { montar };
})();
