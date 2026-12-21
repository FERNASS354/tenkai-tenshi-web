// The public download is always read from the published release manifest.
const guide = 'manuales/pos.html';
const since186 = release => release.version_code < 186
  ? 'Disponible desde la +186. La descarga pública aún es la '+release.latest_version+'.'
  : 'Disponible desde la versión 1.2.0+186.';

export function posNav(file) {
  if (file!=='tenkai-pos-landing.html' && file!==guide) return '';
  const manual=file===guide;
  const prefix=manual?'../tenkai-pos-landing.html':'';
  return `<nav class="shop-links" aria-label="Accesos de la tienda"><div class="section-shell">
  <a href="${prefix}#practica">Practicar</a><a href="${prefix}#precios">Precios</a><a href="${prefix}#videos">Videos</a>
  <a href="${manual?'#topic-filter':guide}">${manual?'Buscar tema':'Manual'}</a><a href="${prefix}#descargas">Descargar</a>
  </div></nav>`;
}

const arrow='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const routes=[
  ['usuarios','Cajeros y permisos'],['productos','Crear productos'],['inventario','Entradas de inventario'],['impresora','Impresora de tickets'],
  ['bascula','Báscula USB'],['movil','Celular y dispositivos'],['proveedores','Proveedores'],['corte','Corte y turno']
];
const links=manual=>`<div class="help-links">${routes.map(([id,label])=>`<a href="${manual?'':guide}#${id}">${label}${arrow}</a>`).join('')}</div>`;
export function practiceManual(release) {
  return `<div class="manual-find" id="temario"><h2>¿Qué quieres hacer?</h2>
    ${links(true)}<p><a href="../tenkai-pos-landing.html#practica">Abrir caja de práctica</a> · <a href="#atajos">Atajos del teclado</a> · <a href="#antes">Empezar desde cero</a></p>
    <p class="small-note">La guía incluye mejoras de la +186. Descarga pública disponible · ${release.latest_version}.</p></div>`;
}
export function releaseNotes(id, release) {
  if (!['bascula','proveedores','salud'].includes(id)) return '';
  return `<p class="version-note">${since186(release)}</p>`;
}

const preview=`<a class="register-shot" href="#practica" aria-label="Practicar una venta en Tenkai POS">
   <img src="assets/pos-live/caja.png" alt="Tenkai POS con productos al peso, promoción de lechuga y bolsita de tortillas" width="1280" height="768">
   <span><b>Ventas · F1</b> Abrir la caja de práctica ${arrow}</span>
</a>`;

