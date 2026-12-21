// Run with the local site. This never opens the installed point of sale.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require(process.env.TENKAI_PLAYWRIGHT_PATH || path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const base = process.env.TENKAI_SITE_URL || 'http://127.0.0.1:4173/';

async function exercise(page,width) {
  await page.setViewportSize({width,height:860});
  await page.goto(base+'tenkai-pos-landing.html#practica');
  if(width<=390){
    const summary=page.locator('.price-jump a');
    assert.equal(await summary.count(),4);
    for(const link of await summary.all()){
      const price=await link.locator('b').innerText();
      assert(price.startsWith('$'));
      assert((await page.locator(await link.getAttribute('href')).innerText()).includes(price));
    }
  }
  const sim = page.locator('#practice');
  const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
  await fits();
  assert.equal(await sim.locator('iframe').count(),0,'Load the app only on request');
  assert.equal(await sim.locator('option').count(),17);
  for (const [label, detail] of [['Venta a crédito','José Vargas'],['Abono a deuda','$300 restantes'],['Clientes y membresías','Ana López'],['Pedidos y cotizaciones','Precio 2 ($72)'],['Pago mixto','tarjeta'],['Ficha completa y lector','Módulos activos'],['Valor del inventario','Kardex']]) {
    await sim.locator('select').selectOption({label});
    assert.ok((await sim.locator('.practice-tip').innerText()).includes(detail));
  }
  for (const [hash,label] of [['membresias','Clientes y membresías'],['pedidos','Pedidos y cotizaciones']]) {
    await page.locator('a[href="#practica-'+hash+'"]').first().click();
    await page.waitForFunction(text=>document.querySelector('#practice select option:checked')?.textContent===text,label);
  }
  await sim.locator('select').selectOption({index:1});
  assert.match(await sim.locator('.practice-tip').innerText(),/Kardex/);
  await sim.locator('select').selectOption({index:0});
  await page.click('[data-scene="manual"]');
  assert.equal(await page.locator('[data-slide="manual"]').isVisible(),true);
  await page.click('[data-slide="manual"] [data-step="1"]');
  assert.equal(await page.locator('[data-slide="peso"]').isVisible(),true);
  const start=page.locator('#start-pos');
  await start.click();
  const ready=async()=>{
    await page.frameLocator('#practice iframe').locator('flutter-view').waitFor({timeout:25000});
    await page.frameLocator('#practice iframe').locator('#load').waitFor({state:'detached',timeout:25000});
    await page.waitForTimeout(1300);
  };
  await ready();
  await sim.locator('select').selectOption({label:'Abono a deuda'});
  await sim.locator('#practice-debt',{hasText:'$1,000.00'}).waitFor();
  await fits();
  await sim.locator('select').selectOption({index:0});
  await fits();
  if(width>=1200){
    const frame=sim.locator('iframe');
    const {x,y,width:w,height:h}=await frame.boundingBox();
    const scale=await frame.evaluate(f=>f.getBoundingClientRect().width/f.offsetWidth);
    await page.mouse.click(x+w/2+37*scale,y+h/2+86*scale);
    const wait=()=>page.waitForTimeout(580);
    await wait();
    for(const code of ['7504','7504']){
      await page.keyboard.type(code,{delay:45});await page.keyboard.press('Enter');await wait();
    }
    await page.keyboard.press('F12');await wait();
    await page.keyboard.press('F1');
    await page.locator('#practice-total',{hasText:'9 productos · 1 venta'}).waitFor();
    await page.waitForTimeout(1100);
    await page.keyboard.press('Escape');await wait();
    await page.keyboard.press('F2');await page.waitForTimeout(1300);
    assert.equal(await page.locator('#practice-total').innerText(),'9 productos · 1 venta');
    page.once('dialog',d=>d.accept());
    await page.click('#reset-pos');
    await ready();
    assert.equal(await page.locator('#practice-total').innerText(),'9 productos · 0 ventas');
  }
  await page.locator('a[href="#practica-codigos"]').first().click();
  await page.locator('.practice-codes:not(#debt-example)').waitFor();
  assert.equal(await sim.locator('select option:checked').innerText(),'Asociación de códigos');
  const codes=await sim.locator('button[data-code]').allTextContents();
  assert.deepEqual(codes,['2000000000015','2000000000022','2000000000039']);
  assert.equal(await page.locator('#cola-stock').innerText(),'24 en existencia');
  await fits();
  if(width>=1200){
    await page.waitForTimeout(650);
    const frame=sim.locator('iframe');
    const {x,y,width:w,height:h}=await frame.boundingBox();
    const scale=await frame.evaluate(f=>f.getBoundingClientRect().width/f.offsetWidth);
    await page.mouse.click(x+w/2+37*scale,y+h/2+86*scale);
    await page.waitForTimeout(650);
    for(const code of ['1',...codes]){
      await page.keyboard.type(code,{delay:22});
      await page.keyboard.press('Enter');
      await page.waitForTimeout(470);
    }
    assert.equal(await page.locator('#cola-stock').innerText(),'24 en existencia');
    await page.keyboard.press('F12');await page.waitForTimeout(640);
    await page.keyboard.press('F1');
    await page.locator('#cola-stock',{hasText:'20 en existencia'}).waitFor();
    assert.equal(await page.locator('#practice-total').innerText(),'9 productos · 1 venta');
    await page.waitForTimeout(1050);
    await page.keyboard.press('Escape');await page.waitForTimeout(400);
    await page.keyboard.press('F2');await page.waitForTimeout(1200);
    assert.equal(await page.locator('#cola-stock').innerText(),'20 en existencia');
    assert.equal(await page.locator('#practice-total').innerText(),'9 productos · 1 venta');
  }
  await page.click('#expand-pos');await fits();
  await page.click('#expand-pos');await fits();
  await page.goto(base+'manuales/pos.html');
  const links=page.locator('.manual-sidebar nav a');
  assert.equal(await links.count(),45);
  await page.fill('#topic-filter','códigos personalizados');
  assert.equal(await page.locator('.manual-sidebar nav a:visible').first().getAttribute('href'),'#codigos');
  assert.match(await page.locator('#buscar').innerText(),/stock/);
  await page.fill('#topic-filter','bascula CH340');
  assert.equal(await page.locator('.manual-sidebar nav a:visible').count(),1);
  await page.locator('.manual-sidebar nav a:visible').click();
  assert.equal(new URL(page.url()).hash,'#bascula');
  await fits();
}

