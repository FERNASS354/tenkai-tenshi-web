// Everything in the practice register lives only in this page.
(() => {
  const finder = document.getElementById('topic-filter');
  if (finder) {
    const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const index = [...document.querySelectorAll('.manual-sidebar nav a')].map(link => {
      const topic = document.getElementById(link.hash.slice(1));
      return {link, text: normalize(topic.textContent + ' ' + link.textContent)};
    });
    finder.addEventListener('input', () => {
      const query = normalize(finder.value.trim());
      const terms = query.split(/\s+/);
      let total = 0;
      for (const row of index) {
        row.link.hidden = !terms.every(term => row.text.includes(term));
        if (!row.link.hidden) total++;
      }
      document.getElementById('filter-result').textContent = !query ? '' :
        total ? total + (total === 1 ? ' tema encontrado' : ' temas encontrados') : 'Sin coincidencias. Prueba con “caja” o “F4”.';
    });
    document.querySelector('.shop-links a[href="#topic-filter"]')?.addEventListener('click',()=>{
      finder.focus({preventScroll:true});
      finder.select();
    });
  }
  const root = document.getElementById('practice');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = cents => '$'+(cents/100).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
  const qty = (p,n) => p.kg ? (n/1000).toLocaleString('es-MX',{maximumFractionDigits:3})+' kg' : n+' pz';
  const decimal = (str,digits=2) => {
    const value=String(str).trim().replace(',','.');
    if (!/^\d{1,6}(\.\d+)?$/.test(value) || (value.split('.')[1]||'').length>digits) return NaN;
    return Math.round(Number(value)*10**digits);
  };
  const screens = {
    open:['Abrir caja','Cuenta el efectivo que ya hay en caja. Es tu fondo inicial.'],
    add:['Crear · F5','Da de alta un artículo. Después podrás recibir mercancía con su código.'],
    stock:['Inventario · F4','Selecciona el producto y suma solo la mercancía que llegó.'],
    sale:['Ventas · F1','Elige un artículo o busca su código. Para terminar, pulsa Cobrar.'],
    review:['Revisar · F6','Busca el producto para ver sus existencias, su historial y su precio.'],
    checkout:['Cobro','Comprueba el importe, escribe cuánto recibes y revisa el cambio.'],
    receipt:['Ticket','La venta ya se registró. Comprueba qué cambió en el inventario.'],
  };
  const tabs=['open','add','stock','sale','review'];
  let products, cart, sales, fund, selected, screen;
  const totalLine = (p,n) => Math.round(n*p.price/(p.kg?1000:1));
  const total = () => products.reduce((a,p,i)=>a+totalLine(p,cart[i]||0),0);
  const guide={open:'abrir',add:'productos',stock:'inventario',sale:'venta',review:'editar',checkout:'cobrar',receipt:'corte'};
  function reset() {
    products = [
      {code:'7501',name:'Café molido',price:7800,cost:5500,stock:8,icon:'coffee'},
      {code:'7502',name:'Leche entera',price:2400,cost:1700,stock:12,icon:'milk'},
      {code:'7503',name:'Papa blanca',price:3200,cost:1900,stock:6000,kg:true,icon:'potatoes'}
    ];
    products.forEach(p=>p.log=['Inicial · '+qty(p,p.stock)]);
    sales=[]; cart=[]; selected=0; fund=null;
    render('open');
  }
  function note(text, error=false) {
    const el=$('.practice-note');
    el.textContent=text;
    el.classList.toggle('bad',error);
  }
  const action=(key,label,primary=false)=>'<button type="button" data-action="'+key+'" class="sim-button '+(primary?'go':'')+'">'+label+'</button>';
  const input=(key,title,value='',mode='text')=>'<label>'+title+'<input name="'+key+'" value="'+esc(value)+'" inputmode="'+mode+'" maxlength="'+(mode==='text'?'44':'10')+'" required autocomplete="off"></label>';
  const submit=label=>'<button class="sim-button go" type="submit">'+label+'</button>';
  function form(html) {return '<form autocomplete="off">'+html+'</form>'}
  function picker() {
    return '<label>Producto · código<select name="item">'+products.map((p,i)=>'<option value="'+i+'" '+(selected===i?'selected':'')+'>'+esc(p.name)+' · '+esc(p.code)+'</option>').join('')+'</select></label>';
  }
  function summary() {
    const sold = sales.reduce((sum,s)=>sum+s.total,0);
    const cash = sales.reduce((sum,s)=>sum+(s.card?0:s.total),0);
    return '<div class="sim-kpis"><p>Ventas<b>'+money(sold)+'</b></p><p>Tarjeta<b>'+money(sold-cash)+'</b></p><p>Efectivo con fondo<b>'+money(fund+cash)+'</b></p></div>';
  }
  function pane() {
    const p=products[selected];
    switch (screen) {
    case 'open':
      if (fund!==null) return '<h3>Turno abierto</h3><p>Fondo inicial · '+money(fund)+'</p>'+summary()+
        '<p>'+sales.length+' ventas guardadas en la práctica.</p>'+action('sale','Volver a Ventas',true);
      return '<h3>Iniciar turno</h3><p>Practica con $300 de fondo o elige otra cantidad.</p>'+
        form(input('fund','Fondo inicial en pesos','300','decimal')+submit('Abrir turno'));
    case 'add':
      return '<h3>Crear producto</h3><p>Cambia los datos de ejemplo o guárdalos tal como están.</p>'+form(
        input('code','Código',products.some(p=>p.code==='8100')?'':'8100')+input('name','Nombre visible',products.some(p=>p.code==='8100')?'':'Arroz 1 kg')+
        input('cost','Precio de compra','22.00','decimal')+input('price','Precio de venta','32.00','decimal')+
        '<label>Cómo se vende<select name="unit"><option value="piece">Por pieza / unidad</option><option value="kg">Granel / kilogramo</option></select></label>'+submit('Guardar producto'));
    case 'stock':
      return '<h3>Agregar inventario</h3>'+form(picker()+input('amount',p.kg?'Recibido en kilos':'Piezas recibidas',p.kg?'2.5':'10','decimal')+
        '<p>Existencia actual <b>'+qty(p,p.stock)+'</b></p><p>Nueva existencia <b id="estimate"></b></p>'+submit('Guardar entrada'));
    case 'review':
      return '<h3>Revisar producto</h3>'+form(picker()+'<p>Existencia <b>'+qty(p,p.stock)+'</b><br>Compra <b>'+money(p.cost)+'</b></p>'+
        input('price','Precio de venta',(p.price/100).toFixed(2),'decimal')+submit('Guardar precio'))+
        '<div class="sim-history"><b>Últimos movimientos</b>'+p.log.slice(-4).reverse().map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>';
    case 'sale':
      if (fund===null) return '<h3>Primero abre el turno</h3><p>Ya puedes preparar tu catálogo. Para cobrar, registra el efectivo inicial.</p>'+action('open','Ir a Corte',true);
      return '<h3>Agregar al ticket</h3><label>Buscar por nombre o código<input type="search" name="query" autocomplete="off" placeholder="Ej. Café o 7501"></label><div class="sim-list"></div>'+
        (products.some(p=>p.kg)?'<small>En esta práctica cada toque en un producto a granel agrega 500 g.</small>':'');
    case 'checkout':
      return '<h3>Cobrar '+money(total())+'</h3>'+form('<label>Forma de pago<select name="method"><option value="cash">Efectivo</option><option value="card">Tarjeta simulada</option></select></label>'+
        input('paid','Recibido en pesos',(total()/100).toFixed(2),'decimal')+'<p id="change" aria-live="polite"></p>'+
        '<div class="sim-actions">'+submit('Confirmar cobro')+action('sale','Volver al ticket')+'</div>');
    case 'receipt':
      const last=sales.at(-1);
      return '<h3>Venta registrada</h3><p>'+ (last.card?'Tarjeta simulada':'Efectivo · Cambio '+money(last.change))+'</p>'+summary()+
        '<div class="sim-actions">'+action('review','Ver existencias',true)+action('sale','Nueva venta')+'</div>';
    }
  }
  function ticket() {
    const done=screen==='receipt';
    const rows=done?sales.at(-1).rows:cart;
    const entries=products.map((p,i)=>rows[i]?'<div class="sim-line"><div><b>'+esc(p.name)+'</b><small>'+qty(p,rows[i])+' × '+money(p.price)+'</small></div><strong>'+money(totalLine(p,rows[i]))+'</strong>'+
      (!done && screen!=='checkout'?'<button type="button" aria-label="Quitar '+esc(p.name)+'" data-remove="'+i+'">−</button>':'')+'</div>':'').join('');
    return '<div class="sim-ticket-top">Ticket '+String(sales.length+(done?0:1)).padStart(3,'0')+'<small>'+ (done?'Pagado':'Práctica')+'</small></div>'+
      '<div class="sim-lines">'+(entries||'<p>Aquí aparecerán los artículos que agregues en Ventas.</p>')+'</div>'+
      '<div class="sim-total">Total <strong>'+money(done?sales.at(-1).total:total())+'</strong></div>'+
      (done||screen==='checkout'?'':entries?action('checkout','Cobrar · F12',true):action(fund===null?'open':'sale',fund===null?'Abrir caja':'Ir a Ventas'));
  }
  function render(next,msg='') {
    const changed=Boolean(screen) && next!==screen;
    screen=next;
    root.innerHTML='<div class="sim-top"><b><span>●</span> Tienda de práctica</b><small>'+(fund===null?'Sin turno':'Caja abierta · Fondo '+money(fund))+'</small>'+action('reset','Reiniciar')+'</div>'+
      '<nav aria-label="Tareas de la demo">'+tabs.map((tab,i)=>'<button type="button" data-action="'+tab+'" '+((tab===screen||tab==='sale'&&['receipt','checkout'].includes(screen))?'aria-current="step"':'')+'><span>0'+(i+1)+'</span> '+(tab==='open'&&fund!==null?'Mi caja':tab==='open'?'Abrir':screens[tab][0].replace(' · ','<span class="key-hint"> · ')+'<\/span>')+'</button>').join('')+'</nav>'+
      '<div class="sim-body"><div class="sim-main"><p class="practice-note" role="status"></p>'+pane()+'</div><aside class="sim-ticket">'+ticket()+'</aside></div>'+
      '<div class="sim-help">Ejercicio con datos ficticios <a href="manuales/pos.html#'+guide[screen]+'">Ver pasos en Windows →</a></div>';
    note(msg||screens[screen][1]);
    refresh();
    if(changed) {
      const pane=$('.sim-main');
      pane.tabIndex=-1;
      pane.focus({preventScroll:true});
      if(pane.getBoundingClientRect().top < 120) {
        root.querySelector('nav').scrollIntoView({block:'start',behavior:'instant'});
      }
    }
  }
  function refresh() {
    const p=products[selected];
    if(screen==='sale'&&fund!==null){
      const normalize=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      const term=normalize($('[name=query]').value.trim());
      $('.sim-list').innerHTML=products.map((q,i)=>normalize(q.name+' '+q.code).includes(term)?
        '<button type="button" data-item="'+i+'"><i aria-hidden="true" class="food '+(q.icon||'pack')+'"></i><span>'+esc(q.name)+'<small>'+esc(q.code)+' · '+qty(q,q.stock)+' disponibles</small></span><b>'+money(q.price)+(q.kg?'/kg':'')+'</b><span aria-hidden="true">+</span></button>':'').join('')||'<p>Sin coincidencias. Revisa el código o elige Crear.</p>';
    }
    if(screen==='stock') {
      const n=amount();
      $('#estimate').textContent=n>0?qty(p,p.stock+n):'—';
    }
    if(screen==='checkout') {
      const card=$('[name=method]').value==='card';
      const field=$('[name=paid]');
      field.disabled=card;field.parentElement.hidden=card;
      const change=decimal(field.value)-total();
      $('#change').textContent=card?'Simulación sin cargo bancario.':!Number.isFinite(change)?'Escribe la cantidad recibida.':change<0?'Faltan '+money(-change):'Cambio '+money(change);
    }
  }
  function amount(){
    const kg=products[selected].kg;
    return decimal($('[name=amount]').value,kg?3:0);
  }
  function addItem(i) {
    const p=products[i],n=(cart[i]||0)+(p.kg?500:1);
    if(n>p.stock){selected=i;return note('No alcanza la existencia de '+p.name+'. Recibe mercancía en Inventario.',true)}
    if(totalLine(p,n)<1)return note('Revisa el precio por kilo.',true);
    const fromSearch=document.activeElement===$('[name=query]');
    selected=i;cart[i]=n;
    render('sale',p.name+' · '+qty(p,n)+' en el ticket.');
    if(fromSearch)$('[name=query]').focus({preventScroll:true});
  }
  root.addEventListener('input',e=>{if(e.target.tagName==='INPUT')refresh()});
  root.addEventListener('change',e=>{
    if(e.target.name==='item'){selected=Number(e.target.value);render(screen);$('[name=item]').focus({preventScroll:true})}
    if(e.target.name==='method')refresh();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[type=button]');
    if(!b)return;
    if(b.hasAttribute('data-item'))return addItem(Number(b.dataset.item));
    if(b.hasAttribute('data-remove')){
      const i=Number(b.dataset.remove);
      cart[i]-=products[i].kg?500:1;
      $('.sim-ticket').innerHTML=ticket();
      return note(products[i].kg?'Se quitaron 500 g del ticket.':'Se quitó una pieza del ticket.');
    }
    const a=b.dataset.action;
    if(a==='reset')return reset();
    if(a==='checkout'&&(!total()||fund===null))return;
    if(screens[a]){
      render(a);
      if(e.detail===0||!matchMedia('(pointer: coarse)').matches) $('.sim-main input,.sim-main select,.sim-main button')?.focus({preventScroll:true});
    }
  });
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const task=({F4:'stock',F5:'add',F6:'review',F1:'sale',F12:'checkout'})[e.key];
    if(task) {
      e.preventDefault();
      if(e.repeat||screen==='checkout'||(task==='checkout'&&!total()))return;
      render(task);
      $('.sim-main input,.sim-main select,.sim-main button')?.focus({preventScroll:true});
      return;
    }
    if(e.key==='Escape'&&screen==='checkout'){e.preventDefault();render('sale')}
    if(e.key==='Enter'&&e.target.name==='query'){
      e.preventDefault();
      if(e.repeat)return;
      const items=[...root.querySelectorAll('[data-item]')];
      const match=items.find(el=>products[el.dataset.item].code===e.target.value.trim()) || (items.length===1&&items[0]);
      if(match)addItem(Number(match.dataset.item));else note('Selecciona un producto de la lista.',true);
    }
  });
  root.addEventListener('submit',e=>{
    e.preventDefault();
    if(!root.contains(e.target))return;
    const data=new FormData(e.target);
    const val=k=>String(data.get(k)||'').trim();
    const p=products[selected];
    const price=decimal(val('price'));
    if(screen==='open'&&fund===null){
      const start=decimal(val('fund'));
      if(!(start>=0))return note('Escribe un fondo válido, por ejemplo 300.00.',true);
      fund=start;
      return render('sale','Turno abierto. Elige un producto o usa Crear para registrar uno nuevo.');
    }
    if(screen==='add'){
      const name=val('name'),code=val('code'),cost=decimal(val('cost'));
      if(!name||!code||!(cost>=0)||!(price>0))return note('Revisa el código, el nombre y los precios. Usa hasta dos decimales.',true);
      if(products.some(q=>q.code.toLowerCase()===code.toLowerCase()))return note('Ese código ya existe. Revisa el artículo o escribe otro código.',true);
      selected=products.push({name,code,cost,price,stock:0,kg:val('unit')==='kg',log:['Alta · sin existencias']})-1;
      return render('stock',name+' guardado. Registra lo que llegó.');
    }
    if(screen==='stock'){
      const n=amount();
      if(!(n>0)||p.stock+n>999999)return note('Revisa la cantidad. Usa piezas enteras o kilos con hasta tres decimales. El límite de práctica es 999,999 piezas o 999.999 kg.',true);
      p.stock+=n;p.log.push('Entrada · +'+qty(p,n));
      return render('review','Entrada guardada. Comprueba la existencia y abre Ventas.');
    }
    if(screen==='review'){
      if(!(price>0))return note('El precio debe ser mayor que cero.',true);
      if(cart[selected])return note('Primero quita este artículo del ticket o termina la venta.',true);
      p.price=price;return render('review','Precio guardado. Compruébalo en Ventas.');
    }
    if(screen==='checkout'&&fund!==null&&total()>0){
      const card=val('method')==='card',due=total(),paid=card?due:decimal(val('paid'));
      if(!(paid>=due))return note('El pago no cubre el total. Corrige el importe.',true);
      sales.push({total:due,rows:cart.slice(),card,change:paid-due});
      cart.forEach((n,i)=>{if(n){const q=products[i];q.stock-=n;q.log.push('Venta · −'+qty(q,n));selected=i}});
      cart=[];return render('receipt');
    }
  });
  reset();
})();
