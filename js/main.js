/* =====================================================================
   main.js — Café Raíces de Colombia
   Inserta en TODAS las páginas: encabezado, pie, chat automático,
   botón de WhatsApp y banner de cookies. Además maneja el carrito,
   el checkout, las reseñas, el quiz, Mi cuenta y los formularios.
   Requiere js/productos.js (cargarlo antes que este archivo).

   Índice
     1. Configuración (WhatsApp, video, vendedor, redes)
     2. Utilidades
     3. Encabezado
     4. Pie de página
     5. Botón de WhatsApp y chat con respuestas automáticas
     6. Banner de cookies
     7. Carrito (localStorage)
     8. Formularios (validación y mensajes)
     9. Videos de YouTube
    10. Reseñas y calificación
    11. Páginas: inicio, tienda, producto, quiz, carrito, cuenta, club, origen
    12. Arranque
   ===================================================================== */

/* ---------- 1. Configuración ---------- */

// Número de WhatsApp de la tienda: ÚNICO lugar donde se escribe.
// Formato: código de país + número, sin espacios ni signos. Ejemplo: "573001234567".
const WHATSAPP_NUMERO = "[POR CONFIRMAR]";
// Enlace de contacto de WhatsApp (código QR). Se usa mientras no haya número.
// Este tipo de enlace abre el chat, pero no permite dejar el mensaje escrito:
// por eso el sitio copia el pedido al portapapeles para pegarlo en el chat.
const WHATSAPP_ENLACE = "https://wa.me/qr/WHMEFG4CETLZN1";

// ID del video publicitario de YouTube (40-50 s). Es lo que va después de "watch?v=".
// Ejemplo: para https://www.youtube.com/watch?v=abcdefghijk el ID es "abcdefghijk".
const YOUTUBE_VIDEO_ID = "5yZw-f-0Dfw"; // https://youtu.be/5yZw-f-0Dfw (canal @caferaicesdecolombia)
// Video corto de preparación ("café colado en 3 pasos"), opcional.
const YOUTUBE_VIDEO_RECETA_ID = "-Miu_TgZODE"; // https://youtu.be/-Miu_TgZODE

// Copia del video publicitario alojada en el propio sitio. Se usa mientras no
// esté el ID de YouTube; cuando se pegue el ID arriba, el sitio muestra YouTube.
const VIDEO_PUBLICITARIO_LOCAL = { archivo: "video/video-publicitario.mp4", portada: "img/poster-video.jpg" };
const VIDEO_RECETA_LOCAL = { archivo: "video/video-receta.mp4", portada: "img/poster-receta.jpg" };

// Pasarela de pagos Wompi — SOLO MODO DE PRUEBAS (Sandbox): no se cobra dinero real.
// La llave pública es pública por diseño. El secreto de integridad de PRUEBAS queda aquí
// porque GitHub Pages no tiene servidor; Wompi recomienda calcular la firma en un servidor.
// ANTES DE COBRAR DE VERDAD: mover la firma a un servidor (o función serverless),
// regenerar este secreto en el panel de Wompi y nunca poner aquí llaves o secretos "prod_".
const WOMPI = {
  activo: true,
  modo: "pruebas",
  llavePublica: "pub_test_i7bD3wait3oUijuEUasyiG37gMqoyo3c",
  secretoIntegridadPruebas: "test_integrity_vaPGsf94pZZoeETAays8A6rekDfBDHKy"
};

// Información del vendedor exigida por el art. 50 de la Ley 1480 de 2011.
// Datos de referencia para el proyecto académico: la razón social, el NIT y la
// dirección NO son reales. Reemplazarlos cuando la empresa se formalice.
const VENDEDOR = {
  razonSocial: "Café Raíces de Colombia S.A.S. (razón social de referencia, proyecto académico)",
  nit: "000.000.000-0 (ficticio, proyecto académico)",
  direccion: "Km 5 vía Popayán – El Tambo, zona rural de Popayán (dirección de referencia, proyecto académico)",
  ciudad: "Popayán, Cauca, Colombia",
  telefono: "WhatsApp",
  correo: "moliendacaferaicesdecolombia@gmail.com",
  horario: "8:00 a. m. a 5:00 p. m.",
  recogida: "Puedes recoger tu pedido en la planta, en horario de atención, coordinándolo antes por WhatsApp."
};

// Redes sociales oficiales (enlaces entregados el 25-11-2026).
const REDES = [
  { nombre: "Facebook", url: "https://www.facebook.com/share/19RzBGE2rq/" },
  { nombre: "Instagram", url: "https://www.instagram.com/cafe_raices_de_colombia/" },
  { nombre: "YouTube", url: "https://www.youtube.com/@caferaicesdecolombia" }
];

const ESLOGAN = "De nuestras raíces a tu taza";

