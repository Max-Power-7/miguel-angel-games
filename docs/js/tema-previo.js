/**
 * Se ejecuta en el <head>, antes de pintar, para que la página no parpadee al cargar:
 * 1. Momento del día: el elegido por el visitante o, en automático, según la hora de su reloj
 *    (día de 6:00 a 16:59, tarde de 17:00 a 19:29 y noche el resto).
 * 2. Mundo: el juego de la dirección (#tank-sniper) o el rincón. app.js lo confirma después.
 *
 * app.js usa `window.momentoDelDia` para volver a calcularlo cada minuto.
 */
(function () {
    var raiz = document.documentElement;

    /** Momento del día según la hora local. */
    window.momentoDelDia = function () {
        var ahora = new Date();
        var minutos = ahora.getHours() * 60 + ahora.getMinutes();
        if (minutos >= 6 * 60 && minutos < 17 * 60) return "dia";
        if (minutos >= 17 * 60 && minutos < 19 * 60 + 30) return "tarde";
        return "noche";
    };

    var modo = "auto";
    try {
        modo = localStorage.getItem("mag:tema") || "auto";
    } catch (error) {
        modo = "auto";
    }
    if (modo !== "dia" && modo !== "tarde" && modo !== "noche") modo = "auto";
    raiz.dataset.modoTema = modo;
    raiz.dataset.tema = modo === "auto" ? window.momentoDelDia() : modo;

    var vista = location.hash.slice(1);
    if (/^[a-z0-9-]+$/.test(vista)) raiz.dataset.vista = vista;
})();
