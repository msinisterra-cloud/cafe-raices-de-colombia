# NOTAS para continuar — Café Raíces de Colombia

Primera versión creada el 4 de noviembre de 2026. Este archivo sirve para retomar el trabajo en otra sesión.

Para encontrar todos los pendientes, busca `POR CONFIRMAR` en la carpeta. En pantalla aparecen resaltados en amarillo (clase `.pendiente`).

---

## 1. Tabla de verificación (enunciado → sitio)

| # | Requisito del enunciado | Página(s) donde se cumple | Estado |
|---|---|---|---|
| 1.1 | Presentación de la empresa: quiénes somos, a qué se dedica, qué ofrece | `nosotros.html` | ✅ |
| 1.2 | Historia | `nosotros.html#t-historia` | ⚠️ falta la historia completa (año, fundadores, hitos) |
| 1.3 | Misión, visión y políticas de calidad | `nosotros.html` | ✅ |
| 1.4 | Productos, características y precios | `tienda.html`, `producto.html?id=…` | ✅ (⚠️ notas de cata, variedad y finca) |
| 1.5 | Descripción de la ubicación y mapa de Google Maps visible | `ubicacion.html` | ⚠️ falta la dirección exacta; el mapa muestra Popayán |
| 1.6 | Video publicitario | `index.html`, `origen.html`, `preparar.html` | ⚠️ falta el ID de YouTube (se ve un recuadro) |
| 1.7 | Redes sociales | Pie de página (todas las páginas), `ayuda.html#contacto` | ⚠️ faltan las URL |
| 1.8 | Demás información importante | `logistica.html`, `legal.html`, `novedades.html`, portafolio PDF | ✅ |
| 2.1a | Visualización del servicio: descripción, promociones, paquetes, membresías y video | `tienda.html`, `producto.html`, `club.html`, `kits.html`, `preparar.html` | ⚠️ kits sin composición ni precio; faltan los videos |
| 2.1b | Atención al cliente: canales, chat, respuestas automáticas y preguntas frecuentes | Chat y WhatsApp flotantes (todas las páginas), `ayuda.html` | ⚠️ falta el número de WhatsApp, el correo y el horario |
| 2.1c | Carrito de compras y medios de pago | `carrito.html` (5 pasos), `ayuda.html#pagos` | ⚠️ faltan la tarifa de envío, el IVA y la pasarela |
| 2.1d | Logística: almacenamiento, alistamiento, despacho, entrega, devolución y logística verde | `logistica.html` | ✅ (⚠️ transportadora y tiempos) |
| 2.1e | Estrategias de fidelización | `club.html`, `cuenta.html`, `novedades.html`, BIENVENIDA10 en el carrito | ✅ |
| 2.1f | Reseñas, comentarios y calificación | `producto.html` (formulario), `index.html` (resumen) | ✅ demostración en localStorage |
| 2.2 | Email marketing (infografía o póster) | `novedades.html` | ⚠️ falta la infografía del equipo |
| 2.3 | Portafolio de servicios | `docs/Portafolio_Cafe_Raices_de_Colombia.pdf` (enlazado en el pie, `nosotros.html` y `kits.html`) | ✅ |
| 2.4 | Video de 40 a 50 s en YouTube | Constante `YOUTUBE_VIDEO_ID` en `js/main.js` | ⚠️ falta el enlace (ver la contradicción a) |
| — | URL del sitio implementado (entrega 3) | https://msinisterra-cloud.github.io/cafe-raices-de-colombia/ | ✅ publicado el 4 de noviembre de 2026 |

---

## 2. Lista de [POR CONFIRMAR]

**Quién responde por cada dato:** los roles del equipo son: Angie Pamela Marroquín Angulo, coordinación general y modelo de negocio; Victor Daniel Zambrano Cuasapud, arquitectura web y pasarelas de pago; Brillyth Shirley Castro Obregón, estrategia de contenido y comunidad; Marvin Esneyder Sinisterra Montenegro, automatización y fidelización de clientes. «Grupo» quiere decir que lo coordina Angie Pamela.