async function checkClips(page) {
  await page.goto(base+'tenkai-pos-landing.html#videos');
  const clips=page.locator('#videos video');
  assert.equal(await clips.count(),6);
  for(const video of await clips.all()){
    const info=await video.evaluate(async video=>{
      video.muted=true;
      await video.play();
      await new Promise(r=>setTimeout(r,300));
      video.pause();
      const played=video.currentTime;
      await new Promise((resolve,reject)=>{
        video.addEventListener('seeked',resolve,{once:true});
        video.currentTime=video.duration-0.5;
        setTimeout(()=>reject(Error('Seek timeout '+video.src)),5000);
      });
      return {played,at:video.currentTime,length:video.duration,width:video.videoWidth};
    });
    assert(info.width===1280 && info.played>0 && info.length>=14 && info.at>info.length-1,JSON.stringify(info));
  }
}

async function checkCalculator(page) {
  const resources=[];
  page.on('response',r=>{if(r.ok())resources.push(r.url())});
  await page.goto(base+'tenkai-calculator-3d.html');
  await page.locator('a[href*="calculator3d-web"]').first().click();
  await page.waitForSelector('flutter-view');
  const folder=new URL('./',page.url()).href;
  assert.equal(await page.evaluate(()=>document.baseURI),folder);
  await page.waitForSelector('flutter-view flt-glass-pane, flutter-view flt-scene-host, flutter-view canvas',{state:'attached'});
  for(const name of ['flutter_bootstrap.js','main.dart.js','/canvaskit.wasm','assets/fonts/Roboto-Regular.ttf']){
    assert(resources.some(url=>url.startsWith(folder)&&url.endsWith(name)),name+' missing from '+JSON.stringify(resources.filter(url=>url.startsWith(folder))));
  }
}

(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await b.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const width of [1366,390,320])await exercise(page,width);
  console.log('Practice and guide PASS');
  await checkClips(page);
  console.log('6 clips and seeking PASS');
  await checkCalculator(page);
  // Check the same export under a GitHub Pages project prefix as well.
  if(base==='http://127.0.0.1:4173/'){
    const nested=await b.newPage({serviceWorkers:'block'});
    const prefix=base+'tenkai-tenshi-web/';
    await nested.route(prefix+'**',async route=>{
      const url=base+route.request().url().slice(prefix.length);
      await route.fulfill({response:await nested.request.get(url)});
    });
    await nested.goto(prefix+'apps/calculator3d-web/index.html');
    await nested.waitForSelector('flutter-view',{timeout:12000});
    assert.equal(await nested.evaluate(()=>document.baseURI),prefix+'apps/calculator3d-web/');
  }
  assert.deepEqual(errors,[]);
  console.log('Calculator startup and local assets PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