const tasks=[
 ['Cobrar','Elige Ahora no. Teclea 7504 y pulsa Enter. Repite el código y Enter. Pulsa Cobrar, escribe 50 en Efectivo recibido y pulsa Cerrar e imprimir. Verás $20 de cambio.'],
 ['Producto y Kardex','En Gestión abre Crear, pulsa Captura rápida y registra Miel con código 7510, costo $47 y precio $67. Guarda. En Inventario busca 7510 y agrega 10. Vende una en Ventas, cobra y abre Gestión → Kardex. Busca 7510 para ver las 9 restantes.'],
 ['Familias','En Gestión → Familia abre Frutas y verduras. Revisa la lechuga, la manzana y la papa. Pulsa Asignar para incorporar otro artículo o vuelve y pulsa Nueva familia.'],
 ['Promociones','En Ventas captura 7504 dos veces para aplicar 2 por $30 automáticamente. Captura 7507 dos veces y pulsa Promociones en la línea del arroz para aplicar 2 por $55 a petición. Con 7501 y 7502 prueba el combo de café y leche.'],
 ['Báscula y bolsitas','Captura 7505 para vender una bolsita de tortillas de $10. En Dispositivos abre Báscula digital, elige Probar lectura y Usar báscula. Vuelve a Ventas y escribe 7506 para pesar bistec. La lectura de prueba es de 388 g.'],
 ['Tickets y corte','En Ventas entra a Tickets (F3). Elige el folio, revisa el pago e imprime una copia en pantalla. Compara el ingreso con el fondo de $300 en Corte.'],
 ['Mermas y cambios','En Gestión → MED pulsa Nuevo registro. Elige devolución al proveedor o merma. Busca Leche y captura el motivo. En la merma puedes usar la foto de ejemplo y revisar la autorización pendiente.'],
 ['Apariencia y equipos','En la rueda de ajustes abre Mi apariencia o Impresora. Cambia el acento o prueba un ticket de 58 u 80 mm. En Dispositivos autoriza Inventory de ejemplo o cambia el tema del Checker.']
];
const tours=[
 ['caja','Vender','Un ticket para piezas, peso y bolsitas','Prueba los códigos 7503 para papa, 7505 para tortillas y 7506 para bistec. El ticket muestra la presentación y el precio de cada renglón.'],
 ['promoauto','Ofertas','Dos lechugas por $30','La promoción automática se aplica al llegar a dos piezas. El cajero ve el descuento y sigue escaneando sin hacer cuentas.'],
 ['manual','F11','El cajero decide cuándo aplicar la oferta','Dos bolsas de arroz cuestan $64. Con la línea seleccionada, Promociones aplica la oferta manual de $55.'],
 ['peso','Báscula','Ve el importe mientras pesas','A $200 por kilo, 388 g de bistec cuestan $77.60. Con una báscula compatible puedes leer el peso en vivo o escribirlo a mano.'],
 ['rhino','Conectar báscula','Prueba la lectura antes de vender','En Dispositivos → Báscula digital elige el puerto y pulsa Probar lectura. Compara el peso antes de elegir Usar báscula. La demo reproduce la lectura de una Rhino BAR-8RS.'],
 ['ticket','Ticket','Del cobro al comprobante','Elige el método de pago y revisa el cambio. La práctica muestra el contenido del ticket térmico en la pantalla.'],
 ['historial','Historial','Encuentra una venta sin rehacerla','Filtra por fecha, turno, cajero o método de pago. Comprueba el folio, el desglose y el cambio antes de pedir una copia.'],
 ['corte','Corte','Separa el fondo de las ventas','El turno empezó con $300 y hubo $235.22 de ventas en efectivo. La caja espera $535.22. Consulta el detalle antes de contar o entregar el turno.'],
 ['alta','Crear','De código a producto en una sola ficha','Usa Captura rápida para lo esencial. La ficha completa permite asignar categoría, familia y otras reglas.'],
 ['familia','Familias','Varias presentaciones en un grupo','Consulta los artículos de la familia y asigna los nuevos. Según su configuración pueden llevar existencias individuales o compartidas.'],
 ['kardex','Kardex','Entraron diez, vendiste una y quedan nueve','Sigue el movimiento de la miel desde la recepción hasta la venta. El Kardex enlaza la salida con el folio que la originó.'],
 ['merma','Devoluciones','Registra lo que debe reponer el proveedor','Distingue un cambio pendiente de una baja definitiva. Documenta la cantidad y el motivo antes de pedir la reposición.'],
 ['perdida','Mermas','Identifica qué salió del inventario','Registra la evidencia y solicita autorización. Una merma pendiente se descuenta cuando se autoriza.'],
 ['autorizada','Autorización','Comprueba la baja de la leche','María autorizó una pieza caducada. El historial conserva el motivo, la cantidad y el costo de la pérdida.'],
 ['bascula','Inventory','Autoriza el celular de bodega','Compara el código de vinculación con el del dispositivo antes de autorizarlo. Usa el equipo ficticio para practicar sin enlazar tu celular.'],
 ['claro','Apariencia','Cada cajero elige su espacio','Selecciona tema claro, oscuro o del sistema y uno de cinco colores. Cada usuario conserva su estilo para cuando vuelva a tomar turno en el programa instalado.'],
 ['verde','Otro turno','El mismo mostrador en verde y claro','Distingue a simple vista los combos y ofertas. La apariencia es de cada cajero, las ventas se consultan por turno.'],
 ['impresora','Impresora','Prueba el ancho antes de imprimir','En Ajustes → Impresora selecciona el equipo, elige 58 u 80 mm y prueba un ticket. La impresora de la demo es virtual.'],
 ['linked','Checker','Revisa el equipo del pasillo','En Dispositivos, comprueba la conexión de Tenkai Checker, elige su tema y sincroniza el catálogo. Aquí todos los equipos son simulados.']
];
const tour=`<section id="recorridos" class="shop-section section-shell">
 <div class="shop-intro"><div><p class="eyebrow">Pantallas de la +186</p><h2>Así se trabaja en la tienda</h2></div><p>Explora una tarea o abre la captura para ver cada detalle. Todas las imágenes de este recorrido se tomaron en la caja de práctica.</p></div>
 <div class="tour-index" aria-label="Elegir pantalla">${tours.map(([id,label],i)=>`<button type="button" data-scene="${id}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
 <div class="tour-slides">${tours.map(([id,label,title,copy],i)=>`<article data-slide="${id}" ${i?'hidden':''}>
  <a data-preview href="assets/pos-live/${id}.png" data-caption="${label} · Tenkai POS"><img src="assets/pos-live/${id}.png" loading="lazy" width="1280" height="768" alt="${title}"></a>
  <div><small>${String(i+1).padStart(2,'0')} / ${tours.length} · ${label}</small><h3>${title}</h3><p>${copy}</p><div><button type="button" data-step="-1" aria-label="Pantalla anterior">←</button><button type="button" data-step="1" aria-label="Pantalla siguiente">→</button></div></div></article>`).join('')}</div>