| # | Dato pendiente | Archivo(s) | Rol responsable (por asignar a un integrante) |
|---|---|---|---|
| 1 | Número de WhatsApp | `js/main.js` (`WHATSAPP_NUMERO`), `ayuda.html` | Marvin (automatización y fidelización) |
| 2 | Razón social, NIT, dirección, teléfono y correo (art. 50, Ley 1480) | `js/main.js` (`VENDEDOR`), `legal.html` | Victor Daniel (arquitectura web y pagos), con el grupo |
| 3 | Horario de atención | `js/main.js`, `nosotros.html`, `ubicacion.html`, `ayuda.html` | Marvin (automatización y fidelización) |
| 4 | Dirección exacta de la planta para el mapa | `ubicacion.html` (iframe) | Victor Daniel (arquitectura web y pagos) |
| 5 | ¿La planta recibe visitas o permite recoger pedidos? | `ubicacion.html` | Angie Pamela (grupo) |
| 6 | URL de Facebook, Instagram, YouTube y TikTok | `js/main.js` (`REDES`), `ayuda.html` | Brillyth (contenido) |
| 7 | ID del video publicitario de YouTube (40–50 s) | `js/main.js` (`YOUTUBE_VIDEO_ID`) | Brillyth (contenido) |
| 8 | Video corto de receta y otros videos | `js/main.js` (`YOUTUBE_VIDEO_RECETA_ID`), `preparar.html` | Brillyth (contenido) |
| 9 | Historia completa de la empresa | `nosotros.html` | Angie Pamela (grupo) |
| 10 | Fotos del equipo (los roles ya están en `nosotros.html`) | `nosotros.html` | Angie Pamela (grupo) |
| 11 | Finca, familia, variedad, proceso, notas de cata, fecha de tostado y lote | `js/productos.js` (`CATALOGO.origen`) | Brillyth (contenido), con el tostador |
| 12 | Tabla de lotes para la trazabilidad por QR | `js/main.js` (`PAGINAS.origen`), `origen.html` | Victor Daniel (arquitectura web y pagos) |
| 13 | Nombres e historias de las familias, con su autorización | `origen.html` | Brillyth (contenido) |
| 14 | Vida útil del café sin abrir | `js/main.js` (FAQ de la ficha), `ayuda.html` | Angie Pamela (grupo), con el tostador |
| 15 | Proporciones de greca, goteo y prensa francesa | `preparar.html` | Brillyth (contenido) |
| 16 | Kits: nombre, composición y precio | `js/productos.js` (`CATALOGO.kits`), `kits.html` | Angie Pamela (grupo) |
| 17 | Tarifa de envío, tiempos de entrega y transportadora | `js/productos.js` (`CATALOGO.envio`), `logistica.html`, `legal.html`, `ayuda.html`, `club.html` | Victor Daniel (arquitectura web y pagos) |
| 18 | Ciudades con contra entrega | `js/productos.js`, `ayuda.html`, `legal.html` | Victor Daniel (arquitectura web y pagos) |
| 19 | Régimen de IVA del café tostado | `js/productos.js` (`CATALOGO.impuestos`), `tienda.html`, `ayuda.html`, `legal.html` | Angie Pamela (grupo), con un contador |
| 20 | Pasarela de pagos y logos oficiales de los medios de pago | `index.html`, `ayuda.html`, `js/main.js` (paso 4) | Victor Daniel (arquitectura web y pagos) |
| 21 | Aplicación de suscripciones y condiciones de cobro recurrente | `club.html`, `legal.html` | Marvin (automatización y fidelización) |
| 22 | ¿Se acumulan BIENVENIDA10 y el 10 % del Club? Vigencia del cupón | `club.html`, `legal.html` | Marvin (automatización y fidelización) |
| 23 | Plataforma de cuentas (inicio de sesión real) | `cuenta.html` | Victor Daniel (arquitectura web y pagos) |
| 24 | Infografía o póster de email marketing | `novedades.html` | Marvin (automatización y fidelización) |
| 25 | Plazo para reportar productos dañados | `legal.html#devoluciones` | Angie Pamela (grupo) |
| 26 | Condiciones del retracto para alimentos (revisión legal) | `legal.html#retracto` | Angie Pamela (grupo) |
| 27 | Fecha de última actualización de las políticas | `legal.html` | Angie Pamela (grupo) |
| 28 | Fotos reales: familia, finca, bolsa abierta, preparación, kits e inicios | `index.html`, `origen.html`, `preparar.html`, `kits.html`, `nosotros.html`, ficha de producto (`js/main.js`) | Brillyth (contenido) |
| 29 | Logotipo definitivo | `img/logo.svg`, `img/favicon.svg` | Angie Pamela (grupo), diseño |
| 30 | URL de GitHub Pages para `og:url` y `og:image` absolutas | `<head>` de cada página | Victor Daniel (arquitectura web y pagos) |

