// Run after generating the site and starting tools/serve.mjs.
// Records only #practice in a fresh, local Chrome context. No store connection.
const fs=require('node:fs'), path=require('node:path');
const { chromium }= require(process.env.PLAYWRIGHT_MODULE || path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const {execFileSync}=require('node:child_process');
const ffmpeg=process.env.FFMPEG_PATH || 'ffmpeg';
const out=path.join(__dirname,'../assets/pos-media');
const host='http://127.0.0.1:4173/';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  await page.route('**/*',route=>route.request().url().startsWith(host)?route.continue():route.abort());
  await page.goto(host+'tenkai-pos-landing.html');
  await page.evaluate(()=>{
    const root=document.getElementById('practice');
    document.body.replaceChildren(root);
    document.body.className='pos-store';
    document.body.style='width:1280px;height:720px;overflow:hidden;background:radial-gradient(ellipse at 20% 0,#183a62,#080e1b 80%);display:grid;place-items:center;padding-top:90px';
    root.style='width:1160px';
    const bar=document.createElement('div');
    bar.style='position:fixed;top:0;left:60px;right:60px;height:102px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #416082';
    bar.innerHTML='<div><b style="color:#91c4ff;font-size:16px;letter-spacing:2px" id="topic"></b><div id="caption" style="font-weight:600;font-size:28px"></div></div><b style="font-size:21px">Tenkai <span style="color:#86c0ff">POS</span> · Demo</b>';
    document.body.append(bar);
    const sheet=document.createElement('div');
    sheet.id='start-image';
    sheet.innerHTML='<img style="height:595px" src="assets/screenshots/pos-inicio.png" alt="">';
    sheet.style='position:fixed;inset:105px 0 12px;display:none;background:#10101a;place-items:center';
    document.body.append(sheet);
  });
  await page.addStyleTag({content:'.mark-now{outline:3px solid #65ffce!important;outline-offset:3px!important}#practice .sim-list{max-height:215px}#practice .sim-list button{padding-block:5px}#practice nav button{padding-block:11px}#practice .sim-body{padding-block:19px}'});
  const captures=[];
  async function frame(caption,selector,duration=3000) {
   await page.evaluate(({caption,selector})=>{
     document.getElementById('caption').textContent=caption;
     document.querySelectorAll('.mark-now').forEach(n=>n.classList.remove('mark-now'));
     if(selector)document.querySelector(selector).classList.add('mark-now');
     if(document.getElementById('practice').getBoundingClientRect().bottom>720)throw Error('Panel outside frame');
   },{caption,selector});
   await page.waitForTimeout(100);
   const data=(await page.screenshot({type:'png'})).toString('base64');
   captures.push({data,duration});
  }
  async function title(label){await page.locator('#topic').evaluate((el,label)=>el.textContent=label,label)}
  async function encode(name,poster=0) {
    const result=await page.evaluate(async ({captures,poster})=>{
      const canvas=document.createElement('canvas');
      canvas.width=1280;canvas.height=720;
      const ctx=canvas.getContext('2d');
      const slides=await Promise.all(captures.map(async item=>{
        const image=new Image();image.src='data:image/png;base64,'+item.data;await image.decode();return image;
      }));
      const paint=n=>ctx.drawImage(slides[n],0,0);
      paint(poster);const cover=canvas.toDataURL('image/jpeg',.94).split(',')[1];
      const chunks=[],stream=canvas.captureStream(12);
      const mimeType='video/mp4;codecs=avc1.42001E';
      if(!MediaRecorder.isTypeSupported(mimeType))throw Error('H.264 unsupported');
      const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:1900000});
      const finish=new Promise((resolve,reject)=>{
        recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
        recorder.onerror=e=>reject(e.error);
        recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/mp4'}));
      });
      paint(0);recorder.start();
      for(let i=0;i<slides.length;i++){
        const start=performance.now();
        do {
          paint(i);
          ctx.fillStyle='#6ef0d4';
          ctx.fillRect(60,100,1160*(i+Math.min(1,(performance.now()-start)/captures[i].duration))/slides.length,3);
          await new Promise(r=>setTimeout(r,80));
        }while(performance.now()-start<captures[i].duration);
      }
      recorder.stop();const blob=await finish;
      stream.getTracks().forEach(t=>t.stop());
      const data=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob)});
      return {data,cover};
    },{captures,poster});
    fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(result.cover,'base64'));
    // Chrome records fragmented MP4. Index the entire video for seeking on static hosts.
    execFileSync(ffmpeg,['-v','error','-y','-i','pipe:0','-map','0:v:0','-c:v','copy','-movflags','+faststart',path.join(out,name+'.mp4')],{input:Buffer.from(result.data,'base64')});
    console.log(name,captures.length,'frames',fs.statSync(path.join(out,name+'.mp4')).size,'bytes');
    captures.length=0;
  }
  const click=s=>page.locator('#practice '+s).first().click();
  await title('01   /   ABRIR CAJA');
  await page.locator('#start-image').evaluate(el=>el.style.display='grid');
  await frame('En tu primer inicio pulsa Comenzar y elige el giro.',null,3600);
  await page.locator('#start-image').evaluate(el=>el.style.display='none');
  await frame('En Corte, captura el efectivo inicial. Probemos con $300.','[name=fund]',3200);
  await frame('Confirma para comenzar tu turno.','button[type=submit]',2300);
  await click('button[type=submit]');
  await frame('Ya puedes vender. El fondo se muestra arriba.','.sim-top small',2800);
  await click('nav [data-action=open]');
  await frame('En Mi caja, las ventas siguen en $0. El fondo es efectivo.','.sim-kpis',3500);
  await encode('inicio',1);
  await title('02   /   CREAR UN PRODUCTO');
  await frame('En Windows, abre Gestión y elige Crear (F5).','nav [data-action=add]');
  await click('nav [data-action=add]');
  await frame('Escribe un código libre. Usaremos 8100.','[name=code]');
  await frame('Captura el nombre y elige cómo se vende.','[name=name]');
  await frame('Compramos a $22 y vendemos a $32 por pieza.','[name=price]');
  await frame('Guarda la ficha. Aún falta recibir las piezas.','button[type=submit]');
  await click('button[type=submit]');
  await frame('Producto guardado. Su existencia inicial es cero.','.practice-note');
  await encode('producto',2);
  await title('03   /   RECIBIR MERCANCÍA');
  await frame('En Inventario, busca el producto que llegó.','[name=item]');
  await frame('Recibimos 10 piezas. Escribe solo lo que llegó.','[name=amount]');
  await frame('Revisa la nueva existencia antes de guardar.','#estimate');
  await frame('Guarda la entrada una sola vez.','button[type=submit]',2200);
  await click('button[type=submit]');
  await frame('Comprueba la entrada de 10 piezas en el historial.','.sim-history',3400);
  await encode('entrada',1);
  await title('04   /   VENDER Y COBRAR');
  await click('nav [data-action=sale]');
  await page.fill('[name=query]','8100');
  await frame('En Ventas escribe el código o el nombre.','[name=query]');
  await frame('Selecciona el arroz para agregar una pieza.','[data-item="3"]');
  await click('[data-item="3"]');
  await frame('Comprueba el total y pulsa Cobrar (F12).','[data-action=checkout]');
  await click('[data-action=checkout]');
  await page.fill('[name=paid]','50');
  await frame('Recibes $50 en efectivo. Devuelve $18 de cambio.','#change');
  await frame('Confirma una sola vez.','button[type=submit]',2300);
  await click('button[type=submit]');
  await frame('La caja tiene $332. Solo $32 son ventas.','.sim-kpis',3300);
  await click('.sim-actions [data-action=review]');
  await frame('Quedan 9 piezas. La venta descontó una.','.sim-history',3200);
  await encode('venta',2);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
