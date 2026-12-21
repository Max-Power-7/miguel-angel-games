/**
 * Marca del sitio: nombre, frases y créditos en un solo lugar.
 * Para cambiar el nombre de la web basta con editar este archivo (las opciones están en docs/nombres.md).
 * Se carga como script clásico (no módulo) para que la página funcione abriendo index.html con doble clic.
 */
window.MARCA = {
    /** Nombre provisional del sitio. */
    nombre: "Miguel Ángel Games",
    /** Frase corta bajo el nombre. */
    lema: "Juegos inventados por Miguel Ángel",
    /** Nombre del autor tal como aparece en los créditos de sus juegos. */
    autor: "Miguel Ángel Luna Flores",
    /** Texto del apartado «Sobre mí» (un párrafo por elemento). */
    sobreMi: [
        "¡Hola! Soy Miguel Ángel y me encanta inventar videojuegos.",
        "Yo pienso las ideas, decido cómo tienen que ser los niveles, los personajes y las armas, y pruebo cada versión hasta que queda bien. La programación, la música y los sonidos se hacen con ayuda de inteligencia artificial.",
        "Aquí puedes ver todos mis juegos. ¡Elige uno de la lista!",
    ],
    /** Créditos de la web: [rol, nombre]. */
    creditos: [
        ["Idea y diseño", "Miguel Ángel Luna Flores"],
        ["Desarrollo con IA", "Claude Code · Claude Opus 5.5"],
        ["Motor de los juegos", "Godot Engine 4.7"],
        ["Música y sonidos de la web", "Generados por código en tu navegador"],
    ],

    /**
     * Portada: «el rincón», la vista que se abre sin ningún juego elegido.
     * Es el escritorio de Miguel Ángel: un cuaderno cuadriculado con dibujos, y cada juego es un cartucho.
     */
    rincon: {
        titulo: "El rincón de Miguel",
        etiqueta: "Inicio",
        lema: "Mi cuaderno de juegos",
        bienvenida:
            "¡Bienvenido a mi rincón! Aquí guardo todos los juegos que invento. Cada uno es un cartucho: elige uno de la lista y la página entera se convierte en su mundo, con su propia música.",
        tituloLista: "Mis juegos terminados",
        botonAzar: "🎲 ¡Sorpréndeme con un juego!",
        botonEntrar: "Entrar a este mundo",
        nota: "Consejo: también puedes moverte entre las capturas con las flechas del teclado.",
        entrada: "¡BIENVENIDO!",
    },

    /** Bit, el robot ayudante que acompaña en cada mundo (se disfraza según el juego). */
    robot: {
        nombre: "Bit",
        presentacion: "Soy Bit, el robot ayudante de Miguel. ¡Tócame y te cuento algo!",
        frases: [
            "Cada juego tiene su propia música. ¡Súbele el volumen!",
            "De día, de tarde y de noche la página cambia de colores.",
            "¿Ya probaste el botón del dado?",
            "Puedes poner tu propia música MP3 en el reproductor.",
        ],
    },

    /** Nombres de los momentos del día, para el botón del tema. */
    temas: { auto: "Automático", dia: "Día", tarde: "Tarde", noche: "Noche" },
};