---

## 3. Contradicciones encontradas (sin resolver; las decide el equipo)

- **a. Duración del video. RESUELTA (4 nov.):** la Entrega 2 v2 ya describe un video de 45 s publicado en YouTube, con el guion reajustado.
- **b. Plataforma. RESUELTA (4 nov.):** la Entrega 2 v2 aclara en el capítulo 8 que Shopify es el presupuesto del lanzamiento comercial y que la versión del curso usa una plataforma gratuita. El capítulo 9 (entrega final) debe justificar GitHub Pages.
- **c. Precios de la hoja de cálculo.** La propia Entrega 2 advierte que la hoja de cálculo usa 500 g a $23.214 y 250 g a $10.400. El sitio usa los precios de la tabla 7.3 y del portafolio: $18.000, $33.000 y $60.000.
- **d. Una versión anterior del prompt** (dentro de `cafe-raices-web.zip`) pedía Canva, Figma, Drive, imágenes WebP y aprobar el logotipo antes de usarlo. Se siguió la versión del chat: empaque en PNG y logotipo de texto provisional.

---

## 4. Decisiones tomadas

- **Respuesta en 15 minutos.** Se agregó «en horario de atención», como dicen la Entrega 2 y el portafolio, para no prometer atención las 24 horas.
- **Video.** El mismo video publicitario aparece en el inicio (como pide el prompt), en «Nuestro origen» (como dice la Entrega 2) y en «Aprende a preparar». El ID está en una sola constante.
- **Envío e IVA.** No hay tarifa ni régimen de IVA. El checkout muestra «Envío: [POR CONFIRMAR]» y «Total (sin envío)». Cuando exista la tarifa, basta poner el número en `CATALOGO.envio.costo` y se sumará sola.
- **Kits.** Quedaron como tarjetas [POR CONFIRMAR] con botón de WhatsApp, porque la Entrega 2 no define su composición.
- **BIENVENIDA10.** Funciona en el carrito y aplica 10 % sobre el subtotal. El precio del Club se calcula solo: $16.200, $29.700 y $54.000.
- **Reseñas.** No se usa la etiqueta «Cliente verificado» del wireframe, porque las reseñas de demostración no se verifican. Arrancan vacías con el mensaje «Sé el primero en opinar».
- **Medios de pago.** Se muestran como etiquetas de texto, no con logos de marcas, hasta tener los logos oficiales de la pasarela.
- **Menú.** Tiene 7 enlaces: las 6 secciones del mapa 7.9 más Nosotros. «Mi cuenta» y el carrito van como íconos. Se muestra horizontal desde 1140 px y como menú desplegable en pantallas más pequeñas. Se omitió la lupa de búsqueda del wireframe porque solo hay 3 productos.
- **Quiz.** Tiene 4 preguntas, como el mapa 7.9: método, tazas al día, para quién y qué busca. No pregunta por sabor porque no hay notas de cata.
- **Recetas.** Las de olla y de una taza vienen del prototipo y del correo de bienvenida. Las de greca, goteo y prensa son guías generales, marcadas para que el equipo las valide.
- **Logotipo.** Es un SVG de texto. Al usarse como `<img>`, el navegador no carga Lora dentro del SVG y muestra Georgia. Se arregla al reemplazarlo por el logotipo real.
- **Cookies.** El sitio no usa cookies no esenciales. El banner guarda la elección y `cargarNoEsenciales()` en `js/main.js` es el lugar para agregar analítica en el futuro.
- **Retracto.** El texto sigue el art. 47 de la Ley 1480 de 2011 (5 días hábiles, devolución del dinero en máximo 30 días). Queda marcado para revisión legal en el caso de alimentos.

