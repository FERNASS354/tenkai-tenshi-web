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

const preview=`<div class="counter-art" aria-label="Ejemplo de ticket por 118 pesos" role="img">
  <div class="counter-window">
    <div class="counter-title"><i></i><i></i><i></i><span>TENKAI <b>POS</b></span></div>
    <div class="counter-nav"><b>Ventas</b> Gestión &nbsp; Corte &nbsp; Reportes</div>
    <div class="counter-receipt"><span>Ticket #24</span><small>3 artículos</small></div>
    <div class="counter-line"><i class="food coffee"></i><div>Café molido<small>1 pieza</small></div><b>$78.00</b></div>
    <div class="counter-line"><i class="food milk"></i><div>Leche entera<small>1 pieza</small></div><b>$24.00</b></div>
    <div class="counter-line"><i class="food potatoes"></i><div>Papa blanca<small>500 g</small></div><b>$16.00</b></div>
    <div class="counter-total">Total <b>$118.00</b></div>
  </div>
  <div class="paper"><div class="seal">✓</div><strong>Venta registrada</strong>
  <small>CAJA 01 &nbsp; / &nbsp; TICKET 24</small><div><span>Efectivo</span><b>$150.00</b></div><div><span>Cambio</span><b>$32.00</b></div><i></i></div>
</div>`;

const lessons=[
 ['inicio','Abrir caja','En Corte, indica el fondo inicial y abre el turno. El fondo queda separado de las ventas.','abrir'],
 ['producto','Crear un artículo','En Gestión, elige Crear, escribe el código, el nombre y los precios. Guarda y comprueba el registro.','productos'],
 ['entrada','Recibir mercancía','Elige Inventario, busca el código y suma la entrega. Comprueba las existencias antes de vender.','inventario'],
 ['venta','Vender y cobrar','Selecciona el producto, abre el cobro y captura el efectivo. Revisa el cambio y el ticket guardado.','cobrar']
];
const videos=`<section id="videos" class="shop-section section-shell">
  <div class="shop-intro"><div><p class="eyebrow">Videoguías</p><h2>Una tarea a la vez</h2></div><p>Grabaciones sin audio de la caja de práctica. Cada una incluye instrucciones en pantalla y la guía para hacerlo en Windows.</p></div>
  <div class="lesson-grid">${lessons.map(([id,title,text,chapter],i)=>`<article>
    <video controls playsinline preload="none" aria-label="${title} en la demo" poster="assets/pos-media/${id}.jpg" src="assets/pos-media/${id}.mp4"><a href="assets/pos-media/${id}.mp4">Ver video</a></video>
    <h3><span>0${i+1}</span> ${title}</h3><p>${text}</p><a href="${guide}#${chapter}">Ver instrucciones ${arrow}</a></article>`).join('')}</div>
</section>`;

const demo=`<section class="shop-section section-shell js-practice" id="practica">
  <div class="shop-intro"><div><p class="eyebrow">Demostración interactiva</p><h2>Tu caja de práctica</h2></div>
    <p>Usa los ejemplos o inventa un producto. Es una simulación simplificada. No hay cobros reales ni conexión con tu tienda. Al recargar se borra todo.</p></div>
  <div id="practice" aria-label="Práctica de Tenkai POS" role="region"></div>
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
    <a href="#funciones"><b>Funciones</b><span>Qué puedes hacer</span>${arrow}</a>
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
  ${videos}
  <section id="funciones" class="shop-section section-shell"><div class="shop-intro"><div><p class="eyebrow">Dentro del programa</p><h2>Funciones por tarea</h2></div>
   <p>Desde el cobro en dólares hasta el costo ponderado y los reportes de productos sin movimiento. El acceso depende de tu edición y tus permisos.</p></div>${features}</section>
  <section id="pantallas" class="shop-section section-shell"><div class="shop-intro"><h2>Pantallas de Tenkai POS</h2><p>Abre una captura para verla en detalle. Algunas opciones cambian según la versión.</p></div>${screens}</section>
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