(function () {
  "use strict";

  /* ---------- 2. Utilidades ---------- */

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const precio = (v) => CATALOGO.formatear(v);

  // Escapa texto antes de insertarlo como HTML (evita inyección desde formularios o localStorage)
  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  // Escapa y resalta en amarillo cualquier "[POR CONFIRMAR ...]"
  function marcar(texto) {
    return esc(texto).replace(/\[POR CONFIRMAR[^\]]*\]/g, (m) => `<span class="pendiente">${m}</span>`);
  }
  const esPendiente = (v) => /POR CONFIRMAR/.test(String(v));

  // localStorage siempre dentro de try/catch (modo privado o almacenamiento bloqueado)
  const almacen = {
    leer(clave, porDefecto) {
      try {
        const v = localStorage.getItem(clave);
        return v === null ? porDefecto : JSON.parse(v);
      } catch (e) { return porDefecto; }
    },
    guardar(clave, valor) {
      try { localStorage.setItem(clave, JSON.stringify(valor)); return true; } catch (e) { return false; }
    },
    borrar(clave) {
      try { localStorage.removeItem(clave); } catch (e) { /* sin almacenamiento */ }
    }
  };

  // Enlace de WhatsApp. Mientras el número no esté confirmado, wa.me abre WhatsApp
  // para que la persona elija el contacto (el mensaje igual queda escrito).
  const NUMERO_WHATSAPP_LISTO = String(WHATSAPP_NUMERO).replace(/\D/g, "").length >= 10;
  function enlaceWhatsApp(texto) {
    const numero = String(WHATSAPP_NUMERO).replace(/\D/g, "");
    if (NUMERO_WHATSAPP_LISTO) return texto ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : `https://wa.me/${numero}`;
    // Sin número: enlace de contacto; el mensaje viaja en el fragmento para copiarlo al hacer clic.
    if (WHATSAPP_ENLACE) return texto ? `${WHATSAPP_ENLACE}#mensaje=${encodeURIComponent(texto)}` : WHATSAPP_ENLACE;
    return texto ? `https://wa.me/?text=${encodeURIComponent(texto)}` : "https://wa.me/";
  }

  // Con el enlace de contacto, al hacer clic se copia el mensaje para pegarlo en el chat.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || !WHATSAPP_ENLACE || !a.href.startsWith(WHATSAPP_ENLACE + "#mensaje=")) return;
    const texto = decodeURIComponent(a.href.split("#mensaje=")[1] || "");
    if (!texto) return;
    const listo = () => avisar("Copiamos tu mensaje: pégalo en el chat de WhatsApp y envíalo.");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(listo, () => {});
      else {
        const t = document.createElement("textarea"); t.value = texto; t.setAttribute("readonly", "");
        t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
        document.execCommand("copy"); t.remove(); listo();
      }
    } catch (err) { /* si no se puede copiar, el chat abre igual */ }
  });

  // Aviso flotante dentro de la página (reemplaza alert()).
  let temporizadorAviso;
  function avisar(mensaje, enlace) {
    let caja = $("#aviso-flotante");
    if (!caja) {
      caja = document.createElement("div");
      caja.id = "aviso-flotante";
      caja.className = "aviso-flotante";
      caja.setAttribute("role", "status");
      caja.setAttribute("aria-live", "polite");
      document.body.appendChild(caja);
    }
    caja.innerHTML = esc(mensaje) + (enlace ? ` <a href="${enlace.href}">${esc(enlace.texto)}</a>` : "");
    caja.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => caja.classList.remove("visible"), 4000);
  }

  const parametro = (nombre) => new URLSearchParams(location.search).get(nombre);
  const fechaCorta = (iso) => new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

  // Íconos SVG en línea (sin librerías externas)
  const ICONOS = {
    carrito: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    cuenta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9h8M8 12h5" stroke-linecap="round"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z"/></svg>'
  };

  /* ---------- 3. Encabezado ---------- */

  const MENU = [
    { href: "tienda.html", texto: "Tienda", pagina: "tienda" },
    { href: "club.html", texto: "Club Raíces", pagina: "club" },
    { href: "quiz.html", texto: "Encuentra tu café", pagina: "quiz" },
    { href: "origen.html", texto: "Nuestro origen", pagina: "origen" },
    { href: "preparar.html", texto: "Aprende a preparar", pagina: "preparar" },
    { href: "nosotros.html", texto: "Nosotros", pagina: "nosotros" },
    { href: "ayuda.html", texto: "Ayuda", pagina: "ayuda" }
  ];

  function insertarEncabezado() {
    const pagina = document.body.dataset.pagina || "";
    const enlaces = MENU.map((m) =>
      `<li><a href="${m.href}"${m.pagina === pagina ? ' aria-current="page"' : ""}>${m.texto}</a></li>`).join("");

    const saltar = document.createElement("a");
    saltar.className = "saltar";
    saltar.href = "#contenido";
    saltar.textContent = "Saltar al contenido";

    const header = document.createElement("header");
    header.className = "encabezado";
    header.innerHTML = `
      <div class="contenedor">
        <a class="logo" href="index.html" aria-label="Café Raíces de Colombia, ir al inicio">
          <img src="img/logo.svg" alt="Café Raíces de Colombia" width="190" height="41">
        </a>
        <nav class="nav-principal" id="nav-principal" aria-label="Menú principal"><ul>${enlaces}</ul></nav>
        <div class="acciones-encabezado">
          <a class="boton-icono" href="cuenta.html" aria-label="Mi cuenta">${ICONOS.cuenta}</a>
          <a class="boton-icono" href="carrito.html" aria-label="Carrito de compras">
            ${ICONOS.carrito}<span class="contador-carrito" id="contador-carrito" hidden>0</span>
          </a>
          <button class="boton-icono boton-menu" type="button" aria-expanded="false" aria-controls="nav-principal" aria-label="Abrir menú">${ICONOS.menu}</button>
        </div>
      </div>`;
    document.body.prepend(header);
    document.body.prepend(saltar);

    const botonMenu = $(".boton-menu", header);
    const nav = $("#nav-principal", header);
    botonMenu.addEventListener("click", () => {
      const abierto = nav.classList.toggle("abierto");
      botonMenu.setAttribute("aria-expanded", String(abierto));
      botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("abierto")) {
        nav.classList.remove("abierto");
        botonMenu.setAttribute("aria-expanded", "false");
        botonMenu.focus();
      }
    });
    actualizarContador();
  }

  /* ---------- 4. Pie de página ---------- */

  // Íconos cuadrados de cada red (los colores son los de cada marca)
  const ICONOS_REDES = {
    Facebook: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#1877F2"/><path d="M27.6 40V25.3h4.9l.7-5.7h-5.6V16c0-1.6.5-2.8 2.8-2.8h3V8.2c-.5-.1-2.3-.2-4.4-.2-4.3 0-7.3 2.6-7.3 7.5v4.2h-4.9v5.7h4.9V40z" fill="#fff"/></svg>',
    Instagram: '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ig-degradado" cx="0.3" cy="1.07" r="1.2"><stop offset="0" stop-color="#FFD776"/><stop offset=".1" stop-color="#F3A554"/><stop offset=".5" stop-color="#F15C3C"/><stop offset=".7" stop-color="#D92D77"/><stop offset="1" stop-color="#7F3CC8"/></radialGradient></defs><rect width="40" height="40" rx="9" fill="url(#ig-degradado)"/><rect x="9" y="9" width="22" height="22" rx="6.5" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="20" cy="20" r="5.4" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="26.6" cy="13.4" r="1.6" fill="#fff"/></svg>',
    YouTube: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#FF0000"/><path d="M16 13.5v13l11.2-6.5z" fill="#fff"/></svg>'
  };
  function htmlRedes() {
    return REDES.map((r) => `<a class="red-icono" href="${r.url}" target="_blank" rel="noopener" aria-label="${r.nombre} de Café Raíces (se abre en otra pestaña)" title="${r.nombre}">${ICONOS_REDES[r.nombre] || r.nombre}</a>`).join("");
  }

  function htmlVendedor() {
    return `
      <p><strong>${marcar(VENDEDOR.razonSocial)}</strong> · NIT ${marcar(VENDEDOR.nit)}</p>
      <p>${marcar(VENDEDOR.direccion)} · ${esc(VENDEDOR.ciudad)}</p>
      <p>Teléfono: ${NUMERO_WHATSAPP_LISTO ? esc(WHATSAPP_NUMERO) : "por WhatsApp"} · WhatsApp: ${NUMERO_WHATSAPP_LISTO ? esc(WHATSAPP_NUMERO) : `<a href="${WHATSAPP_ENLACE}" target="_blank" rel="noopener">escríbenos aquí</a>`} · Correo: ${`<a href="mailto:${esc(VENDEDOR.correo)}">${esc(VENDEDOR.correo)}</a>`}</p>`;
  }

  function insertarPie() {
    const pie = document.createElement("footer");
    pie.className = "pie";
    pie.innerHTML = `
      <div class="contenedor">
        <div class="pie-grid">
          <div class="pie-marca">
            <p class="nombre">Café Raíces de Colombia</p>
            <p><em>${ESLOGAN}</em></p>
            <p>Café 100 % arábica tostado en origen por familias caficultoras de Popayán, Cauca.</p>
            <h2>Síguenos</h2>
            <div class="redes">${htmlRedes()}</div>
          </div>
          <nav aria-label="Tienda"><h2>Tienda</h2><ul>
            <li><a href="tienda.html">Productos</a></li>
            <li><a href="club.html">Club Raíces</a></li>
            <li><a href="kits.html">Kits y regalos</a></li>
            <li><a href="kits.html#volumen">Ventas por volumen</a></li>
            <li><a href="quiz.html">Encuentra tu café</a></li>
          </ul></nav>
          <nav aria-label="Empresa"><h2>Empresa</h2><ul>
            <li><a href="nosotros.html">Nosotros</a></li>
            <li><a href="origen.html">Nuestro origen</a></li>
            <li><a href="ubicacion.html">Ubicación</a></li>
            <li><a href="logistica.html">Logística y envíos</a></li>
            <li><a href="novedades.html">Novedades y boletín</a></li>
            <li><a href="docs/Portafolio_Cafe_Raices_de_Colombia.pdf" download>Portafolio (PDF)</a></li>
          </ul></nav>
          <nav aria-label="Ayuda"><h2>Ayuda</h2><ul>
            <li><a href="ayuda.html#preguntas">Preguntas frecuentes</a></li>
            <li><a href="ayuda.html#contacto">Contacto</a></li>
            <li><a href="logistica.html#devoluciones">Envíos y devoluciones</a></li>
            <li><a href="cuenta.html">Mi cuenta</a></li>
            <li><a href="preparar.html">Aprende a preparar</a></li>
          </ul></nav>
          <nav aria-label="Legal"><h2>Legal</h2><ul>
            <li><a href="legal.html#terminos">Términos y condiciones</a></li>
            <li><a href="legal.html#envios">Envíos</a></li>
            <li><a href="legal.html#devoluciones">Cambios y devoluciones</a></li>
            <li><a href="legal.html#retracto">Derecho de retracto</a></li>
            <li><a href="legal.html#datos">Datos personales (Ley 1581)</a></li>
            <li><a href="legal.html#cookies">Cookies</a></li>
            <li><button type="button" class="enlace-boton" id="abrir-cookies" style="color:#F5E9D6;padding:0">Configurar cookies</button></li>
          </ul></nav>
        </div>
        <div class="pie-legal">
          <div><strong>Información del vendedor</strong> (Ley 1480 de 2011, art. 50)${htmlVendedor()}</div>
          <p>Protección al consumidor: <a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio (SIC)</a>.
             Precios en pesos colombianos (COP). Facturación electrónica DIAN.</p>
          <p>Proyecto académico del curso Comercio Electrónico · Universidad Nacional de Colombia, sede Palmira · 2026.</p>
        </div>
      </div>`;
    document.body.appendChild(pie);
    $("#abrir-cookies").addEventListener("click", () => mostrarBannerCookies(true));
  }

  /* ---------- 5. Botón de WhatsApp y chat con respuestas automáticas ---------- */

  // Banco de respuestas del chat. Cada tema tiene:
  //   pregunta: texto del botón · palabras: expresión regular (sin tildes, en minúsculas)
  //   texto: respuesta · enlace / whatsapp: acción opcional · rapido: aparece como botón al abrir.
  // El orden importa: los temas más específicos van primero. Todas las respuestas salen
  // del contenido del sitio (Ayuda, Logística, Club, Tienda y Kits); no agregar datos sin validar.
  const RESPUESTAS = {
    saludo: {
      pregunta: "Hola",
      palabras: /^(hola|buen[oa]s?|buenas (tardes|noches|dias)|hey|que tal|saludos)\b/,
      texto: "¡Hola! Qué bueno tenerte por aquí. Pregúntame por precios, envíos, pagos, cómo preparar el café o el Club Raíces."
    },
    gracias: {
      pregunta: "Gracias",
      palabras: /\b(gracias|muchas gracias|te agradezco|listo|perfecto|chevere|genial)\b/,
      texto: "¡Con gusto! Si necesitas algo más, aquí estoy. De nuestras raíces a tu taza ☕"
    },
    pagoLinea: {
      pregunta: "Pago en línea",
      palabras: /wompi|pago en linea|pagar en linea|pasarela|pagar con tarjeta en la pagina|link de pago/,
      texto: "En el paso 5 del carrito puedes pagar en línea con Wompi (Nequi, Daviplata, PSE o tarjeta). Por ahora está en modo de pruebas, así que no se cobra dinero real; también puedes confirmar tu pedido por WhatsApp.",
      enlace: { href: "carrito.html", texto: "Ir al carrito" }
    },
    contraEntrega: {
      pregunta: "Contra entrega",
      palabras: /contra ?entrega|pago al recibir|pagar al recibir|efectivo/,
      texto: `Puedes pagar contra entrega en ${CATALOGO.envio.ciudadesContraEntrega}.`,
      enlace: { href: "ayuda.html#pagos", texto: "Ver medios de pago" }
    },
    pagos: {
      pregunta: "Medios de pago",
      palabras: /pag|nequi|daviplata|pse|tarjeta|credito|debito|transferencia|consignacion/,
      texto: "Aceptamos Nequi, Daviplata, PSE, tarjeta de crédito o débito y contra entrega (donde la transportadora lo permita).",
      enlace: { href: "ayuda.html#pagos", texto: "Ver medios de pago" },
      rapido: true
    },
    envioGratis: {
      pregunta: "Envío gratis",
      palabras: /envio gratis|gratis|sin costo de envio|domicilio gratis/,
      texto: `El envío es gratis en compras desde ${precio(CATALOGO.envio.gratisDesde)}. Si recoges tu pedido en la planta, tampoco pagas envío.`,
      enlace: { href: "logistica.html", texto: "Ver cómo enviamos" }
    },
    seguimiento: {
      pregunta: "Seguir mi pedido",
      palabras: /rastre|seguimiento|seguir (mi )?pedido|numero de guia|guia|donde (esta|va) mi pedido|no ha llegado|estado de mi pedido/,
      texto: "Cuando despachamos tu pedido te enviamos el número de guía por correo y WhatsApp para que lo sigas en la página de la transportadora. Si tienes una duda con tu pedido, escríbenos con tu número de pedido.",
      whatsapp: "Hola, Café Raíces. Quiero saber el estado de mi pedido número: "
    },
    recoger: {
      pregunta: "Recoger en la planta",
      palabras: /recog|planta|ubicacion|direccion|donde (estan|quedan)|el tambo|punto fisico|tienda fisica|ir por/,
      texto: `Puedes recoger tu pedido en la planta, sin costo de envío: ${VENDEDOR.direccion}, ${VENDEDOR.ciudad}. Horario: ${VENDEDOR.horario}. Coordínalo antes por WhatsApp.`,
      enlace: { href: "ubicacion.html", texto: "Ver el mapa" }
    },
    envios: {
      pregunta: "Envíos y tiempos",
      palabras: /envi|domicil|transport|despach|llega|demora|cuanto se demora|tiempo de entrega|ciudad|municipio|a donde/,
      texto: `Despachamos desde Popayán a todo el país con una transportadora nacional. Tarifas: ${CATALOGO.envio.texto}. Tiempos: ${CATALOGO.envio.tiempos}.`,
      enlace: { href: "logistica.html", texto: "Ver cómo enviamos" },
      rapido: true
    },
    cupon: {
      pregunta: "Código de descuento",
      palabras: /^(?!.*club).*(cupon|codigo|descuento|bienvenida10|promo|oferta)/,
      texto: `Suscríbete al boletín y recibe el código BIENVENIDA10: ${CATALOGO.promociones.cupones.BIENVENIDA10.descripcion}. ${CATALOGO.promociones.cupones.BIENVENIDA10.condiciones} Lo escribes en el paso 1 del carrito.`,
      enlace: { href: "novedades.html", texto: "Suscribirme al boletín" }
    },
    cancelarClub: {
      pregunta: "Pausar o cancelar el Club",
      palabras: /(paus|cancel|salir|baja|retirar).*(club|suscripcion)|(club|suscripcion).*(paus|cancel|baja|retir)/,
      texto: "Entra a Mi cuenta, sección Club Raíces, y elige «Pausar» o «Cancelar». Lo haces cuando quieras.",
      enlace: { href: "cuenta.html", texto: "Ir a Mi cuenta" }
    },
    club: {
      pregunta: "Club Raíces",
      palabras: /club|suscrip|membres|cada 15|cada 30|cada mes|automatic/,
      texto: "Con el Club Raíces recibes tu café cada 15 o 30 días con 10 % de descuento. Eliges presentación y molienda, y lo pausas o cancelas desde tu cuenta cuando quieras.",
      enlace: { href: "club.html", texto: "Conocer el Club" },
      rapido: true
    },
    kits: {
      pregunta: "Kits y regalos",
      palabras: /kit|regalo|regalar|detalle|ancheta|fecha especial|cumpleanos|navidad|amor y amistad|dia de la madre|dia del padre/,
      texto: CATALOGO.kits.map((k) => `${k.nombre}: ${k.contenido} (${precio(k.precio)})`).join(" · ") + ".",
      enlace: { href: "kits.html", texto: "Ver los kits" },
      rapido: true
    },
    volumen: {
      pregunta: "Ventas por volumen",
      palabras: /por mayor|al mayor|mayorista|volumen|cafeteria|restaurante|oficina|empresa|negocio|distribuir|revender|cotiza/,
      texto: "Tenemos precios especiales para cafeterías, tiendas y oficinas, por cotización. Escríbenos con la presentación y la cantidad que necesitas.",
      whatsapp: "Hola, Café Raíces. Quiero una cotización por volumen para mi negocio."
    },
    granoMolido: {
      pregunta: "¿Grano o molido?",
      palabras: /grano o molido|molido o grano|grano|molid|molino|moler|molienda/,
      texto: "Si no tienes molino, pídelo molido: está listo para olla, colador o cafetera. Si tienes molino, pídelo en grano y muélelo justo antes de preparar.",
      enlace: { href: "quiz.html", texto: "Hacer el cuestionario Encuentra tu café" }
    },
    preparar: {
      pregunta: "Cómo prepararlo",
      palabras: /prepar|cafetera|receta|olla|colad|greca|goteo|prensa|francesa|tinto|cuantas cucharadas|como se hace/,
      texto: "No necesitas cafetera: calienta una taza de agua, agrega 2 cucharadas de café molido, deja reposar 4 minutos y cuela. También tenemos guías para greca, cafetera de goteo y prensa francesa.",
      enlace: { href: "preparar.html", texto: "Ver recetas y videos" },
      rapido: true
    },
    frescura: {
      pregunta: "Frescura",
      palabras: /fresc|tostad|tueste|tostion|fecha de tostado|valvula|vacio|empaque|bolsa/,
      texto: "Tostamos por lotes según los pedidos: ningún lote sale con más de 15 días de tostado y la fecha de tueste va en la bolsa. La bolsa kraft tiene válvula unidireccional y sellado al vacío para conservar el aroma.",
      enlace: { href: "logistica.html", texto: "Ver el empaque" }
    },
    conservar: {
      pregunta: "Cómo guardarlo",
      palabras: /guardar|conservar|vence|vencimiento|vida util|dura|caduc|nevera|congel/,
      texto: "Cerrado, su vida útil de referencia es de 6 meses en un lugar fresco, seco y protegido de la luz. Una vez abierto, disfrútalo en las siguientes 4 a 6 semanas, bien cerrado en un frasco oscuro y hermético. La fecha de vencimiento definitiva va en la etiqueta."
    },
    sabor: {
      pregunta: "Sabor y ficha técnica",
      palabras: /sabor|\bsabe\b|nota|cata|aroma|acidez|cuerpo|variedad|proceso|altitud|altura|ficha|perfil|lote|trazabilidad/,
      texto: `Ficha de referencia: ${CATALOGO.origen.tipo}, tostión ${CATALOGO.origen.tostion.toLowerCase()}, proceso ${CATALOGO.origen.proceso.toLowerCase()}, variedades ${CATALOGO.origen.variedad}. Notas de ${CATALOGO.origen.notasCata.toLowerCase()}.`,
      enlace: { href: "origen.html", texto: "Ver el origen y la ficha" }
    },
    origen: {
      pregunta: "Nuestro origen",
      palabras: /origen|de donde|popayan|cauca|famili|caficultor|finca|productor|arabica|quienes son|quien(es)? (son|somos)|historia|intermediari|comercio justo/,
      texto: "Somos Café Raíces de Colombia: café 100 % arábica cultivado por familias caficultoras de Popayán, Cauca, tostado y empacado en origen y vendido directo, sin intermediarios. Cuando compras directo, el valor de tu taza se queda en el campo.",
      enlace: { href: "origen.html", texto: "Conocer nuestro origen" }
    },
    precios: {
      pregunta: "Precios",
      palabras: /precio|cuanto (vale|cuesta)|valor|cuesta|tarifa de cafe|libra|kilo|media libra|presentacion|tamano|gramos/,
      texto: CATALOGO.productos.map((p) => `${p.presentacion} (${p.peso}): ${precio(p.precio)}`).join(" · ") + ". En grano o molido. El envío se suma aparte.",
      enlace: { href: "tienda.html", texto: "Ir a la tienda" },
      rapido: true
    },
    comprar: {
      pregunta: "Cómo comprar",
      palabras: /como (compro|comprar|pido|hago un pedido)|hacer un pedido|quiero (comprar|pedir)|carrito/,
      texto: "Elige tu café en la tienda, agrégalo al carrito y sigue los 5 pasos: carrito, datos, envío, medio de pago y confirmación. También puedes pedir directo por WhatsApp con tu nombre, la presentación y si lo quieres molido o en grano.",
      enlace: { href: "tienda.html", texto: "Ir a la tienda" }
    },
    factura: {
      pregunta: "Factura",
      palabras: /factura|dian|iva|impuesto|rut|nit/,
      texto: "Cada pedido va con su factura electrónica, según la normativa de la DIAN. Los precios que ves son finales, con los impuestos que correspondan incluidos; el envío se suma aparte."
    },
    retracto: {
      pregunta: "Retracto",
      palabras: /retract|arrepent|ya no lo quiero|devolver la compra/,
      texto: "El retracto se aplica según el artículo 47 de la Ley 1480 de 2011, que tiene excepciones para alimentos; si tu café llega dañado o diferente, repórtalo dentro de las 48 horas siguientes a la entrega.",
      enlace: { href: "legal.html#retracto", texto: "Ver condiciones" }
    },
    devoluciones: {
      pregunta: "Devoluciones",
      palabras: /devol|cambio|reembols|da[nñ]ad|roto|mal estado|reclamo|queja|garantia|incompleto|equivocad/,
      texto: "Si tu pedido llega dañado o no cumple lo prometido, te lo reponemos o te devolvemos el dinero sin costo. Escríbenos por WhatsApp con tu número de pedido y una foto del empaque.",
      enlace: { href: "legal.html#devoluciones", texto: "Ver la política" },
      whatsapp: "Hola, Café Raíces. Tuve un problema con mi pedido número: "
    },
    datos: {
      pregunta: "Mis datos",
      palabras: /datos personales|privacidad|habeas|ley 1581|borrar mis datos|mis datos/,
      texto: "Solo usamos tus datos con tu autorización, para gestionar tus pedidos y, si lo aceptas, enviarte el boletín. Puedes conocerlos, actualizarlos o pedir que los borremos.",
      enlace: { href: "legal.html#datos", texto: "Ver la política de datos" }
    },
    boletin: {
      pregunta: "Boletín",
      palabras: /boletin|newsletter|correos|suscribirme al correo|dejar de recibir/,
      texto: "En el boletín te enviamos la receta del mes, historias de las familias caficultoras y la promoción vigente. Al suscribirte recibes BIENVENIDA10. Cada correo trae el enlace «Cancelar suscripción».",
      enlace: { href: "novedades.html", texto: "Ver Novedades" }
    },
    cuenta: {
      pregunta: "Mi cuenta",
      palabras: /mi cuenta|registr|iniciar sesion|contrasena|usuario|mis pedidos|historial/,
      texto: "En Mi cuenta ves tus pedidos y tu suscripción al Club. En esta versión del sitio todo se guarda solo en tu navegador.",
      enlace: { href: "cuenta.html", texto: "Ir a Mi cuenta" }
    },
    horario: {
      pregunta: "Horario de atención",
      palabras: /horario|a que hora|atienden|abren|cierran|dias de atencion/,
      texto: `Atendemos de ${VENDEDOR.horario}. Por WhatsApp respondemos en menos de 15 minutos en ese horario.`
    },
    redes: {
      pregunta: "Redes sociales",
      palabras: /redes|facebook|instagram|youtube|tiktok|siguen|seguirlos/,
      texto: "Síguenos en " + REDES.map((r) => `<a href="${r.url}" target="_blank" rel="noopener">${r.nombre}</a>`).join(", ") + "."
    },
    contacto: {
      pregunta: "Contacto",
      palabras: /contact|correo|email|mail|telefono|celular|numero|llamar|escribir/,
      texto: `Escríbenos por WhatsApp o al correo <a href="mailto:${VENDEDOR.correo}">${VENDEDOR.correo}</a>. Horario: ${VENDEDOR.horario}.`,
      whatsapp: "Hola, Café Raíces. Quiero hacer una pregunta."
    },
    persona: {
      pregunta: "Hablar con una persona",
      palabras: /persona|asesor|humano|alguien|whatsapp|hablar|ayuda/,
      texto: `Te atendemos por WhatsApp. Respondemos en menos de 15 minutos en horario de atención (${VENDEDOR.horario}).`,
      whatsapp: "Hola, Café Raíces. Quiero hablar con una persona.",
      rapido: true
    }
  };
  // Normaliza lo que escribe la persona: minúsculas y sin tildes
  const normalizar = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  const buscarTema = (texto) => {
    const t = normalizar(texto);
    return Object.keys(RESPUESTAS).find((clave) => RESPUESTAS[clave].palabras.test(t));
  };

  function insertarFlotantes() {
    // Botón flotante de WhatsApp (abajo a la derecha)
    const wa = document.createElement("a");
    wa.className = "flotante-whatsapp";
    wa.href = enlaceWhatsApp("Hola, Café Raíces. Quiero hacer una pregunta.");
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.setAttribute("aria-label", "Escribir por WhatsApp (se abre en otra pestaña)");
    wa.innerHTML = ICONOS.whatsapp;

    // Botón del chat (encima del de WhatsApp, para no taparse)
    const botonChat = document.createElement("button");
    botonChat.type = "button";
    botonChat.className = "flotante-chat";
    botonChat.setAttribute("aria-label", "Abrir chat de ayuda");
    botonChat.setAttribute("aria-expanded", "false");
    botonChat.setAttribute("aria-controls", "panel-chat");
    botonChat.innerHTML = ICONOS.chat;

    const panel = document.createElement("section");
    panel.className = "panel-chat";
    panel.id = "panel-chat";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Chat de ayuda de Café Raíces");
    panel.innerHTML = `
      <header><strong>Café Raíces · Ayuda</strong><button type="button" aria-label="Cerrar chat">×</button></header>
      <div class="chat-mensajes" aria-live="polite"></div>
      <div class="chat-opciones"></div>
      <form class="chat-entrada" autocomplete="off">
        <label class="visualmente-oculto" for="chat-texto">Escribe tu pregunta</label>
        <input id="chat-texto" type="text" placeholder="Escribe tu pregunta…" maxlength="200">
        <button class="boton boton-primario boton-pequeno" type="submit">Enviar</button>
      </form>`;

    document.body.append(panel, botonChat, wa);

    const mensajes = $(".chat-mensajes", panel);
    const opciones = $(".chat-opciones", panel);
    let iniciado = false;

    function burbuja(html, deUsuario) {
      const b = document.createElement("div");
      b.className = "burbuja " + (deUsuario ? "burbuja-usuario" : "burbuja-bot");
      b.innerHTML = html;
      mensajes.appendChild(b);
      mensajes.scrollTop = mensajes.scrollHeight;
    }
    function responder(clave) {
      const r = RESPUESTAS[clave];
      let html = marcar(r.texto);
      if (r.enlace) html += `<br><a href="${r.enlace.href}">${esc(r.enlace.texto)} →</a>`;
      if (r.whatsapp) html += `<br><a href="${enlaceWhatsApp(r.whatsapp)}" target="_blank" rel="noopener">Escribir por WhatsApp →</a>`;
      burbuja(html);
    }
    function pintarOpciones() {
      opciones.innerHTML = Object.keys(RESPUESTAS).filter((c) => RESPUESTAS[c].rapido)
        .map((c) => `<button type="button" data-clave="${c}">${RESPUESTAS[c].pregunta}</button>`).join("");
    }
    function abrir() {
      panel.hidden = false;
      botonChat.setAttribute("aria-expanded", "true");
      botonChat.setAttribute("aria-label", "Cerrar chat de ayuda");
      if (!iniciado) {
        burbuja("¡Hola! 👋 Soy el asistente de Café Raíces. Elige un tema o escribe tu pregunta con tus palabras (por ejemplo: «¿cuánto vale la libra?», «¿llegan a Cali?» o «no tengo cafetera»). Si no sé la respuesta, te paso con una persona por WhatsApp.");
        pintarOpciones();
        iniciado = true;
      }
      $("#chat-texto").focus();
    }
    function cerrar() {
      panel.hidden = true;
      botonChat.setAttribute("aria-expanded", "false");
      botonChat.setAttribute("aria-label", "Abrir chat de ayuda");
      botonChat.focus();
    }

    botonChat.addEventListener("click", () => (panel.hidden ? abrir() : cerrar()));
    $("header button", panel).addEventListener("click", cerrar);
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
    opciones.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-clave]");
      if (!b) return;
      burbuja(esc(b.textContent), true);
      responder(b.dataset.clave);
    });
    $(".chat-entrada", panel).addEventListener("submit", (e) => {
      e.preventDefault();
      const campo = $("#chat-texto");
      const texto = campo.value.trim();
      if (!texto) return;
      burbuja(esc(texto), true);
      campo.value = "";
      const clave = buscarTema(texto);
      if (clave) {
        responder(clave);
      } else {
        // No sabe la respuesta: pasa a WhatsApp con la pregunta ya escrita
        burbuja(`No tengo esa respuesta todavía. Te paso con una persona del equipo: <br><a href="${enlaceWhatsApp("Hola, Café Raíces. Tengo esta pregunta: " + texto)}" target="_blank" rel="noopener">Continuar por WhatsApp →</a>`);
      }
    });
  }

  /* ---------- 6. Banner de cookies ---------- */
  // El sitio hoy solo usa almacenamiento esencial (carrito, preferencias).
  // Si más adelante se agrega analítica (p. ej. Google Analytics) o píxel de Meta,
  // cargarla SOLO cuando el consentimiento sea "todas" (ver función cargarNoEsenciales).

  function cargarNoEsenciales() {
    // AQUÍ se cargarían los scripts de analítica o publicidad, si se agregan.
  }

  function mostrarBannerCookies(forzar) {
    const elegido = almacen.leer("cookies-consentimiento", null);
    if (elegido && !forzar) {
      if (elegido === "todas") cargarNoEsenciales();
      return;
    }
    let banner = $("#banner-cookies");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "banner-cookies";
      banner.className = "banner-cookies";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", "Aviso de cookies");
      banner.innerHTML = `
        <p>Usamos almacenamiento esencial para que funcionen el carrito y tus preferencias. Con tu permiso, también usaríamos cookies de medición para mejorar el sitio. <a href="legal.html#cookies">Más información</a></p>
        <div class="grupo-botones">
          <button type="button" class="boton boton-secundario boton-pequeno" data-cookies="esenciales">Rechazar no esenciales</button>
          <button type="button" class="boton boton-primario boton-pequeno" data-cookies="todas">Aceptar todas</button>
        </div>`;
      document.body.appendChild(banner);
      banner.addEventListener("click", (e) => {
        const b = e.target.closest("[data-cookies]");
        if (!b) return;
        almacen.guardar("cookies-consentimiento", b.dataset.cookies);
        banner.hidden = true;
        if (b.dataset.cookies === "todas") cargarNoEsenciales();
        avisar("Guardamos tu preferencia de cookies.");
      });
    }
    banner.hidden = false;
  }

  /* ---------- 7. Carrito (localStorage) ---------- */
  // Cada línea: { id, molienda, cantidad }. La clave de línea es id|molienda.

  const Carrito = {
    leer() { return almacen.leer("carrito", []).filter((l) => CATALOGO.buscar(l.id)); },
    guardar(lineas) { almacen.guardar("carrito", lineas); actualizarContador(); },
    agregar(id, molienda, cantidad) {
      const lineas = Carrito.leer();
      const linea = lineas.find((l) => l.id === id && l.molienda === molienda);
      if (linea) linea.cantidad = Math.min(99, linea.cantidad + cantidad);
      else lineas.push({ id, molienda, cantidad: Math.min(99, cantidad) });
      Carrito.guardar(lineas);
      const p = CATALOGO.buscar(id);
      avisar(`Agregaste ${cantidad} × ${p.presentacion} ${CATALOGO.molienda(molienda).nombre.toLowerCase()} al carrito.`, { href: "carrito.html", texto: "Ver carrito" });
    },
    cambiar(id, molienda, cantidad) {
      const lineas = Carrito.leer();
      const linea = lineas.find((l) => l.id === id && l.molienda === molienda);
      if (linea) linea.cantidad = Math.max(1, Math.min(99, cantidad || 1));
      Carrito.guardar(lineas);
    },
    quitar(id, molienda) { Carrito.guardar(Carrito.leer().filter((l) => !(l.id === id && l.molienda === molienda))); },
    vaciar() { Carrito.guardar([]); },
    unidades() { return Carrito.leer().reduce((s, l) => s + l.cantidad, 0); },
    subtotal() { return Carrito.leer().reduce((s, l) => s + CATALOGO.buscar(l.id).precio * l.cantidad, 0); },
    // Totales con cupón y envío. El envío queda null mientras no haya tarifa confirmada.
    // destino (opcional): { entrega: "domicilio" | "recoger", departamento: "cauca" | "valle" | "otro" }
    totales(destino) {
      const subtotal = Carrito.subtotal();
      const codigo = almacen.leer("cupon", null);
      const cupon = codigo ? CATALOGO.promociones.cupones[codigo] : null;
      const descuento = cupon ? Math.round(subtotal * cupon.descuento) : 0;
      const e = CATALOGO.envio;
      let envio = typeof e.costo === "number" ? e.costo : null;
      if (destino && destino.entrega === "recoger") envio = 0;
      else if (destino && e.tarifas && e.tarifas[destino.departamento] != null) {
        envio = (subtotal - descuento) >= e.gratisDesde ? 0 : e.tarifas[destino.departamento];
      }
      return { subtotal, codigo: cupon ? codigo : null, descuento, envio, total: subtotal - descuento + (envio || 0) };
    }
  };

  function actualizarContador() {
    const c = $("#contador-carrito");
    if (!c) return;
    const n = Carrito.unidades();
    c.textContent = n;
    c.hidden = n === 0;
    c.parentElement.setAttribute("aria-label", n ? `Carrito de compras, ${n} productos` : "Carrito de compras, vacío");
  }

  /* ---------- 8. Formularios (validación y mensajes) ---------- */
  // Todos los formularios usan novalidate + esta validación, para mostrar
  // mensajes claros en español dentro de la página (sin alert()).

  function mensajeError(campo) {
    const v = campo.validity;
    if (v.valueMissing) return campo.type === "checkbox" ? "Debes marcar esta casilla para continuar." :
      (campo.type === "radio" ? "Elige una opción." : "Este campo es obligatorio.");
    if (v.typeMismatch && campo.type === "email") return "Escribe un correo válido, por ejemplo nombre@correo.com.";
    if (v.patternMismatch) return campo.dataset.error || "Revisa el formato de este campo.";
    if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
    if (v.rangeUnderflow || v.rangeOverflow) return `El valor debe estar entre ${campo.min} y ${campo.max}.`;
    return "Revisa este campo.";
  }

  function limpiarError(campo) {
    campo.removeAttribute("aria-invalid");
    const err = document.getElementById("error-" + (campo.id || campo.name));
    if (err) err.remove();
  }

  function validarFormulario(form) {
    let primero = null;
    const vistos = new Set();
    $$("input, select, textarea", form).forEach((campo) => {
      if (!campo.willValidate) return;
      if (campo.type === "radio") {
        if (vistos.has(campo.name)) return;
        vistos.add(campo.name);
      }
      limpiarError(campo);
      if (!campo.checkValidity()) {
        campo.setAttribute("aria-invalid", "true");
        const err = document.createElement("p");
        err.className = "error-campo";
        err.id = "error-" + (campo.id || campo.name);
        err.textContent = mensajeError(campo);
        const ancla = campo.closest(".casilla, fieldset, .campo") || campo;
        ancla.appendChild(err);
        campo.setAttribute("aria-describedby", err.id);
        if (!primero) primero = campo;
      }
    });
    if (primero) primero.focus();
    return !primero;
  }

  function mostrarMensaje(form, html, tipo) {
    let caja = $(".mensaje-formulario", form);
    if (!caja) {
      caja = document.createElement("div");
      caja.className = "mensaje-formulario";
      caja.setAttribute("role", "status");
      caja.setAttribute("aria-live", "polite");
      form.appendChild(caja);
    }
    caja.className = "mensaje-formulario " + (tipo === "error" ? "mensaje-error" : "mensaje-ok");
    caja.innerHTML = html;
    caja.setAttribute("tabindex", "-1");
    caja.focus();
  }

  // Manejadores por tipo de formulario (atributo data-formulario en el <form>)
  const MANEJADORES = {
    boletin(form) {
      mostrarMensaje(form, "¡Listo! Te damos la bienvenida a Café Raíces. Tu código <strong>BIENVENIDA10</strong> te da 10 % de descuento en tu primera compra: escríbelo en el carrito.");
    },
    contacto(form, datos) {
      const texto = `Hola, Café Raíces. Soy ${datos.get("nombre")}. ${datos.get("mensaje")}`;
      mostrarMensaje(form, `Recibimos tu mensaje, ${esc(datos.get("nombre"))}. Te responderemos pronto. Si es urgente, <a href="${enlaceWhatsApp(texto)}" target="_blank" rel="noopener">escríbenos por WhatsApp</a>.`);
    },
    cotizacion(form, datos) {
      const texto = `Hola, Café Raíces. Quiero una cotización por volumen.\nEmpresa: ${datos.get("empresa")}\nTipo de negocio: ${datos.get("tipo")}\nCiudad: ${datos.get("ciudad")}\nPresentación: ${datos.get("presentacion")}\nCantidad aproximada al mes: ${datos.get("cantidad")}\nContacto: ${datos.get("nombre")} · ${datos.get("telefono")}`;
      mostrarMensaje(form, `Recibimos tu solicitud de cotización. Te contactaremos por correo o WhatsApp. Si quieres agilizarla, <a href="${enlaceWhatsApp(texto)}" target="_blank" rel="noopener">envíala también por WhatsApp</a>.`);
    }
  };

  function activarFormularios() {
    $$("form[data-formulario]").forEach((form) => {
      form.setAttribute("novalidate", "");
      form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) limpiarError(e.target); });
      form.addEventListener("change", (e) => { if (e.target.getAttribute("aria-invalid")) limpiarError(e.target); });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validarFormulario(form)) {
          mostrarMensaje(form, "Revisa los campos marcados.", "error");
          return;
        }
        const datos = new FormData(form);
        /* FORMSPREE: para recibir estos formularios por correo:
           1) Crear un formulario gratis en https://formspree.io y copiar su URL.
           2) En el <form> poner action="https://formspree.io/f/XXXXXXXX" method="POST".
           3) Descomentar este envío:
           fetch(form.action, { method: "POST", body: datos, headers: { Accept: "application/json" } })
             .then((r) => r.ok ? MANEJADORES[tipo](form, datos) : mostrarMensaje(form, "No pudimos enviar el formulario. Intenta de nuevo.", "error"));
        */
        const tipo = form.dataset.formulario;
        if (MANEJADORES[tipo]) MANEJADORES[tipo](form, datos);
        $$("input:not([type=radio]):not([type=checkbox]), textarea", form).forEach((c) => { if (c.type !== "hidden") c.value = ""; });
        $$("input[type=checkbox]", form).forEach((c) => { c.checked = false; });
      });
    });
  }

  /* ---------- 9. Videos de YouTube ---------- */
  // <div class="marco-16x9" data-video="publicitario"></div> o data-video="receta"

  function insertarVideos() {
    const VIDEOS = {
      publicitario: { id: YOUTUBE_VIDEO_ID, local: VIDEO_PUBLICITARIO_LOCAL, titulo: "Video publicitario de Café Raíces de Colombia", pendiente: "Video publicitario (40-50 s) — enlace por confirmar" },
      receta: { id: YOUTUBE_VIDEO_RECETA_ID, local: VIDEO_RECETA_LOCAL, titulo: "Cómo preparar café colado sin cafetera", pendiente: "Video corto «café colado en 3 pasos» — enlace por confirmar" }
    };
    $$("[data-video]").forEach((caja) => {
      const v = VIDEOS[caja.dataset.video];
      if (!v) return;
      if (/^[\w-]{11}$/.test(v.id)) {
        caja.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}" title="${esc(v.titulo)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      } else if (v.local) {
        // preload="none": el video solo se descarga cuando el visitante le da reproducir
        caja.innerHTML = `<video controls preload="none" playsinline poster="${v.local.portada}" title="${esc(v.titulo)}"><source src="${v.local.archivo}" type="video/mp4">Tu navegador no puede reproducir este video.</video>`;
      } else {
        caja.innerHTML = `<div class="video-pendiente"><div><div class="icono-play" aria-hidden="true">▶</div><p><strong>${esc(v.pendiente)}</strong></p><p><span class="pendiente">[POR CONFIRMAR ID de YouTube]</span></p></div></div>`;
      }
    });
  }

  /* ---------- 10. Reseñas y calificación ---------- */
  // Se guardan en localStorage SOLO como demostración (cada navegador ve las suyas).
  // Arrancan vacías: no se precargan reseñas. Para producción, usar una app de
  // reseñas o un backend (ver NOTAS.md).

  const leerResenas = (id) => almacen.leer("resenas-" + id, []);
  const estrellasTexto = (n) => "★★★★★".slice(0, Math.round(n)) + "☆☆☆☆☆".slice(0, 5 - Math.round(n));

  function htmlResena(r, conProducto) {
    const p = conProducto ? CATALOGO.buscar(r.producto) : null;
    return `<article class="resena">
      <span class="estrellas" aria-label="${r.estrellas} de 5 estrellas">${estrellasTexto(r.estrellas)}</span>
      <p>${esc(r.comentario)}</p>
      <p class="meta">${esc(r.nombre)} · ${fechaCorta(r.fecha)}${p ? " · " + esc(p.presentacion) : ""}</p>
    </article>`;
  }

  function renderResenas(contenedor, id) {
    const lista = leerResenas(id);
    const promedio = lista.length ? lista.reduce((s, r) => s + r.estrellas, 0) / lista.length : 0;
    const uid = "res-" + id;
    contenedor.innerHTML = `
      <div class="resumen-resenas">
        ${lista.length
          ? `<span class="estrellas" aria-hidden="true">${estrellasTexto(promedio)}</span><strong>${promedio.toFixed(1).replace(".", ",")} de 5</strong><span class="suave">(${lista.length} ${lista.length === 1 ? "opinión" : "opiniones"})</span>`
          : ""}
      </div>
      <div class="lista-resenas">
        ${lista.length ? lista.slice().reverse().map((r) => htmlResena(r)).join("")
          : `<div class="sin-resenas"><p><strong>Sé el primero en opinar</strong></p><p class="suave" style="margin:0">Todavía no hay reseñas de este producto.</p></div>`}
      </div>
      <form class="tarjeta formulario" id="form-${uid}" novalidate>
        <h3>Deja tu opinión</h3>
        <fieldset class="campo">
          <legend>Tu calificación</legend>
          <div class="selector-estrellas">
            ${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="${uid}-e${n}" name="estrellas" value="${n}" required><label for="${uid}-e${n}" title="${n} de 5"><span aria-hidden="true">★</span><span class="visualmente-oculto">${n} ${n === 1 ? "estrella" : "estrellas"}</span></label>`).join("")}
          </div>
        </fieldset>
        <div class="campo"><label for="${uid}-nombre">Tu nombre</label><input id="${uid}-nombre" name="nombre" type="text" required maxlength="40" autocomplete="given-name"></div>
        <div class="campo"><label for="${uid}-comentario">Tu comentario</label><textarea id="${uid}-comentario" name="comentario" required minlength="10" maxlength="500"></textarea></div>
        <p class="aviso-demo">Versión de demostración: tu reseña se guarda solo en este navegador. Al publicarla aceptas que se muestre tu nombre y comentario.</p>
        <div><button class="boton boton-primario" type="submit">Publicar reseña</button></div>
      </form>`;

    const form = $("#form-" + uid, contenedor);
    form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) limpiarError(e.target); });
    form.addEventListener("change", (e) => { if (e.target.name === "estrellas") $$("[name=estrellas]", form).forEach(limpiarError); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validarFormulario(form)) { mostrarMensaje(form, "Revisa los campos marcados.", "error"); return; }
      const d = new FormData(form);
      const nuevas = leerResenas(id);
      nuevas.push({ producto: id, estrellas: Number(d.get("estrellas")), nombre: d.get("nombre").trim(), comentario: d.get("comentario").trim(), fecha: new Date().toISOString() });
      almacen.guardar("resenas-" + id, nuevas);
      renderResenas(contenedor, id);
      avisar("¡Gracias por tu opinión!");
    });
  }

  /* ---------- 11. Páginas ---------- */

  // Tarjeta de producto reutilizable (inicio y tienda)
  function htmlTarjetaProducto(p, molienda) {
    const m = CATALOGO.molienda(molienda || "molido");
    return `<article class="tarjeta tarjeta-producto">
      <a class="imagen" href="producto.html?id=${p.id}"><img src="${p.imagen}" alt="Bolsa kraft con etiqueta verde de Café Raíces de Colombia de ${esc(p.peso)}" width="300" height="411" loading="lazy"></a>
      <h3><a href="producto.html?id=${p.id}">${esc(p.presentacion)} · ${esc(p.peso)}</a></h3>
      <p class="suave pequeno" style="margin:0">${esc(p.resumen)}</p>
      <p class="precio" style="margin:0">${precio(p.precio)}</p>
      <p class="precio-club" style="margin:0">Con Club Raíces: ${precio(CATALOGO.precioClub(p.precio))}</p>
      <p class="pequeno" style="margin:0">Molienda: <strong>${esc(m.nombre)}</strong></p>
      <div class="acciones">
        <button class="boton boton-primario boton-pequeno" type="button" data-agregar="${p.id}" data-molienda="${m.id}">Agregar al carrito</button>
        <a class="boton boton-secundario boton-pequeno" href="producto.html?id=${p.id}">Ver detalle</a>
      </div>
    </article>`;
  }
  // Delegación: cualquier botón [data-agregar] agrega 1 unidad al carrito
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-agregar]");
    if (!b) return;
    Carrito.agregar(b.dataset.agregar, b.dataset.molienda || "molido", Number(b.dataset.cantidad) || 1);
  });

  const PAGINAS = {};

  /* Inicio: productos destacados y resumen de reseñas */
  PAGINAS.inicio = function () {
    const destacados = $("#productos-destacados");
    if (destacados) destacados.innerHTML = CATALOGO.productos.map((p) => htmlTarjetaProducto(p)).join("");

    const caja = $("#resenas-inicio");
    if (caja) {
      const todas = CATALOGO.productos.flatMap((p) => leerResenas(p.id));
      if (!todas.length) {
        caja.innerHTML = `<div class="sin-resenas"><p><strong>Sé el primero en opinar</strong></p><p class="suave">Cuando pruebes nuestro café, cuéntanos cómo te fue desde la ficha del producto.</p><a class="boton boton-secundario boton-pequeno" href="tienda.html">Elegir mi café</a></div>`;
      } else {
        const prom = todas.reduce((s, r) => s + r.estrellas, 0) / todas.length;
        const recientes = todas.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 3);
        caja.innerHTML = `<div class="resumen-resenas"><span class="estrellas" aria-hidden="true">${estrellasTexto(prom)}</span><strong>${prom.toFixed(1).replace(".", ",")} de 5</strong><span class="suave">(${todas.length} opiniones)</span></div>
          <div class="grilla grilla-3">${recientes.map((r) => htmlResena(r, true)).join("")}</div>`;
      }
    }
  };

  /* Tienda: filtros por presentación y molienda */
  PAGINAS.tienda = function () {
    const lista = $("#lista-productos");
    const form = $("#filtros");
    if (!lista || !form) return;
    function pintar() {
      const pres = (form.querySelector("[name=presentacion]:checked") || {}).value || "todas";
      const mol = (form.querySelector("[name=molienda]:checked") || {}).value || "molido";
      const productos = CATALOGO.productos.filter((p) => pres === "todas" || p.id === pres);
      lista.innerHTML = productos.map((p) => htmlTarjetaProducto(p, mol)).join("");
      $("#conteo-productos").textContent = `${productos.length} ${productos.length === 1 ? "producto" : "productos"} · ${CATALOGO.molienda(mol).nombre.toLowerCase()}`;
    }
    form.addEventListener("change", pintar);
    pintar();
  };

  /* Ficha de producto: producto.html?id=media-libra | libra | kilo */
  PAGINAS.producto = function () {
    const ficha = $("#ficha");
    let p = CATALOGO.buscar(parametro("id") || "");
    if (!p) {
      ficha.innerHTML = `<div class="tarjeta"><h1>No encontramos ese producto</h1><p>Revisa el enlace o vuelve a la tienda para elegir tu presentación.</p><a class="boton boton-primario" href="tienda.html">Ir a la tienda</a></div>`;
      return;
    }
    const o = CATALOGO.origen;

    function pintar(molInicial) {
      molInicial = molInicial || "molido";
      document.title = `${p.nombre} (${p.peso}) | Café Raíces de Colombia`;
      const meta = $('meta[name="description"]');
      if (meta) meta.setAttribute("content", `${p.nombre} (${p.peso}): café 100 % arábica tostado en Popayán, en grano o molido, a ${precio(p.precio)}. Pide en línea o por WhatsApp.`);

      ficha.innerHTML = `
        <nav class="migas" aria-label="Ruta"><a href="index.html">Inicio</a> › <a href="tienda.html">Tienda</a> › ${esc(p.presentacion)}</nav>
        <div class="ficha">
          <div class="ficha-galeria">
            <figure class="principal" style="margin:0">
              <img src="${p.imagen}" alt="Bolsa kraft con etiqueta verde de Café Raíces de Colombia de ${esc(p.peso)}" width="300" height="411">
              <figcaption class="suave pequeno" style="margin-top:8px">Bolsa de ${esc(p.peso)}: kraft, con válvula unidireccional y sellado al vacío. Imagen del empaque del proyecto.</figcaption>
            </figure>
            <figure class="foto-real" style="margin:0"><img src="img/fotos/cafe-tostado-molino.webp" alt="Café tostado en grano en la tolva de un molino manual" width="1050" height="1400" loading="lazy"><figcaption class="suave pequeno">Café tostado en grano, listo para moler.</figcaption></figure>
          </div>

          <div class="ficha-compra">
            <p class="eyebrow" style="margin:0">Popayán, Cauca · 100 % arábica</p>
            <h1 style="margin:0">${esc(p.nombre)}, tostado en origen</h1>
            <p class="lead" style="margin:0">Molido o en grano. De familias caficultoras del Cauca directo a tu taza.</p>
            <div>
              <span class="precio" id="precio-ficha">${precio(p.precio)}</span>
              <span class="suave pequeno"> · ${esc(p.peso)} · el envío se suma aparte</span>
              <p class="precio-club" style="margin:4px 0 0">En el Club Raíces: ${precio(CATALOGO.precioClub(p.precio))} (10 % menos)</p>
            </div>
            <form id="form-compra" class="formulario" novalidate>
              <fieldset class="campo">
                <legend>Presentación</legend>
                <div class="opciones">
                  ${CATALOGO.productos.map((x) => `<label class="opcion"><input type="radio" name="pres" value="${x.id}" ${x.id === p.id ? "checked" : ""}><span>${esc(x.presentacion)}</span></label>`).join("")}
                </div>
              </fieldset>
              <fieldset class="campo">
                <legend>¿Cómo lo quieres?</legend>
                <div class="opciones">
                  ${CATALOGO.moliendas.map((m) => `<label class="opcion"><input type="radio" name="molienda" value="${m.id}" ${m.id === molInicial ? "checked" : ""}><span>${m.id === "molido" ? "Molido (si no tienes molino)" : "En grano"}</span></label>`).join("")}
                </div>
              </fieldset>
              <div class="campo">
                <label for="cantidad-ficha">Cantidad</label>
                <div class="cantidad">
                  <button type="button" data-paso="-1" aria-label="Quitar una">−</button>
                  <input id="cantidad-ficha" type="number" min="1" max="99" value="1" inputmode="numeric">
                  <button type="button" data-paso="1" aria-label="Agregar una">+</button>
                </div>
              </div>
              <div class="grupo-botones">
                <button class="boton boton-primario" type="submit">Agregar al carrito</button>
                <a class="boton boton-whatsapp" id="pedir-whatsapp" href="#" target="_blank" rel="noopener">${ICONOS.whatsapp.replace('aria-hidden="true"', 'aria-hidden="true" width="20" height="20"')} Pedir por WhatsApp</a>
              </div>
              <p class="pequeno suave" style="margin:0">${NUMERO_WHATSAPP_LISTO ? "Se abre WhatsApp con este mensaje" : "Se abre nuestro chat de WhatsApp y copiamos este mensaje para que lo pegues"}: <em id="texto-whatsapp"></em></p>
            </form>
            <ul class="chips medios-pago" aria-label="Medios de pago">${CATALOGO.mediosPago.map((m) => `<li class="chip">${esc(m.nombre)}</li>`).join("")}</ul>
            <div>
              <p>${esc(p.descripcion)}</p>
              <p>${esc(p.paraQuien)}</p>
            </div>
          </div>
        </div>

        <section class="seccion" aria-labelledby="t-origen">
          <div class="dos-columnas">
            <div>
              <h2 id="t-origen">Origen de este lote</h2>
              <p class="suave">Cada bolsa trae su código de lote y su fecha de tostión. Ningún pedido sale con más de 15 días de tostado.</p>
              <dl class="datos-origen">
                <div><dt>Región</dt><dd>${esc(o.region)}</dd></div>
                <div><dt>Tipo</dt><dd>${esc(o.tipo)}</dd></div>
                <div><dt>Altitud</dt><dd>${esc(o.altitud)}</dd></div>
                <div><dt>Variedad</dt><dd>${esc(o.variedad)}</dd></div>
                <div><dt>Proceso</dt><dd>${esc(o.proceso)}</dd></div>
                <div><dt>Tostión</dt><dd>${esc(o.tostion)}</dd></div>
                <div><dt>Notas de cata</dt><dd>${esc(o.notasCata)}</dd></div>
                <div><dt>Aroma</dt><dd>${esc(o.perfil.aroma)}</dd></div>
                <div><dt>Acidez y cuerpo</dt><dd>Acidez ${esc(o.perfil.acidez.toLowerCase())}, cuerpo ${esc(o.perfil.cuerpo.toLowerCase())}</dd></div>
                <div><dt>Final</dt><dd>${esc(o.perfil.final)}</dd></div>
                <div><dt>Fecha de tostado</dt><dd>${esc(o.fechaTostado)}</dd></div>
              </dl>
              <p class="pequeno suave" style="margin-top:8px">Perfil sensorial de referencia (propuesta académica).</p>
              <p style="margin-top:16px"><a href="origen.html">Conoce a las familias y el recorrido del café →</a></p>
            </div>
            <div>
              <h2>Cómo prepararlo sin cafetera</h2>
              <ol class="pasos">
                <li><div><b>Calienta el agua</b>En una olla pequeña, vierte 2 tazas de agua. Cuando hierva, baja un poco la llama.</div></li>
                <li><div><b>Mide el café</b>Usa entre 3 y 4 cucharadas de café molido.</div></li>
                <li><div><b>Mezcla y deja reposar</b>Revuelve 30 segundos y espera 4 minutos.</div></li>
                <li><div><b>Cuela y sirve</b>Pasa el café por un colador de tela a la taza.</div></li>
              </ol>
              <p class="pequeno suave" style="margin-top:12px">La proporción es una sugerencia. Ajústala a tu gusto. <a href="preparar.html">Ver más recetas</a></p>
            </div>
          </div>
        </section>

        <section class="seccion" aria-labelledby="t-faq-producto">
          <h2 id="t-faq-producto">Preguntas sobre este producto</h2>
          <div class="acordeon">
            <details><summary>¿Cuánto cuesta el envío?</summary><div class="respuesta"><p>Depende de tu ciudad y dirección. ${marcar(CATALOGO.envio.texto)}. Mientras tanto, escríbenos por WhatsApp con tu ciudad y te confirmamos el total.</p></div></details>
            <details><summary>¿Qué medios de pago aceptan?</summary><div class="respuesta"><p>Nequi, Daviplata, PSE, tarjeta y contra entrega donde la transportadora lo permita.</p></div></details>
            <details><summary>¿Cuánto tiempo se conserva fresco el café?</summary><div class="respuesta"><p>Cerrado, su vida útil de referencia es de 6 meses en un lugar fresco, seco y protegido de la luz. Una vez abierto, disfrútalo dentro de las siguientes 4 a 6 semanas y guárdalo bien cerrado, en un frasco oscuro y hermético.</p></div></details>
            <details><summary>¿Molido o en grano?</summary><div class="respuesta"><p>Si no tienes molino, pídelo molido. Si tienes molino en casa, en grano: lo mueles justo antes de prepararlo.</p></div></details>
            <details><summary>¿Cómo hago mi primer pedido?</summary><div class="respuesta"><p>Agrégalo al carrito y sigue los pasos, o escribe al WhatsApp de Café Raíces con tu nombre, la presentación y si lo quieres molido o en grano. Te confirmamos disponibilidad, el total con envío y el medio de pago.</p></div></details>
          </div>
        </section>

        <section class="seccion" aria-labelledby="t-resenas">
          <h2 id="t-resenas">Reseñas y calificación</h2>
          <div id="resenas-producto"></div>
        </section>`;

      const form = $("#form-compra");
      const cantidad = $("#cantidad-ficha");
      function mensajeWhatsApp() {
        const mol = form.querySelector("[name=molienda]:checked").value === "molido" ? "molido" : "en grano";
        const n = Math.max(1, Number(cantidad.value) || 1);
        // Mensaje del prototipo del Laboratorio 4
        const pedido = n > 1 ? `${n} bolsas de café ${p.presentacion} (${p.peso}) ${mol}` : `café ${p.presentacion} (${p.peso}) ${mol}`;
        const t = `Hola, Café Raíces. Quiero pedir ${pedido}. ¿Cuánto cuesta el envío a mi ciudad?`;
        $("#texto-whatsapp").textContent = t;
        $("#pedir-whatsapp").href = enlaceWhatsApp(t);
      }
      form.addEventListener("change", (e) => {
        if (e.target.name === "pres") {
          // Cambia de presentación sin recargar: se vuelve a pintar la ficha conservando la molienda
          p = CATALOGO.buscar(e.target.value);
          history.replaceState(null, "", "producto.html?id=" + p.id);
          pintar(form.querySelector("[name=molienda]:checked").value);
          $(`#form-compra [name=pres][value=${p.id}]`).focus();
          return;
        }
        mensajeWhatsApp();
      });
      cantidad.addEventListener("input", mensajeWhatsApp);
      $$(".cantidad button", form).forEach((b) => b.addEventListener("click", () => {
        cantidad.value = Math.max(1, Math.min(99, (Number(cantidad.value) || 1) + Number(b.dataset.paso)));
        mensajeWhatsApp();
      }));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const n = Math.max(1, Math.min(99, Number(cantidad.value) || 1));
        Carrito.agregar(p.id, form.querySelector("[name=molienda]:checked").value, n);
      });
      mensajeWhatsApp();
      renderResenas($("#resenas-producto"), p.id);
    }
    pintar();
  };

  /* Quiz «Encuentra tu café»: 4 preguntas */
  PAGINAS.quiz = function () {
    const form = $("#form-quiz");
    if (!form) return;
    const pasos = $$(".pregunta-quiz", form);
    const progreso = $("#progreso-quiz");
    const resultado = $("#resultado-quiz");
    let actual = 0;

    function mostrar(i) {
      pasos.forEach((p, j) => { p.hidden = j !== i; });
      progreso.textContent = `Pregunta ${i + 1} de ${pasos.length}`;
      $("#quiz-anterior").hidden = i === 0;
      $("#quiz-siguiente").textContent = i === pasos.length - 1 ? "Ver mi recomendación" : "Siguiente";
      const primero = pasos[i].querySelector("input");
      if (primero && i > 0) pasos[i].querySelector("legend").focus();
    }
    function respuesta(nombre) { const r = form.querySelector(`[name=${nombre}]:checked`); return r ? r.value : null; }

    $("#quiz-anterior").addEventListener("click", () => { actual = Math.max(0, actual - 1); mostrar(actual); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = pasos[actual].querySelector("input").name;
      if (!respuesta(nombre)) {
        mostrarMensaje(form, "Elige una opción para continuar.", "error");
        return;
      }
      const msg = $(".mensaje-formulario", form);
      if (msg) msg.innerHTML = "";
      if (actual < pasos.length - 1) { actual++; mostrar(actual); return; }
      recomendar();
    });

    function recomendar() {
      const metodo = respuesta("metodo");
      const tazas = Number(respuesta("tazas"));
      const para = respuesta("para");
      const busca = respuesta("busca");
      const molienda = metodo === "molino" ? "grano" : "molido";
      // Puntaje simple: más tazas al día y uso en oficina → presentación más grande
      let puntos = tazas + (para === "negocio" ? 1 : 0) + (busca === "rendimiento" ? 1 : 0);
      let id = puntos <= 1 ? "media-libra" : puntos === 2 ? "libra" : "kilo";
      if (busca === "probar" || para === "regalo") id = "media-libra";
      const p = CATALOGO.buscar(id);
      const razones = [];
      razones.push(molienda === "molido"
        ? "Te recomendamos el café <strong>molido</strong>, listo para preparar en olla, colador o cafetera, sin necesidad de molino."
        : "Como tienes molino, te recomendamos el café <strong>en grano</strong>: lo mueles justo antes de prepararlo.");
      if (busca === "probar") razones.push("La media libra es la mejor forma de conocer nuestro café sin gastar mucho.");
      else if (para === "regalo") razones.push("Para regalar, la media libra es un buen detalle. También puedes ver nuestros <a href=\"kits.html\">kits y regalos</a>.");
      else razones.push(`Por la cantidad de café que se toma en tu casa, la presentación de <strong>${esc(p.presentacion)} (${esc(p.peso)})</strong> es la que mejor se ajusta.`);
      if (para === "negocio") razones.push("Si compras para una cafetería, tienda u oficina, pide una <a href=\"kits.html#volumen\">cotización por volumen</a>.");
      if (busca === "siempre") razones.push(`Como no quieres quedarte sin café, el <a href="club.html">Club Raíces</a> te lo envía cada 15 o 30 días con 10 % de descuento: ${precio(CATALOGO.precioClub(p.precio))} en vez de ${precio(p.precio)}.`);

      form.hidden = true;
      resultado.hidden = false;
      resultado.innerHTML = `
        <p class="eyebrow">Tu café recomendado</p>
        <h2>${esc(p.nombre)} · ${molienda === "molido" ? "molido" : "en grano"}</h2>
        <div class="dos-columnas">
          <img src="${p.imagen}" alt="Bolsa de Café Raíces de Colombia de ${esc(p.peso)}" width="300" height="411" loading="lazy">
          <div>
            <p class="precio">${precio(p.precio)}</p>
            <ul class="lista-check">${razones.map((r) => `<li>${r}</li>`).join("")}</ul>
            <div class="grupo-botones">
              <button class="boton boton-primario" type="button" data-agregar="${p.id}" data-molienda="${molienda}">Agregar al carrito</button>
              <a class="boton boton-secundario" href="producto.html?id=${p.id}">Ver el producto</a>
            </div>
            <p style="margin-top:16px"><button type="button" class="enlace-boton" id="quiz-repetir">Volver a hacer el cuestionario</button></p>
          </div>
        </div>`;
      resultado.setAttribute("tabindex", "-1");
      resultado.focus();
      $("#quiz-repetir").addEventListener("click", () => {
        form.reset(); actual = 0; mostrar(0);
        resultado.hidden = true; form.hidden = false;
        pasos[0].querySelector("input").focus();
      });
    }
    mostrar(0);
  };

  /* Carrito y checkout en 5 pasos */
  PAGINAS.carrito = function () {
    const raiz = $("#checkout");
    if (!raiz) return;
    const NOMBRES_PASOS = ["Carrito", "Tus datos", "Envío", "Pago", "Confirmación"];
    const datos = almacen.leer("checkout-datos", {}); // se recuerdan para no volver a escribirlos
    let paso = 0;

    function resumenHTML() {
      const t = Carrito.totales(datos);
      return `
        <aside class="tarjeta resumen" aria-label="Resumen del pedido">
          <h2 style="font-size:1.3rem">Resumen del pedido</h2>
          <dl>
            <dt>Subtotal (${Carrito.unidades()} ${Carrito.unidades() === 1 ? "producto" : "productos"})</dt><dd>${precio(t.subtotal)}</dd>
            ${t.codigo ? `<dt>Descuento ${esc(t.codigo)}</dt><dd>−${precio(t.descuento)}</dd>` : ""}
            <dt>Envío</dt><dd>${t.envio === null ? "En el paso 3" : t.envio === 0 ? (datos.entrega === "recoger" ? "No aplica (recoges en la planta)" : "Gratis") : precio(t.envio)}</dd>
            <dt class="total">Total${t.envio === null ? " (sin envío)" : ""}</dt><dd class="total">${precio(t.total)}</dd>
          </dl>
          <p class="pequeno suave" style="margin:0 0 6px">${t.envio === null ? "El envío se calcula en el paso 3 según tu destino. " : ""}Impuestos: ${marcar(CATALOGO.impuestos.texto)}.</p>
          <p class="pequeno suave" style="margin:0">Precios en pesos colombianos (COP). Verás el total final antes de confirmar.</p>
        </aside>`;
    }

    function pintar() {
      const lineas = Carrito.leer();
      const indicador = `<ol class="pasos-checkout">${NOMBRES_PASOS.map((n, i) => `<li class="${i === paso ? "activo" : i < paso ? "hecho" : ""}"${i === paso ? ' aria-current="step"' : ""}>${n}</li>`).join("")}</ol>`;

      if (!lineas.length && paso < 4) {
        raiz.innerHTML = indicador + `<div class="tarjeta centro"><h2>Tu carrito está vacío</h2><p class="suave">Elige tu presentación o deja que te recomendemos una.</p><div class="grupo-botones" style="justify-content:center"><a class="boton boton-primario" href="tienda.html">Ir a la tienda</a><a class="boton boton-secundario" href="quiz.html">Encuentra tu café</a></div></div>`;
        return;
      }
      let cuerpo = "";
      if (paso === 0) cuerpo = pasoCarrito(lineas);
      if (paso === 1) cuerpo = pasoDatos();
      if (paso === 2) cuerpo = pasoEnvio();
      if (paso === 3) cuerpo = pasoPago();
      if (paso === 4) cuerpo = pasoConfirmacion(lineas);
      raiz.innerHTML = indicador + `<div class="checkout-grid"><div>${cuerpo}</div>${resumenHTML()}</div>`;
      conectar();
      const titulo = $("h2", raiz);
      if (titulo) { titulo.setAttribute("tabindex", "-1"); }
    }

    function pasoCarrito(lineas) {
      const cup = almacen.leer("cupon", null);
      return `<section class="tarjeta"><h2>1. Tu carrito</h2>
        ${lineas.map((l) => {
          const p = CATALOGO.buscar(l.id);
          return `<div class="item-carrito">
            <img src="${p.imagen}" alt="" width="72" height="72">
            <div>
              <strong><a href="producto.html?id=${p.id}">${esc(p.nombre)}</a></strong>
              <div class="pequeno suave">${esc(p.peso)} · ${esc(CATALOGO.molienda(l.molienda).nombre)} · ${precio(p.precio)} c/u</div>
              <div class="controles">
                <div class="cantidad">
                  <button type="button" data-cambiar="-1" data-id="${l.id}" data-molienda="${l.molienda}" aria-label="Quitar una unidad de ${esc(p.presentacion)}">−</button>
                  <input type="number" min="1" max="99" value="${l.cantidad}" data-cantidad data-id="${l.id}" data-molienda="${l.molienda}" aria-label="Cantidad de ${esc(p.presentacion)} ${esc(CATALOGO.molienda(l.molienda).nombre)}">
                  <button type="button" data-cambiar="1" data-id="${l.id}" data-molienda="${l.molienda}" aria-label="Agregar una unidad de ${esc(p.presentacion)}">+</button>
                </div>
                <strong>${precio(p.precio * l.cantidad)}</strong>
                <button type="button" class="enlace-boton" data-quitar data-id="${l.id}" data-molienda="${l.molienda}">Quitar</button>
              </div>
            </div>
          </div>`;
        }).join("")}
        <form id="form-cupon" class="formulario" style="margin-top:18px" novalidate>
          <div class="campo">
            <label for="cupon">Código de descuento</label>
            <div style="display:flex;gap:8px">
              <input id="cupon" name="cupon" type="text" autocomplete="off" value="${cup ? esc(cup) : ""}" placeholder="Ej.: BIENVENIDA10" style="text-transform:uppercase">
              <button class="boton boton-secundario boton-pequeno" type="submit">Aplicar</button>
            </div>
            <span class="ayuda">Suscríbete al boletín y recibe BIENVENIDA10: 10 % en tu primera compra.</span>
          </div>
        </form>
        <div class="grupo-botones" style="margin-top:20px">
          <button class="boton boton-primario" type="button" data-ir="1">Continuar con mis datos</button>
          <a class="boton boton-secundario" href="tienda.html">Seguir comprando</a>
        </div></section>`;
    }

    function campo(id, etiqueta, tipo, extra, ayuda) {
      return `<div class="campo"><label for="${id}">${etiqueta}</label><input id="${id}" name="${id}" type="${tipo}" value="${esc(datos[id] || "")}" ${extra || ""}>${ayuda ? `<span class="ayuda">${ayuda}</span>` : ""}</div>`;
    }

    function pasoDatos() {
      return `<section class="tarjeta"><h2>2. Tus datos</h2>
        <form id="form-paso" class="formulario" novalidate>
          ${campo("nombre", "Nombre completo", "text", 'required autocomplete="name" minlength="3"')}
          <div class="fila-campos">
            ${campo("celular", "Celular (WhatsApp)", "tel", 'required autocomplete="tel" inputmode="numeric" pattern="3[0-9]{9}" data-error="Escribe un celular colombiano de 10 dígitos que empiece por 3."', "10 dígitos, sin espacios.")}
            ${campo("correo", "Correo electrónico", "email", 'required autocomplete="email"', "Aquí te llega la guía de envío.")}
          </div>
          <div class="grupo-botones"><button class="boton boton-primario" type="submit">Continuar con el envío</button><button class="boton boton-secundario" type="button" data-ir="0">Volver</button></div>
        </form></section>`;
    }

    function pasoEnvio() {
      return `<section class="tarjeta"><h2>3. Envío</h2>
        <p class="suave">Despachamos desde Popayán con una transportadora nacional. Recibes el número de guía por correo y WhatsApp.</p>
        <form id="form-paso" class="formulario" novalidate>
          <fieldset class="campo">
            <legend>¿Cómo quieres recibir tu pedido?</legend>
            <div style="display:grid;gap:10px">
              <label class="medio-pago"><input type="radio" name="entrega" value="domicilio" ${datos.entrega !== "recoger" ? "checked" : ""}><span><strong>Envío a domicilio</strong><br><span class="pequeno suave">Te lo llevamos con una transportadora.</span></span></label>
              <label class="medio-pago"><input type="radio" name="entrega" value="recoger" ${datos.entrega === "recoger" ? "checked" : ""}><span><strong>Recoger en la planta (sin costo de envío)</strong><br><span class="pequeno suave">${esc(VENDEDOR.direccion)} · ${esc(VENDEDOR.horario)}</span></span></label>
            </div>
          </fieldset>
          <div id="campos-domicilio"${datos.entrega === "recoger" ? " hidden" : ""}>
          <div class="campo"><label for="departamento">Departamento de destino</label><select id="departamento" name="departamento" required>
            <option value="">Elige una opción</option>
            ${CATALOGO.envio.destinos.map((d) => `<option value="${d.id}" ${datos.departamento === d.id ? "selected" : ""}>${esc(d.nombre)} · ${precio(d.tarifa)} · ${esc(d.tiempo)}</option>`).join("")}
          </select><span class="ayuda">Envío gratis en compras desde ${precio(CATALOGO.envio.gratisDesde)}.</span></div>
          <div class="fila-campos">
            ${campo("ciudad", "Ciudad o municipio", "text", 'required autocomplete="address-level2"')}
            ${campo("barrio", "Barrio", "text", 'required')}
          </div>
          ${campo("direccion", "Dirección", "text", 'required autocomplete="street-address"', "Ej.: Calle 10 # 5-20, apto 301.")}
          <div class="campo"><label for="indicaciones">Indicaciones para la entrega (opcional)</label><textarea id="indicaciones" name="indicaciones" maxlength="200">${esc(datos.indicaciones || "")}</textarea></div>
          <div class="info-vendedor"><p><strong>Costo de envío:</strong> ${marcar(CATALOGO.envio.texto)}</p><p><strong>Tiempo de entrega:</strong> ${marcar(CATALOGO.envio.tiempos)}</p></div>
          </div>
          <div class="grupo-botones"><button class="boton boton-primario" type="submit">Continuar con el pago</button><button class="boton boton-secundario" type="button" data-ir="1">Volver</button></div>
        </form></section>`;
    }

    function pasoPago() {
      return `<section class="tarjeta"><h2>4. Medio de pago</h2>
        <form id="form-paso" class="formulario" novalidate>
          <fieldset class="campo">
            <legend>¿Cómo quieres pagar?</legend>
            <div style="display:grid;gap:10px">
            ${CATALOGO.mediosPago.map((m) => `<label class="medio-pago"><input type="radio" name="pago" value="${m.id}" required ${datos.pago === m.id ? "checked" : ""}><span><strong>${esc(m.nombre)}</strong><br><span class="pequeno suave">${esc(m.detalle)}${m.id === "contraentrega" ? " " + marcar(CATALOGO.envio.ciudadesContraEntrega) : ""}</span></span></label>`).join("")}
            </div>
          </fieldset>
          <!-- PASARELA DE PAGOS: en esta versión el pago se coordina por WhatsApp.
               Para cobrar en línea, conectar aquí Wompi o Mercado Pago:
               - Wompi: Widget Checkout (https://docs.wompi.co) con la llave pública de la cuenta,
                 el total en centavos (total * 100), moneda "COP" y una referencia única del pedido.
               - Mercado Pago: Checkout Pro (https://www.mercadopago.com.co/developers) creando una
                 "preferencia" desde un backend o función serverless (GitHub Pages no ejecuta servidor).
               Al recibir la confirmación de pago, pasar al paso 5. -->
          <label class="casilla"><input type="checkbox" name="terminos" id="terminos" required><span>Leí y acepto los <a href="legal.html#terminos" target="_blank">términos y condiciones</a>, la política de <a href="legal.html#devoluciones" target="_blank">cambios y devoluciones</a> y el <a href="legal.html#retracto" target="_blank">derecho de retracto</a>.</span></label>
          <label class="casilla"><input type="checkbox" name="datos" id="datos" required><span>Autorizo el tratamiento de mis datos personales para gestionar este pedido, según la <a href="legal.html#datos" target="_blank">política de datos (Ley 1581 de 2012)</a>.</span></label>
          <div class="grupo-botones"><button class="boton boton-primario" type="submit">Revisar mi pedido</button><button class="boton boton-secundario" type="button" data-ir="2">Volver</button></div>
        </form></section>`;
    }

    function mensajePedido(lineas) {
      const t = Carrito.totales(datos);
      const medio = CATALOGO.mediosPago.find((m) => m.id === datos.pago);
      const renglones = lineas.map((l) => {
        const p = CATALOGO.buscar(l.id);
        return `• ${l.cantidad} × ${p.nombre} (${p.peso}) – ${CATALOGO.molienda(l.molienda).nombre} – ${precio(p.precio * l.cantidad)}`;
      });
      return [
        "Hola, Café Raíces. Quiero confirmar este pedido:",
        ...renglones,
        `Subtotal: ${precio(t.subtotal)}`,
        t.codigo ? `Descuento ${t.codigo}: −${precio(t.descuento)}` : null,
        datos.entrega === "recoger" ? "Envío: no aplica (recojo en la planta)" : `Envío: ${t.envio === null ? "por confirmar" : t.envio === 0 ? "gratis" : precio(t.envio)}`,
        `Total: ${precio(t.total)}${t.envio === null && datos.entrega !== "recoger" ? " + envío" : ""}`,
        "",
        `Nombre: ${datos.nombre}`,
        `Celular: ${datos.celular}`,
        `Correo: ${datos.correo}`,
        ...(datos.entrega === "recoger"
          ? ["Entrega: recojo el pedido en la planta"]
          : [`Ciudad: ${datos.ciudad}`, `Dirección: ${datos.direccion}, barrio ${datos.barrio}`]),
        datos.indicaciones ? `Indicaciones: ${datos.indicaciones}` : null,
        `Medio de pago: ${medio ? medio.nombre : ""}`
      ].filter((x) => x !== null).join("\n");
    }

    function pasoConfirmacion(lineas) {
      if (datos.confirmado === "wompi") {
        return `<section class="tarjeta"><h2>¡Pago aprobado!</h2>
          <p>Recibimos tu pago con Wompi <span class="pendiente">(modo de pruebas, sin dinero real)</span>. Transacción: <strong>${esc(datos.transaccion || "")}</strong>.</p>
          <p>Te escribiremos por WhatsApp y correo con el número de guía. Puedes ver tu pedido en <a href="cuenta.html">Mi cuenta</a>.</p>
          <div class="grupo-botones"><a class="boton boton-primario" href="index.html">Volver al inicio</a><a class="boton boton-secundario" href="club.html">Conocer el Club Raíces</a></div></section>`;
      }
      if (datos.confirmado) {
        return `<section class="tarjeta"><h2>¡Pedido enviado!</h2>
          <p>Abrimos WhatsApp con tu pedido. Cuando lo envíes, te confirmamos el total con envío y los datos de pago.</p>
          <p>Puedes ver tu pedido en <a href="cuenta.html">Mi cuenta</a>.</p>
          <div class="grupo-botones"><a class="boton boton-primario" href="index.html">Volver al inicio</a><a class="boton boton-secundario" href="club.html">Conocer el Club Raíces</a></div></section>`;
      }
      const medio = CATALOGO.mediosPago.find((m) => m.id === datos.pago);
      return `<section class="tarjeta"><h2>5. Revisa y confirma</h2>
        <h3>Productos</h3>
        <ul>${lineas.map((l) => { const p = CATALOGO.buscar(l.id); return `<li>${l.cantidad} × ${esc(p.nombre)} (${esc(p.peso)}) · ${esc(CATALOGO.molienda(l.molienda).nombre)} · ${precio(p.precio * l.cantidad)}</li>`; }).join("")}</ul>
        <h3>Entrega</h3>
        <p>${esc(datos.nombre)} · ${esc(datos.celular)} · ${esc(datos.correo)}<br>${datos.entrega === "recoger" ? `Recoges en la planta: ${esc(VENDEDOR.direccion)} · ${esc(VENDEDOR.horario)}` : `${esc(datos.direccion)}, barrio ${esc(datos.barrio)}, ${esc(datos.ciudad)}${datos.indicaciones ? "<br>" + esc(datos.indicaciones) : ""}`}</p>
        <h3>Pago</h3>
        <p>${esc(medio ? medio.nombre : "")}</p>
        <div class="info-vendedor" style="margin-bottom:16px"><p><strong>Vendedor</strong> (Ley 1480 de 2011, art. 50)</p>${htmlVendedor()}</div>
        <p class="pequeno suave">${NUMERO_WHATSAPP_LISTO ? "Al confirmar se abre WhatsApp con tu pedido ya escrito." : "Al confirmar se abre nuestro chat de WhatsApp y tu pedido queda copiado: solo pégalo en el chat y envíalo."} Si tu café llega dañado o diferente, repórtalo dentro de las 48 horas siguientes a la entrega; el retracto se aplica según el artículo 47 de la Ley 1480 de 2011.</p>
        ${puedePagarEnLinea() ? `<div class="info-vendedor" style="margin-bottom:16px" id="bloque-wompi">
          <p><strong>Pago en línea con Wompi</strong> · <span class="pendiente">MODO DE PRUEBAS: no se cobra dinero real</span></p>
          <p class="pequeno">Para probar: tarjeta <strong>4242 4242 4242 4242</strong> (aprobada) o <strong>4111 1111 1111 1111</strong> (rechazada), con cualquier fecha futura y cualquier CVC; Nequi <strong>3991111111</strong> (aprobado).</p>
          <button class="boton boton-primario" type="button" id="pagar-wompi">Pagar ${precio(Carrito.totales(datos).total)} con Wompi</button>
          <p class="pequeno suave" id="estado-wompi" role="status" style="margin:8px 0 0"></p>
        </div>` : ""}
        <div class="grupo-botones">
          <a class="boton ${puedePagarEnLinea() ? "boton-secundario" : "boton-whatsapp"}" id="confirmar-pedido" href="${enlaceWhatsApp(mensajePedido(lineas))}" target="_blank" rel="noopener">${puedePagarEnLinea() ? "Prefiero confirmar por WhatsApp" : "Confirmar pedido por WhatsApp"}</a>
          <button class="boton boton-secundario" type="button" data-ir="3">Volver</button>
        </div></section>`;
    }

    // Wompi: solo para medios en línea y cuando el total ya incluye el envío.
    function puedePagarEnLinea() {
      const t = Carrito.totales(datos);
      return WOMPI.activo && typeof window.WidgetCheckout === "function" && datos.pago && datos.pago !== "contraentrega" && t.envio !== null && t.total > 0;
    }

    async function firmaIntegridad(referencia, centavos) {
      const texto = `${referencia}${centavos}COP${WOMPI.secretoIntegridadPruebas}`;
      const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
      return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }

    function guardarPedido(extra) {
      const t = Carrito.totales(datos);
      const pedidos = almacen.leer("pedidos", []);
      pedidos.push(Object.assign({
        numero: "CR-" + Date.now().toString().slice(-6),
        fecha: new Date().toISOString(),
        lineas: Carrito.leer(),
        total: t.total,
        envioPendiente: t.envio === null,
        ciudad: datos.ciudad,
        pago: datos.pago
      }, extra || {}));
      almacen.guardar("pedidos", pedidos);
      if (t.codigo) almacen.borrar("cupon");
      Carrito.vaciar();
    }

    async function pagarConWompi() {
      const boton = $("#pagar-wompi"), estado = $("#estado-wompi");
      const t = Carrito.totales(datos);
      const centavos = Math.round(t.total * 100);
      const referencia = "CR-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      boton.disabled = true;
      estado.textContent = "Abriendo el pago seguro de Wompi…";
      try {
        const checkout = new window.WidgetCheckout({
          currency: "COP",
          amountInCents: centavos,
          reference: referencia,
          publicKey: WOMPI.llavePublica,
          signature: { integrity: await firmaIntegridad(referencia, centavos) },
          customerData: { email: datos.correo, fullName: datos.nombre, phoneNumber: datos.celular, phoneNumberPrefix: "+57" }
        });
        estado.textContent = "";
        checkout.open((resultado) => {
          const tx = resultado && resultado.transaction;
          if (tx && tx.status === "APPROVED") {
            guardarPedido({ pagado: true, pasarela: "Wompi (pruebas)", transaccion: tx.id, referencia });
            datos.confirmado = "wompi";
            datos.transaccion = tx.id;
            pintar();
          } else {
            boton.disabled = false;
            estado.textContent = tx ? `El pago quedó en estado ${tx.status}. Puedes intentarlo de nuevo o confirmar por WhatsApp.` : "Cerraste el pago. Puedes intentarlo de nuevo.";
          }
        });
      } catch (e) {
        boton.disabled = false;
        estado.textContent = "No pudimos abrir Wompi. Intenta de nuevo o confirma tu pedido por WhatsApp.";
      }
    }

    function irA(n) {
      paso = n;
      pintar();
      const t = $("h2", raiz);
      if (t) t.focus();
      window.scrollTo({ top: 0 });
    }

    function conectar() {
      // Botones de navegación entre pasos
      $$("[data-ir]", raiz).forEach((b) => b.addEventListener("click", () => irA(Number(b.dataset.ir))));
      // Paso 1: cantidades, quitar y cupón
      $$("[data-cambiar]", raiz).forEach((b) => b.addEventListener("click", () => {
        const l = Carrito.leer().find((x) => x.id === b.dataset.id && x.molienda === b.dataset.molienda);
        if (l) { Carrito.cambiar(l.id, l.molienda, l.cantidad + Number(b.dataset.cambiar)); pintar(); }
      }));
      $$("[data-cantidad]", raiz).forEach((i) => i.addEventListener("change", () => { Carrito.cambiar(i.dataset.id, i.dataset.molienda, Number(i.value)); pintar(); }));
      $$("[data-quitar]", raiz).forEach((b) => b.addEventListener("click", () => { Carrito.quitar(b.dataset.id, b.dataset.molienda); avisar("Quitamos el producto del carrito."); pintar(); }));
      const fc = $("#form-cupon", raiz);
      if (fc) fc.addEventListener("submit", (e) => {
        e.preventDefault();
        const codigo = $("#cupon").value.trim().toUpperCase();
        if (!codigo) { almacen.borrar("cupon"); pintar(); return; }
        if (CATALOGO.promociones.cupones[codigo]) {
          almacen.guardar("cupon", codigo);
          pintar();
          mostrarMensaje($("#form-cupon"), `Aplicamos ${esc(codigo)}: ${esc(CATALOGO.promociones.cupones[codigo].descripcion)}.`);
        } else {
          mostrarMensaje(fc, "Ese código no es válido. Revisa que esté bien escrito.", "error");
        }
      });
      // Pasos 2, 3 y 4: formularios con validación
      const fp = $("#form-paso", raiz);
      if (fp) {
        fp.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) limpiarError(e.target); });
        const camposDom = $("#campos-domicilio", fp);
        if (camposDom) {
          const ajustar = () => {
            const recoger = fp.elements.entrega && fp.elements.entrega.value === "recoger";
            camposDom.hidden = recoger;
            $$("input, textarea, select", camposDom).forEach((c) => { c.disabled = recoger; });
          };
          fp.addEventListener("change", (e) => { if (e.target.name === "entrega") ajustar(); });
          ajustar();
        }
        fp.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validarFormulario(fp)) return;
          new FormData(fp).forEach((v, k) => { if (k !== "terminos" && k !== "datos") datos[k] = String(v).trim(); });
          datos.confirmado = false;
          almacen.guardar("checkout-datos", { nombre: datos.nombre, celular: datos.celular, correo: datos.correo, departamento: datos.departamento, ciudad: datos.ciudad, barrio: datos.barrio, direccion: datos.direccion });
          irA(paso + 1);
        });
      }
      // Paso 5: al confirmar se guarda el pedido (para Mi cuenta) y se vacía el carrito
      const pw = $("#pagar-wompi", raiz);
      if (pw) pw.addEventListener("click", pagarConWompi);
      const conf = $("#confirmar-pedido", raiz);
      if (conf) conf.addEventListener("click", () => {
        guardarPedido();
        datos.confirmado = true;
        setTimeout(pintar, 300); // deja que se abra WhatsApp primero
      });
    }
    pintar();
  };

  /* Club Raíces: formulario de suscripción (compartido con Mi cuenta) */
  function htmlFormSuscripcion(prefijo) {
    return `<form class="formulario" id="${prefijo}-form-club" novalidate>
      <fieldset class="campo"><legend>Presentación</legend><div class="opciones">
        ${CATALOGO.productos.map((p, i) => `<label class="opcion"><input type="radio" name="producto" value="${p.id}" ${i === 1 ? "checked" : ""} required><span>${esc(p.presentacion)} · ${precio(CATALOGO.precioClub(p.precio))}</span></label>`).join("")}
      </div></fieldset>
      <fieldset class="campo"><legend>Molienda</legend><div class="opciones">
        ${CATALOGO.moliendas.map((m, i) => `<label class="opcion"><input type="radio" name="molienda" value="${m.id}" ${i === 0 ? "checked" : ""} required><span>${esc(m.nombre)}</span></label>`).join("")}
      </div></fieldset>
      <fieldset class="campo"><legend>¿Cada cuánto?</legend><div class="opciones">
        ${CATALOGO.promociones.frecuenciasClub.map((f, i) => `<label class="opcion"><input type="radio" name="frecuencia" value="${f}" ${i === 1 ? "checked" : ""} required><span>Cada ${f} días</span></label>`).join("")}
      </div></fieldset>
      <label class="casilla"><input type="checkbox" name="terminos" id="${prefijo}-terminos" required><span>Acepto las <a href="legal.html#terminos" target="_blank">condiciones del Club Raíces</a> y autorizo el tratamiento de mis datos según la <a href="legal.html#datos" target="_blank">Ley 1581 de 2012</a>.</span></label>
      <div><button class="boton boton-primario" type="submit">Unirme al Club Raíces</button></div>
    </form>`;
  }
  function conectarFormSuscripcion(form, alTerminar) {
    form.addEventListener("change", (e) => { if (e.target.getAttribute("aria-invalid")) limpiarError(e.target); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validarFormulario(form)) return;
      const d = new FormData(form);
      const hoy = new Date();
      const sus = {
        producto: d.get("producto"), molienda: d.get("molienda"), frecuencia: Number(d.get("frecuencia")),
        estado: "activa", inicio: hoy.toISOString(),
        proxima: new Date(hoy.getTime() + Number(d.get("frecuencia")) * 864e5).toISOString()
      };
      almacen.guardar("suscripcion", sus);
      alTerminar(sus);
    });
  }
  function mensajeClubWhatsApp(sus) {
    const p = CATALOGO.buscar(sus.producto);
    return `Hola, Café Raíces. Quiero unirme al Club Raíces: ${p.presentacion} (${p.peso}) ${CATALOGO.molienda(sus.molienda).nombre.toLowerCase()}, cada ${sus.frecuencia} días.`;
  }

  PAGINAS.club = function () {
    const tabla = $("#precios-club");
    if (tabla) tabla.innerHTML = CATALOGO.productos.map((p) =>
      `<tr><th scope="row">${esc(p.presentacion)} (${esc(p.peso)})</th><td>${precio(p.precio)}</td><td><strong>${precio(CATALOGO.precioClub(p.precio))}</strong></td></tr>`).join("");
    const caja = $("#suscribirse");
    if (!caja) return;
    caja.innerHTML = htmlFormSuscripcion("club");
    conectarFormSuscripcion($("#club-form-club"), (sus) => {
      caja.innerHTML = `<div class="mensaje-formulario mensaje-ok" role="status" tabindex="-1">
        <p><strong>¡Bienvenido al Club Raíces!</strong> Registramos tu plan en esta demostración. Para activarlo y coordinar el primer pago, confírmalo por WhatsApp.</p>
        <div class="grupo-botones"><a class="boton boton-whatsapp" href="${enlaceWhatsApp(mensajeClubWhatsApp(sus))}" target="_blank" rel="noopener">Confirmar por WhatsApp</a><a class="boton boton-secundario" href="cuenta.html#club">Ver en Mi cuenta</a></div></div>`;
      $(".mensaje-formulario", caja).focus();
    });
  };

  /* Mi cuenta (simulada): pedidos, Club Raíces y datos */
  PAGINAS.cuenta = function () {
    // Pedidos
    const cajaPedidos = $("#mis-pedidos");
    function pintarPedidos() {
      const pedidos = almacen.leer("pedidos", []).slice().reverse();
      cajaPedidos.innerHTML = pedidos.length ? pedidos.map((p, i) => `
        <article class="tarjeta" style="margin-bottom:12px">
          <h3>Pedido ${esc(p.numero)}</h3>
          <p class="pequeno suave">${fechaCorta(p.fecha)} · ${esc(p.ciudad || "")} · Estado: enviado por WhatsApp, pendiente de confirmación</p>
          <ul>${p.lineas.map((l) => { const x = CATALOGO.buscar(l.id); return x ? `<li>${l.cantidad} × ${esc(x.presentacion)} · ${esc(CATALOGO.molienda(l.molienda).nombre)}</li>` : ""; }).join("")}</ul>
          <p><strong>Total: ${precio(p.total)}${p.envioPendiente ? " + envío" : ""}</strong></p>
          <button class="boton boton-secundario boton-pequeno" type="button" data-repetir="${i}">Repetir este pedido</button>
        </article>`).join("")
        : `<div class="sin-resenas"><p><strong>Aún no tienes pedidos</strong></p><a class="boton boton-primario boton-pequeno" href="tienda.html">Ir a la tienda</a></div>`;
      $$("[data-repetir]", cajaPedidos).forEach((b) => b.addEventListener("click", () => {
        const p = pedidos[Number(b.dataset.repetir)];
        p.lineas.forEach((l) => { if (CATALOGO.buscar(l.id)) Carrito.agregar(l.id, l.molienda, l.cantidad); });
        avisar("Agregamos de nuevo los productos de tu pedido.", { href: "carrito.html", texto: "Ver carrito" });
      }));
    }
    if (cajaPedidos) pintarPedidos();

    // Club Raíces
    const cajaClub = $("#mi-club");
    function pintarClub() {
      const sus = almacen.leer("suscripcion", null);
      if (!sus || sus.estado === "cancelada") {
        cajaClub.innerHTML = `${sus ? '<p class="mensaje-formulario mensaje-ok" role="status">Tu suscripción quedó cancelada. Puedes volver cuando quieras.</p>' : ""}
          <p>Aún no tienes una suscripción. Recibe tu café cada 15 o 30 días con 10 % de descuento.</p>${htmlFormSuscripcion("cuenta")}`;
        conectarFormSuscripcion($("#cuenta-form-club"), () => { pintarClub(); avisar("Tu suscripción quedó registrada."); });
        return;
      }
      const p = CATALOGO.buscar(sus.producto);
      cajaClub.innerHTML = `
        <div class="tarjeta">
          <h3>${esc(p.nombre)} · ${esc(CATALOGO.molienda(sus.molienda).nombre)}</h3>
          <p>Cada <strong>${sus.frecuencia} días</strong> · ${precio(CATALOGO.precioClub(p.precio))} por envío (10 % menos)</p>
          <p>Estado: <strong>${sus.estado === "pausada" ? "En pausa" : "Activa"}</strong>${sus.estado === "activa" ? ` · Próximo envío: ${fechaCorta(sus.proxima)}` : ""}</p>
          <fieldset class="campo" style="margin-bottom:16px"><legend>Cambiar frecuencia</legend><div class="opciones">
            ${CATALOGO.promociones.frecuenciasClub.map((f) => `<label class="opcion"><input type="radio" name="frecuencia-club" value="${f}" ${sus.frecuencia === f ? "checked" : ""}><span>Cada ${f} días</span></label>`).join("")}
          </div></fieldset>
          <div class="grupo-botones">
            <button class="boton boton-secundario boton-pequeno" type="button" id="club-pausa">${sus.estado === "pausada" ? "Reanudar suscripción" : "Pausar suscripción"}</button>
            <button class="boton boton-secundario boton-pequeno" type="button" id="club-cancelar">Cancelar suscripción</button>
          </div>
          <div id="club-confirmar" hidden style="margin-top:16px" class="info-vendedor">
            <p><strong>¿Seguro que quieres cancelar tu suscripción?</strong> Puedes pausarla si solo necesitas un descanso.</p>
            <div class="grupo-botones" style="margin-top:8px">
              <button class="boton boton-acento boton-pequeno" type="button" id="club-cancelar-si">Sí, cancelar</button>
              <button class="boton boton-secundario boton-pequeno" type="button" id="club-cancelar-no">No, mantenerla</button>
            </div>
          </div>
        </div>`;
      $$("[name=frecuencia-club]", cajaClub).forEach((r) => r.addEventListener("change", () => {
        sus.frecuencia = Number(r.value);
        sus.proxima = new Date(Date.now() + sus.frecuencia * 864e5).toISOString();
        almacen.guardar("suscripcion", sus); pintarClub(); avisar(`Ahora recibirás tu café cada ${sus.frecuencia} días.`);
      }));
      $("#club-pausa").addEventListener("click", () => {
        sus.estado = sus.estado === "pausada" ? "activa" : "pausada";
        if (sus.estado === "activa") sus.proxima = new Date(Date.now() + sus.frecuencia * 864e5).toISOString();
        almacen.guardar("suscripcion", sus); pintarClub();
        avisar(sus.estado === "pausada" ? "Tu suscripción quedó en pausa." : "Reanudamos tu suscripción.");
      });
      $("#club-cancelar").addEventListener("click", () => { $("#club-confirmar").hidden = false; $("#club-cancelar-si").focus(); });
      $("#club-cancelar-no").addEventListener("click", () => { $("#club-confirmar").hidden = true; $("#club-cancelar").focus(); });
      $("#club-cancelar-si").addEventListener("click", () => { sus.estado = "cancelada"; almacen.guardar("suscripcion", sus); pintarClub(); });
    }
    if (cajaClub) pintarClub();

    // Mis datos y recordatorio de recompra
    const fd = $("#form-mis-datos");
    if (fd) {
      const guardados = almacen.leer("mis-datos", {});
      ["nombre", "correo", "celular"].forEach((k) => { if (guardados[k]) fd.elements[k].value = guardados[k]; });
      fd.elements.recordatorio.checked = !!guardados.recordatorio;
      fd.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) limpiarError(e.target); });
      fd.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validarFormulario(fd)) return;
        almacen.guardar("mis-datos", { nombre: fd.elements.nombre.value.trim(), correo: fd.elements.correo.value.trim(), celular: fd.elements.celular.value.trim(), recordatorio: fd.elements.recordatorio.checked });
        mostrarMensaje(fd, "Guardamos tus datos en este navegador.");
      });
    }
  };

  /* Nuestro origen: origen.html?lote=XXXX (a esta página lleva el QR del empaque) */
  PAGINAS.origen = function () {
    const caja = $("#resultado-lote");
    const lote = parametro("lote");
    if (!caja || !lote) return;
    const o = CATALOGO.origen;
    const codigo = lote.trim().toUpperCase();
    const l = (CATALOGO.lotes || {})[codigo];
    caja.hidden = false;
    caja.innerHTML = l ? `<h3>Lote ${esc(codigo)}</h3>
      <p>Conoce la historia de tu café. Cada lote representa una combinación de origen, variedad y proceso que influye en el aroma y sabor de tu taza.</p>
      <dl class="datos-origen">
        <div><dt>Región de origen</dt><dd>${esc(o.region)}</dd></div>
        <div><dt>Variedad</dt><dd>${esc(l.variedad)}</dd></div>
        <div><dt>Proceso de beneficio</dt><dd>${esc(l.proceso)}</dd></div>
        <div><dt>Altitud</dt><dd>${esc(o.altitud)}</dd></div>
        <div><dt>Perfil sensorial</dt><dd>${esc(l.perfil)}</dd></div>
        <div><dt>Fecha de tostión</dt><dd>${esc(o.fechaTostado)}</dd></div>
      </dl>
      <p style="margin-top:12px"><a href="preparar.html">Descubre la mejor forma de prepararlo →</a></p>
      <p class="pequeno suave">Lote de ejemplo para demostrar la trazabilidad (proyecto académico).</p>`
      : `<h3>No encontramos el lote ${esc(codigo)}</h3>
      <p>Revisa el código impreso en la etiqueta e inténtalo de nuevo. Lotes de ejemplo: ${Object.keys(CATALOGO.lotes || {}).map((k) => `<a href="origen.html?lote=${k}">${k}</a>`).join(", ")}.</p>`;
    $("#lote").value = lote;
  };

  /* ---------- 12. Arranque ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    insertarEncabezado();
    insertarPie();
    insertarFlotantes();
    mostrarBannerCookies(false);
    activarFormularios();
    insertarVideos();
    $$("[data-whatsapp]").forEach((a) => {           // enlaces de WhatsApp escritos en el HTML
      a.href = enlaceWhatsApp(a.dataset.whatsapp);
      a.target = "_blank"; a.rel = "noopener";
    });
    const pagina = document.body.dataset.pagina;
    if (PAGINAS[pagina]) PAGINAS[pagina]();
  });
})();
