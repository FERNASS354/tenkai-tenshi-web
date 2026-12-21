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
  const cover = root.querySelector('.practice-cover');
  const screen = root.querySelector('.practice-screen');
  const reset = document.getElementById('reset-pos');
  const expand = document.getElementById('expand-pos');
  const selector = root.querySelector('select');
  const counter = document.getElementById('practice-total');
  let frame;
  selector.addEventListener('change', () => {
    root.querySelector('.practice-tip').textContent=selector.selectedOptions[0].dataset.tip;
    frame?.focus();
  });
  function start() {
    cover.hidden = true;
    frame?.remove();
    counter.textContent = 'Preparando caja…';
    frame = document.createElement('iframe');
    frame.src='apps/pos-demo/';
    frame.title='Tenkai POS · Tienda de práctica';
    frame.allow='camera \'none\'; microphone \'none\'; usb \'none\'; payment \'none\'; geolocation \'none\'';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    screen.append(frame);
    frame.focus({preventScroll:true});
    reset.disabled=false;
    fitScreen();
    if (!root.classList.contains('expanded')) root.scrollIntoView({block:'start'});
  }
  function fitScreen(){
    if(!frame)return;
    const width=screen.clientWidth;
    if(!width)return;
    const height=screen.clientHeight;
    const factor=Math.min(1, width/1120, height/655);
    frame.style.width=(width/factor)+'px';
    frame.style.height=(height/factor)+'px';
    frame.style.transform='scale('+factor+')';
  }
  new ResizeObserver(fitScreen).observe(screen);
  window.addEventListener('message',e=>{
    if (!frame || e.origin!==location.origin || e.source!==frame.contentWindow || e.data?.type!=='pos-practice')return;
    const {products:p,sales:s}=e.data;
    if(Number.isSafeInteger(p)&&Number.isSafeInteger(s))counter.textContent=p+' producto'+(p===1?'':'s')+' · '+s+' venta'+(s===1?'':'s');
  });
  document.getElementById('start-pos').addEventListener('click',start);
  reset.addEventListener('click',()=>{
    if(confirm('¿Borrar esta práctica y abrir otra caja de ejemplo?'))start();
  });
  expand.addEventListener('click',()=>{
    const wide=root.classList.toggle('expanded');
    expand.textContent=wide?'Volver a la página':'Ampliar';
    document.body.classList.toggle('pos-wide',wide);
    if (!frame) start();
    else frame.focus({preventScroll:true});
    if(!wide)root.scrollIntoView({block:'start'});
  });
  const scenes=[...document.querySelectorAll('[data-scene]')];
  const slides=[...document.querySelectorAll('[data-slide]')];
  let index=0;
  function choose(i) {
    index=(i+slides.length)%slides.length;
    slides.forEach((slide,j)=>{slide.hidden=index!==j;scenes[j].setAttribute('aria-pressed',String(j===index))});
  }
  scenes.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  for(const btn of document.querySelectorAll('[data-step]')){
    btn.addEventListener('click',()=>{
      choose(index+Number(btn.dataset.step));
      slides[index].querySelector('[data-step="'+btn.dataset.step+'"]').focus({preventScroll:true});
    });
  }
})();