---

## 5. Pendiente o simplificado

- **Pagos reales:** conectar Wompi o Mercado Pago. Está comentado en `js/main.js`, en el paso 4 del checkout. Mercado Pago necesita un backend o una función serverless.
- **Formularios:** conectar Formspree, o el formulario de Brevo o Mailchimp para el boletín. Está comentado en `activarFormularios()`.
- **Reseñas reales:** hoy viven en el `localStorage` de cada navegador. Para producción hace falta una app de reseñas o un backend.
- **Cuenta y suscripción reales:** hoy son simuladas en `localStorage`.
- **Mapa de Google Maps:** comprobado el 4 de noviembre de 2026 en el sitio publicado: el mapa de Popayán se ve. Falta cambiarlo por la dirección exacta de la planta.
- **Imágenes:** solo existe `img/empaque.png` (514 × 415 px). El 4 de noviembre se recortó una bolsa por presentación (`img/bolsa-kilo.png`, `bolsa-libra.png` y `bolsa-media-libra.png`, 300 × 411 px, a la misma escala) para que cada ficha muestre su propio tamaño. Cuando haya fotos reales, conviene comprimirlas, por ejemplo en WebP, e indicar `width` y `height`.
- **Recordatorio de recompra a 25 días:** en el sitio solo hay una casilla de preferencia. El envío real lo haría la herramienta de correo.
- **Revisión de accesibilidad con lector de pantalla:** solo se revisaron el teclado, las etiquetas y el contraste de forma manual.

---

## 6. Pruebas hechas (4 de noviembre de 2026, servidor local)

- **Las 16 páginas** cargan sin errores en la consola, con encabezado, pie, chat y WhatsApp, y sin scroll horizontal a 360 px.
- **Ficha de producto:**
  - Cambia de presentación sin recargar y conserva la molienda.
  - El mensaje de WhatsApp se arma con la presentación, la molienda y la cantidad.
  - «Agregar al carrito» actualiza el contador.
- **Reseñas:** valida los campos, guarda la reseña, calcula el promedio y arranca en «Sé el primero en opinar».
- **Checkout:**
  - Cambia cantidades y rechaza un cupón inválido.
  - Aplica BIENVENIDA10.
  - Valida los datos y el celular.
  - Las casillas de términos y de datos empiezan sin marcar y son obligatorias.
  - El resumen muestra los datos del vendedor.
  - El mensaje de WhatsApp lleva productos, molienda, cantidades, total, nombre, ciudad y medio de pago.
  - Al confirmar, guarda el pedido en Mi cuenta y vacía el carrito.
- **Quiz:** recomienda la presentación y la molienda, y su botón agrega al carrito.
- **Chat:** responde con botones y, cuando no sabe, pasa a WhatsApp. No tapa el botón de WhatsApp.
- **Mi cuenta:** muestra los pedidos y permite repetirlos. El Club Raíces se puede crear, pausar, cambiar de frecuencia y cancelar con confirmación en la página.
- **Formulario de contacto:** muestra los mensajes de error y la confirmación en pantalla.

