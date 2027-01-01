/**
 * Catálogo de juegos que muestra la web, en el orden de la lista.
 *
 * Cada juego tiene:
 * - `id`: nombre de su carpeta en `juegos/` del workspace (también se usa en la dirección, por ejemplo `#tank-sniper`);
 * - `color`: color de acento de su ficha (borde, botones y marca en la lista);
 * - `capturas`: imágenes de `img/juegos/<id>/`, la primera es la portada; salen de `npm run capturas`;
 * - `entrada`: texto grande de la cortina al entrar a su mundo (por ejemplo «¡FUEGO!»).
 * - `frases`: lo que dice Bit, el robot ayudante, en la vista del juego (sin inventar datos: todo sale del README).
 * - `descarga`: dirección del ejecutable de Windows o `null` mientras no haya una descarga pública;
 * - `android` (opcional): dirección del APK. Solo si existe, la ficha muestra el botón de Android.
 *
 * Los datos salieron del README de cada juego; al publicar una versión nueva, actualizar `version` y `destacados`.
 */
window.JUEGOS = [
    {
        id: "nivel-cero",
        nombre: "Nivel Cero",
        genero: "Terror · Primera persona 3D",
        version: "0.32.0",
        color: "#e3c95a",
        entrada: "▶ PLAY",
        frases: [
            "Shhh… ¿escuchas el zumbido de las luces?",
            "Si ves a la Bacteria, ¡corre!",
            "Aquí todo se ve como una cinta VHS vieja.",
        ],
        resumen:
            "Caes a través del suelo y despiertas en los Backrooms: pasillos amarillos infinitos, el zumbido de las luces y la Bacteria buscándote. Todo se ve como una vieja cinta VHS.",
        destacados: [
            "Más de 10 niveles: Nivel 0, estacionamiento, túneles, Poolrooms, el pueblo, la casa de Kitty…",
            "Guarda tu partida y continúa cuando quieras",
            "Juega en red con hasta 4 amigos",
            "SKIN: más de 260 prendas para vestir a tu personaje",
        ],
        nota: "Basado en la creepypasta colaborativa de los Backrooms (licencia CC BY-SA).",
        capturas: [
            { src: "img/juegos/nivel-cero/pasillo.jpg", texto: "Los pasillos amarillos del Nivel 0" },
            { src: "img/juegos/nivel-cero/bacteria.jpg", texto: "La Bacteria al fondo del pasillo" },
            { src: "img/juegos/nivel-cero/tuneles.jpg", texto: "Los túneles calientes del Nivel 2" },
            { src: "img/juegos/nivel-cero/pueblo-noche.jpg", texto: "El pueblo del Nivel 94 de noche" },
            { src: "img/juegos/nivel-cero/poolrooms.jpg", texto: "Los Poolrooms y su túnel de salida" },
        ],
        descarga: "https://github.com/Max-Power-7/nivel-cero-descargas/releases/latest/download/NivelCero.exe",
        android: "https://github.com/Max-Power-7/nivel-cero-descargas/releases/latest/download/NivelCero.apk",
    },
    {
        id: "tank-sniper",
        nombre: "Tank Sniper",
        genero: "Tanques · Francotirador 3D",
        version: "0.7.0",
        color: "#f29a4a",
        entrada: "¡FUEGO!",
        frases: [
            "Apunta con la mira y espera el momento justo.",
            "También puedes bajar con el tanque y pelear de cerca.",
            "Ojo con los helicópteros.",
        ],
        resumen:
            "Desde una loma sobre un valle enorme, apunta con la mira de tu tanque y destruye torres, casas con soldados, tanques y helicópteros. O baja con el tanque y pelea de cerca.",
        destacados: [
            "Campaña de 8 misiones, cada una con su hora del día y su clima",
            "Mira de hasta 16 aumentos con visión térmica",
            "Aliados que pelean a tu lado: torres, trincheras y tanques",
            "Modo Supervivencia con oleadas sin fin, y cooperativo en red para dos",
        ],
        nota: null,
        capturas: [
            { src: "img/juegos/tank-sniper/titulo.jpg", texto: "Título de Tank Sniper al atardecer" },
            { src: "img/juegos/tank-sniper/helicoptero.jpg", texto: "Combate contra un helicóptero" },
            { src: "img/juegos/tank-sniper/mira.jpg", texto: "La mira a 10 aumentos" },
            { src: "img/juegos/tank-sniper/termica.jpg", texto: "Visión térmica de la mira" },
            { src: "img/juegos/tank-sniper/conduciendo.jpg", texto: "Conduciendo el tanque por el valle" },
        ],
        descarga: "https://github.com/Max-Power-7/tank-sniper-descargas/releases/latest/download/TankSniper.exe",
    },
    {
        id: "guerra-ferrosa",
        nombre: "Vigías: Guerra Ferrosa",
        genero: "Shooter · Primera persona 3D",
        version: "0.74.1",
        color: "#ff7a2f",
        entrada: "¡ALERTA, VIGÍA!",
        frases: [
            "Busca el núcleo naranja de las criaturas de chatarra.",
            "Atúrdelas y jala la palanca de su núcleo.",
            "Ciudad Bastión cuenta contigo… ¿o prefieres jugar con la Colmena?",
        ],
        resumen:
            "Eres un Vigía y defiendes Ciudad Bastión de la Colmena Ferrosa: miles de criaturas de chatarra con un núcleo naranja. Atúrdelas y jala la palanca de su núcleo para destruirlas. O cambia de bando y juega con la Colmena.",
        destacados: [
            "Modo historia con 8 misiones para jugar",
            "Titanes, helicópteros, aviones y hordas de hasta 2000 criaturas",
            "La Recta final: una batalla con armas futuristas y unidades nuevas",
            "En red hasta 5 jugadores, en equipo o en bandos contrarios",
        ],
        nota: null,
        capturas: [
            { src: "img/juegos/guerra-ferrosa/titulo.jpg", texto: "Título de Vigías: Guerra Ferrosa" },
            { src: "img/juegos/guerra-ferrosa/horda.jpg", texto: "La horda llega por la calle" },
            { src: "img/juegos/guerra-ferrosa/nucleo.jpg", texto: "Un núcleo de la Colmena explota" },
            { src: "img/juegos/guerra-ferrosa/laser.jpg", texto: "Láseres en la ciudad de noche" },
            { src: "img/juegos/guerra-ferrosa/helicoptero.jpg", texto: "Volando el helicóptero Halcón" },
        ],
        descarga: "https://github.com/Max-Power-7/guerra-ferrosa-descargas/releases/latest/download/GuerraFerrosa.exe",
    },
    {
        id: "furia-de-palitos",
        nombre: "Furia de Palitos",
        genero: "Peleas arcade 2D",
        version: "0.16.3",
        color: "#ff5468",
        entrada: "¡PELEA!",
        frases: [
            "Siete luchadores, cada uno con su elemento.",
            "¿Fuego, rayo o espada sagrada? ¡Elige!",
            "Round 1… ¡ya!",
        ],
        resumen:
            "Peleas de hombres de palitos con siete luchadores, cada uno con su elemento: fuego, rayo, sombra, hielo, veneno, cuchillas y espada sagrada.",
        destacados: [
            "7 luchadores con 3 especiales y 1 súper cada uno",
            "10 escenarios: dojo, cine, Egipto, prehistoria, tejado…",
            "Todos contra todos: 4 luchadores a la vez",
            "Juega contra la CPU, con un amigo o en red hasta 4 PC",
        ],
        nota: null,
        capturas: [
            { src: "img/juegos/furia-de-palitos/titulo.jpg", texto: "Título de Furia de Palitos" },
            { src: "img/juegos/furia-de-palitos/angel.jpg", texto: "El súper de Ángel" },
            { src: "img/juegos/furia-de-palitos/toxina.jpg", texto: "El súper de Toxina" },
            { src: "img/juegos/furia-de-palitos/egipto.jpg", texto: "Pelea en el escenario de Egipto" },
            { src: "img/juegos/furia-de-palitos/seleccion.jpg", texto: "Selección de luchador" },
        ],
        descarga:
            "https://github.com/Max-Power-7/furia-de-palitos-descargas/releases/latest/download/FuriaDePalitos.exe",
    },
    {
        id: "legiones-de-oro",
        nombre: "Legiones de Oro",
        genero: "Estrategia arcade 2D",
        version: "0.13.1",
        color: "#ffc23d",
        entrada: "¡A LA CARGA!",
        frases: [
            "Mina oro para invocar más guerreros.",
            "Defiende tu castillo… ¡y derriba el del rival!",
            "Todo pasa en un solo carril.",
        ],
        resumen:
            "Mina oro, invoca guerreros con armadura y defiende tu castillo mientras intentas destruir el del rival. Todo pasa en un solo carril.",
        destacados: [
            "6 modos de juego, con titanes y una tribu salvaje",
            "Modo zombis infinito con un jefe cada 5 oleadas",
            "Diamantes para comprar mejoras y una muralla de arqueros",
            "En 5 idiomas y para 2 jugadores en red, con búsqueda de salas",
        ],
        nota: null,
        capturas: [
            { src: "img/juegos/legiones-de-oro/menu.jpg", texto: "Menú de Legiones de Oro al atardecer" },
            { src: "img/juegos/legiones-de-oro/batalla.jpg", texto: "Batalla entre dos castillos" },
            { src: "img/juegos/legiones-de-oro/zombis.jpg", texto: "El modo zombis de noche" },
            { src: "img/juegos/legiones-de-oro/guerreros.jpg", texto: "Galería de guerreros" },
            { src: "img/juegos/legiones-de-oro/mejoras.jpg", texto: "Las mejoras que se compran con diamantes" },
        ],
        descarga: "https://github.com/Max-Power-7/legiones-de-oro-descargas/releases/latest/download/LegionesDeOro.exe",
    },
    {
        id: "cancha-brava",
        nombre: "Cancha Brava",
        genero: "Fútbol de arena · Tercera persona 3D",
        version: "0.10.1",
        color: "#5ef08f",
        entrada: "¡PITAZO INICIAL!",
        frases: [
            "La pelota rebota en las paredes: el partido casi nunca se detiene.",
            "Cinco contra cinco contra bots.",
            "¿Delantero o arquero?",
        ],
        resumen:
            "Fútbol de arena en tercera persona: manejas a un solo futbolista con la cámara detrás del hombro en un 5 contra 5 contra bots. La cancha está cerrada por paredes donde la pelota rebota, así que el partido casi nunca se detiene.",
        destacados: [
            "Tiro con barra de potencia, efecto y línea de trayectoria con la física real",
            "Pases rasos o por alto, tres regates y barridas",
            "Ataja tú: cambia a arquero cuando quieras y estírate a los costados",
            "Arena sin pausas o reglas clásicas, contra la CPU o en red con amigos",
        ],
        nota: "Equipos, estadio y patrocinadores inventados: no usa clubes ni futbolistas reales.",
        capturas: [
            { src: "img/juegos/cancha-brava/estadio.jpg", texto: "La intro sobre el estadio" },
            { src: "img/juegos/cancha-brava/partido.jpg", texto: "El saque, con la cámara detrás del hombro" },
            { src: "img/juegos/cancha-brava/tiro.jpg", texto: "Cargando un tiro con efecto y su trayectoria" },
            { src: "img/juegos/cancha-brava/arquero.jpg", texto: "De arquero, estirándose al costado" },
            { src: "img/juegos/cancha-brava/bots.jpg", texto: "Un partido de bots para mirar" },
        ],
        descarga: "https://github.com/Max-Power-7/cancha-brava-descargas/releases/latest/download/CanchaBrava.exe",
    },
    {
        id: "fronteras-del-eco",
        nombre: "Fronteras del Eco",
        genero: "Estrategia en tiempo real · 2D",
        version: "0.11.3",
        color: "#6fa8ff",
        entrada: "¡QUE EMPIECE LA BATALLA!",
        frases: [
            "Cuatro razas, y cada una construye a su manera.",
            "Junta oro, madera y piedra para levantar tu base.",
            "Los héroes suben de nivel.",
        ],
        resumen:
            "Estrategia de fantasía en tiempo real: elige entre cuatro razas, junta oro, madera y piedra, levanta tu base y arma un ejército con héroes para derribar la de tu rival. Cada raza construye a su manera.",
        destacados: [
            "4 razas: Humanos, Orcos, No Muertos y Silvanos, con edificios y tropas propios",
            "Partidas contra la CPU, de 1 contra 1 hasta 2 contra 2",
            "Héroes que suben de nivel y usan habilidades como curar o el grito de guerra",
            "Criaturas neutrales con botín, como gólems y trols",
        ],
        nota: "Inspirado en los juegos de estrategia de fantasía clásicos; razas, nombres y arte son propios.",
        capturas: [
            {
                src: "img/juegos/fronteras-del-eco/portada.jpg",
                texto: "La portada: Corona del Alba contra Clanes de la Ceniza",
            },
            { src: "img/juegos/fronteras-del-eco/base.jpg", texto: "Campesinos levantando la base humana" },
            { src: "img/juegos/fronteras-del-eco/orcos.jpg", texto: "El caudillo orco y su grito de guerra" },
            { src: "img/juegos/fronteras-del-eco/heroe.jpg", texto: "El Campeón del Alba curando con la Luz del Alba" },
            { src: "img/juegos/fronteras-del-eco/golem.jpg", texto: "Un gólem de piedra que guarda su botín" },
        ],
        descarga:
            "https://github.com/Max-Power-7/fronteras-del-eco-descargas/releases/latest/download/FronterasDelEco.exe",
    },
    {
        id: "pulso-cubico",
        nombre: "Pulso Cúbico",
        genero: "Plataformas rítmicas · 2D",
        version: "0.1.3",
        color: "#3fe6ff",
        entrada: "3… 2… 1… ¡PULSO!",
        frases: [
            "Salta al compás de la música.",
            "Cambia a nave, bola, ovni u onda en pleno nivel.",
            "Personaliza tu cubo antes de jugar.",
        ],
        resumen:
            "Plataformas rítmicas de un solo botón: tu cubo corre solo y tienes que saltar pinchos, sierras y bloques al compás de la música. Cambia a nave, bola, ovni u onda en medio del nivel.",
        destacados: [
            "5 modos: cubo, nave, bola, ovni y onda, con gravedad invertida",
            "5 niveles con su propia canción, más un nivel aleatorio",
            "Modo práctica con puntos de control",
            "Personaliza tu cubo: 8 formas, 12 colores, brillo y estela",
        ],
        nota: "Inspirado en los juegos de plataformas rítmicas; niveles, arte y música son originales.",
        capturas: [
            { src: "img/juegos/pulso-cubico/titulo.jpg", texto: "La pantalla de título" },
            { src: "img/juegos/pulso-cubico/nave.jpg", texto: "En modo nave por Ritmo Neón" },
            { src: "img/juegos/pulso-cubico/onda.jpg", texto: "En modo onda por Onda Cósmica" },
            { src: "img/juegos/pulso-cubico/ovni.jpg", texto: "En modo ovni por Caos Total" },
            { src: "img/juegos/pulso-cubico/personalizar.jpg", texto: "Personaliza la forma y los colores" },
        ],
        descarga: "https://github.com/Max-Power-7/pulso-cubico-descargas/releases/latest/download/PulsoCubico.exe",
    },
    {
        id: "ascensor-de-anomalias",
        nombre: "Ascensor de Anomalías",
        genero: "Terror · Primera persona 3D",
        version: "0.2.1",
        color: "#ff5a4a",
        entrada: "¡CIERRA LA PUERTA!",
        frases: [
            "Míralo bien antes de dejarlo subir: ¿es humano?",
            "Si agarran la puerta, ¡pulsa el botón rojo sin parar!",
            "El flash hace temblar a las anomalías disfrazadas.",
        ],
        resumen:
            "Manejas un ascensor que baja quince pisos. En cada uno se abren las puertas y viene gente caminando: algunos son sobrevivientes y otros solo se parecen. Escanéalos, salva a los de verdad y cierra a tiempo.",
        destacados: [
            "15 pisos distintos, del cuarto de máquinas a la SALIDA",
            "5 tipos de anomalía: el Estirado, la Reptante, los Unidos, el Bocón y la del Techo",
            "Escáner, flash, linterna, tablet de cámaras y un bate con púas",
            "Juega solo o en red con hasta 3 amigos",
        ],
        nota: "Tiene sangre, monstruos y sustos.",
        capturas: [
            { src: "img/juegos/ascensor-de-anomalias/titulo.jpg", texto: "La pantalla de título" },
            {
                src: "img/juegos/ascensor-de-anomalias/escaner.jpg",
                texto: "Escaneando a alguien en el piso del hospital",
            },
            {
                src: "img/juegos/ascensor-de-anomalias/refugio.jpg",
                texto: "Los sobrevivientes a salvo en el refugio del ascensor",
            },
            { src: "img/juegos/ascensor-de-anomalias/botones.jpg", texto: "Los botones: flash, cerrar y escotilla" },
            {
                src: "img/juegos/ascensor-de-anomalias/piso-rojo.jpg",
                texto: "El piso 14: «Tengo la cantidad normal de dientes»",
            },
        ],
        descarga:
            "https://github.com/Max-Power-7/ascensor-de-anomalias-descargas/releases/latest/download/AscensorDeAnomalias.exe",
    },
];