</section>`;
const lessons=[
 ['inicio','Promociones y bolsitas','Captura dos lechugas para aplicar la promoción y añade las tortillas con precio de bolsita.','productos'],
 ['producto','Crear un artículo','En Gestión, elige Crear, escribe el código, el nombre y los precios. Guarda y comprueba el registro.','productos'],
 ['entrada','Recibir mercancía','Elige Inventario, busca el código y suma la entrega. Comprueba las existencias antes de vender.','inventario'],
 ['venta','Vender y cobrar','Selecciona el producto, abre el cobro y captura el efectivo. Revisa el cambio y el ticket guardado.','cobrar']
];
const videos=`<section id="videos" class="shop-section section-shell">
  <div class="shop-intro"><div><p class="eyebrow">Videoguías</p><h2>Una tarea a la vez</h2></div><p>Recorridos sin audio de la caja de práctica. Cada una incluye instrucciones en pantalla y la guía para hacerlo en Windows.</p></div>
  <div class="lesson-grid">${lessons.map(([id,title,text,chapter],i)=>`<article>
    <video controls playsinline preload="none" aria-label="${title} en la demo" poster="assets/pos-media/${id}.jpg?v=186" src="assets/pos-media/${id}.mp4?v=186"><a href="assets/pos-media/${id}.mp4">Ver video</a></video>
    <h3><span>0${i+1}</span> ${title}</h3><p>${text}</p><a href="${guide}#${chapter}">Ver instrucciones ${arrow}</a></article>`).join('')}</div>
</section>`;

const demo=`<section class="shop-section section-shell js-practice" id="practica">
  <div class="shop-intro"><div><p class="eyebrow">Demo interactiva · 1.2.0+186</p><h2>Prueba Tenkai POS</h2></div>
    <p>Usa la interfaz y las operaciones del programa en una tienda ficticia. Tus cambios duran hasta recargar. Solo usa datos de ejemplo.</p></div>
  <div id="practice" aria-label="Práctica de Tenkai POS" role="region">
   <div class="practice-head"><label>Quiero practicar <select aria-label="Tarea de práctica">${tasks.map(([name,detail])=>`<option data-tip="${detail}">${name}</option>`).join('')}</select></label>
    <span id="practice-total" aria-live="polite">8 productos · 0 ventas</span>
    <button type="button" id="reset-pos" disabled>Reiniciar</button><button type="button" id="expand-pos">Ampliar</button></div>
   <p class="practice-tip" aria-live="polite">${tasks[0][1]}</p>
   <div class="practice-screen">
    <div class="practice-cover"><img src="assets/pos-live/verde.png" loading="lazy" alt="" width="1280" height="768">
      <div><b>Tu turno ya está abierto</b><p>María · Fondo de $300 · PIN de prueba 1234</p><button id="start-pos" type="button">Iniciar práctica ${arrow}</button><small>La primera carga puede tardar unos segundos.</small></div>
    </div>
   </div>
   <div class="practice-bottom"><span>Usa los botones si tu navegador reserva los atajos. En celular, gira la pantalla y pulsa Ampliar.<br>Sin cobros reales. Impresora, báscula y red simuladas. Licencias, respaldos y servicios en línea requieren la instalación.</span><a href="apps/pos-demo/" target="_blank" rel="noopener">Nueva práctica en otra pestaña ↗</a></div>
  </div>
  <noscript>Activa JavaScript para practicar o <a href="${guide}#antes">consulta el manual paso a paso</a>.</noscript>
