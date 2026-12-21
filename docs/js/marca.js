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
    ],
};