## Actualización del 24 de noviembre de 2026
- **Video publicitario en el sitio.** Se agregó el video final del equipo (45 s, con audio) comprimido a 1,5 MB en `video/video-publicitario.mp4`, con portada `img/poster-video.jpg`. Se muestra en el inicio, en «Nuestro origen» y en «Aprende a preparar», y solo se descarga cuando el visitante le da reproducir.
- **Pendiente:** publicar el video en YouTube (lo exige el enunciado, punto 2.4) y pegar su ID en `YOUTUBE_VIDEO_ID` de `js/main.js`. Con el ID, el sitio cambia solo del archivo local al reproductor de YouTube.
- Sigue pendiente el video de receta (`YOUTUBE_VIDEO_RECETA_ID`).
- **Datos del vendedor (24 nov.).** Por indicación del equipo, para el proyecto académico se usan datos de referencia, marcados como tales en el sitio: razón social «Café Raíces de Colombia S.A.S.», NIT 000.000.000-0 (ficticio) y dirección «Km 5 vía Popayán – El Tambo, zona rural de Popayán» (mapa con coordenadas 2.4583, -76.6573). Teléfono: por WhatsApp. Horario: 8:00 a. m. a 5:00 p. m. La planta permite recoger pedidos: el checkout tiene la opción «Recoger en la planta (sin costo de envío)». Falta el correo de la tienda.
- **Piezas de la fase 2 (25 nov.).** Hechas con Claude Code (Hyperframes) y optimizadas en WebP:
  - Logo tipo sello en el encabezado (`img/logo.svg`, `img/logo-sello.svg` y `.png`), favicon y `apple-touch-icon`.
  - Ilustraciones en `img/ilustraciones/`: imagen principal del inicio, finca (inicio y origen), recorrido del café (origen), flujo logístico (logística), cómo comprar (ayuda) y banner del Club Raíces.
  - Kits propuestos (pendiente de aprobación del equipo): Kit Detalle $36.000, Kit Hogar $51.000 y Kit Gran Familia $93.000; el precio es la suma de los productos.
  - Video de receta «Café colado en olla, en 3 pasos» (22 s) en `video/video-receta.mp4`.
  - Imagen para compartir `img/og-cafe-raices.jpg` y `og:url` absolutos en todas las páginas.
  - Siguen pendientes las fotos reales (equipo, inicios, bolsa abierta y preparación) y la infografía final.

### 25-11-2026 · Contenido complementario cargado
- Historia y mensaje de marca en Nosotros (la misión y la visión se mantienen como en la Entrega 2).
- Kits rehechos: Detalle ($18.000), Hogar ($36.000) y Gran Familia ($93.000), con imágenes nuevas (`kit-detalle`, `kit-hogar`, `kit-gran-familia`.webp).
- Ficha técnica y perfil sensorial de referencia en la página de producto.
- Trazabilidad: `origen.html?lote=LRC-POP-001` a `003` (lotes de ejemplo, ficticios).
- Proporciones de greca, goteo y prensa francesa en Preparar.
- Envío por departamento en el checkout: Cauca $8.000, Valle $10.000, resto $14.000, gratis desde $150.000; recoger en planta sin costo.
- BIENVENIDA10 (1 por cliente, 30 días, no acumulable), IVA incluido (por validar con contador), devoluciones en 48 h, retracto según art. 47 Ley 1480, garantía, vida útil (6 meses cerrado; 4–6 semanas abierto). Políticas actualizadas al 25-11-2026.
- Siguen pendientes: correo de la tienda, enlaces de redes y YouTube, fotos reales, nombres de las familias aliadas.

### 25-11-2026 · Redes sociales
- Enlaces oficiales de Facebook, Instagram (@cafe_raices_de_colombia) y YouTube (@caferaicesdecolombia) en el pie de página, Ayuda y Preparar; QR de Instagram en Ayuda. TikTok se retiró del pie hasta que exista la cuenta.

### 25-11-2026 · Correo de la tienda
- moliendacaferaicesdecolombia@gmail.com como enlace mailto en el pie de página, Ayuda y Términos (incluido el correo para temas de datos).

### 30-11-2026 · Textos pendientes
- Pago en línea (Ayuda), cobro del Club (Club y Términos) e inicio de sesión (Mi cuenta) quedan explicados para la versión académica.
- Textos de retracto alineados con Términos (art. 47, excepción para alimentos; reporte en 48 h).
- Portafolio de servicios actualizado (kits, envíos, contacto real, QR de WhatsApp y del sitio).
- docs/correo-bienvenida.html: correo de bienvenida con la infografía, para copiar y pegar en Gmail (campaña de email marketing sin costo).
- Video publicitario desde YouTube: https://youtu.be/5yZw-f-0Dfw (el archivo local queda como respaldo).

### 30-11-2026 · Fotos reales y video de receta
- Fotos del equipo de campo en Nosotros (cosecha), ficha de producto (grano tostado), Aprende a preparar (tinto) y galería «Así se ve el origen». Siguen pendientes las fotos de los integrantes.
- Video de receta desde YouTube: https://youtu.be/-Miu_TgZODE