</section>`;

export function posShowcase({release,download,pricing,editions,features,screens,suite,checker,equipment,contact}) {
 const starter=editions.find(p=>p.id==='starter');
 return `<div class="pos-store">
  <section class="shop-hero"><div class="section-shell">
   <div class="shop-copy">
    <p class="eyebrow"><span class="win-icon" aria-hidden="true"></span> Punto de venta para Windows</p>
    <h1>Tenkai <em>POS</em></h1>
    <p class="shop-hook">De la primera venta al corte de caja.</p>
    <p>Cobra, recibe mercancía y revisa cuánto vendiste. Tu tienda sigue trabajando aunque se vaya el internet.</p>
    <div class="actions"><a class="button primary" href="#practica">Probar la demo ${arrow}</a><a class="button secondary" href="#precios">Ver precios</a></div>
    <p class="shop-fine">Desde <strong>$${starter.promotion??starter.regular} MXN</strong> · Pago único por licencia local</p>
    <a class="shop-download" href="${download}">Descargar para Windows</a> <small>64 bits · ${release.latest_version}</small>
   </div>${preview}
  </div></section>
  <div class="shop-strip" id="beneficios"><div class="section-shell">
    <a href="${guide}#antes"><b>Primeros pasos</b><span>Instala y abre tu turno</span>${arrow}</a>
    <a href="#recorridos"><b>Pantallas</b><span>Explora por tarea</span>${arrow}</a>
    <a href="#ecosistema"><b>Aplicaciones</b><span>Celular y otras cajas</span>${arrow}</a>
    <a href="${guide}"><b>Manual de usuario</b><span>Busca por tarea o atajo</span>${arrow}</a>
  </div></div>
  ${demo}
  ${pricing}
  <section class="shop-section section-shell" id="preparacion">
    <div class="shop-intro"><div><p class="eyebrow">Ayuda rápida</p><h2>Configura tu tienda</h2></div><a class="button secondary" href="${guide}">Abrir el manual completo ${arrow}</a></div>
    ${links(false)}
    <aside class="updates"><div><b>Qué cambia en la +186</b><p>${since186(release)}</p></div><ul>
      <li><a href="${guide}#bascula">Báscula Rhino BAR-8RS</a> con peso e importe en vivo.</li>
      <li><a href="${guide}#productos">Captura rápida</a> y ficha completa de producto.</li>
      <li><a href="${guide}#proveedores">Agenda de proveedores</a> con preventas, entregas y crédito.</li>
      <li><a href="${guide}#salud">Centro de salud</a> para revisar respaldos y tiempos de cobro.</li>
    </ul></aside>
  </section>
  ${tour}
  ${videos}
  <section id="funciones" class="shop-section section-shell"><div class="shop-intro"><div><p class="eyebrow">Dentro del programa</p><h2>Funciones por tarea</h2></div>
   <p>Desde el cobro en dólares hasta el costo ponderado y los reportes de productos sin movimiento. El acceso depende de tu edición y tus permisos.</p></div>${features}</section>
  <section id="pantallas" class="shop-section section-shell"><div class="shop-intro"><h2>Más pantallas de Tenkai POS</h2><p>Abre una captura para verla en detalle. Algunas opciones cambian según la versión.</p></div>${screens}</section>
  ${suite}
  ${checker}
  ${equipment}
  <section class="section section-shell faq-section" id="preguntas"><h2>Preguntas frecuentes</h2><div class="faq-list">
  ${[
    ['¿Cómo pruebo POS en mi computadora?', 'Descarga el instalador de Windows de 64 bits. En una instalación nueva elegible, la evaluación dura 45 días y excluye MultiCaja y Resguard. Los datos que captures en el programa sí son reales. Para ensayar sin afectar tu caja usa la demo de esta página.'],
    ['¿Puedo traer mi catálogo de Eleventa?', 'Revisa el archivo de importación antes de confirmar. Comprueba códigos, precios y existencias con una muestra y conserva tu respaldo. <a href="manuales/pos.html#importar">Guía para importar</a>.'],
    ['¿Necesito internet para cobrar?', 'Las ventas locales, el inventario y los cortes funcionan en la computadora. Para vincular equipos necesitas una red local. Boss y Sync requieren internet y siguen en piloto.'],
    ['¿Qué pasa cuando termina la prueba?', 'Puedes seguir vendiendo y hacer cortes. Para crear productos nuevos, crear familias o importar el catálogo necesitas una licencia que lo permita.'],
    ['¿Cómo cambio de computadora?', 'Conserva y verifica tus respaldos antes de cambiar de equipo. Solicita a soporte la transferencia de licencia. Care incluye hasta dos cambios de PC asistidos al año según sus condiciones.'],
    ['¿Puedo conectar cualquier báscula?', 'El modelo probado es Rhino BAR-8RS por USB en Windows desde la +186. Ver un puerto disponible no garantiza compatibilidad con otro modelo. Puedes seguir escribiendo los gramos a mano.']
  ].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="shop-end section-shell"><h2>¿Qué necesita tu tienda?</h2><a class="button primary" href="${contact}?text=${encodeURIComponent('Me ayudas a elegir mi edición de Tenkai POS')}">Consultar por WhatsApp ${arrow}</a></section>
 </div>`;
}
