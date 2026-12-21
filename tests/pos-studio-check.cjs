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
  const input = name => sim.locator('[name="'+name+'"]');
  const tab = name => sim.locator('nav [data-action="'+name+'"]').click();
  const button = name => sim.locator('[data-action="'+name+'"]').click();
  const submit = () => sim.locator('button[type=submit]').click();
  const expectText = async (q,value) => assert((await sim.locator(q).innerText()).includes(value),q+' should contain '+value);
  const fits = async () => assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);

  await tab('sale');
  await expectText('h3','Primero abre el turno');
  await tab('open');
  await submit();
  await tab('add');
  await input('code').fill('7501');
  await submit();
  await expectText('[role=status]','ya existe');
  await input('code').fill('8100');
  await submit();
  await expectText('#estimate','10 pz');
  await input('amount').fill('3.5');
  await submit();
  await expectText('[role=status]','piezas enteras');
  await input('amount').fill('10');
  await submit();
  await expectText('.sim-history','+10 pz');
  await fits();
  await tab('sale');
  await input('query').fill('8100');
  await input('query').press('Enter');
  await expectText('.sim-total','$32.00');
  await button('checkout');
  await input('paid').fill('20');
  await submit();
  await expectText('#change','Faltan $12.00');
  await input('paid').fill('50');
  await expectText('#change','Cambio $18.00');
  await submit();
  await expectText('.sim-kpis','$332.00');
  await expectText('.sim-ticket-top','Pagado');
  await fits();
  await sim.locator('.sim-actions [data-action=review]').click();
  await expectText('.sim-main','9 pz');
  await input('price').fill('34,50');
  await submit();
  await tab('sale');
  await expectText('.sim-list','$34.50');
  for(let n=0;n<2;n++) await sim.locator('[data-item="2"]').click();
  assert.equal(await sim.locator('.sim-line').count(),1);
  await expectText('.sim-line','1 kg');
  await input('query').press('F12');
  await input('paid').press('Escape');
  await expectText('.sim-total','$32.00');
  await button('checkout');
  await input('method').selectOption('card');
  await submit();
  await tab('open');
  assert.deepEqual(await sim.locator('.sim-kpis b').allTextContents(),['$64.00','$32.00','$332.00']);
  await button('reset');
  await submit();
  assert.equal(await sim.locator('[data-item]').count(),3);
  await fits();
  await page.goto(base+'manuales/pos.html');
  const links=page.locator('.manual-sidebar nav a');
  assert.equal(await links.count(),45);
  await page.fill('#topic-filter','bascula CH340');
  assert.equal(await page.locator('.manual-sidebar nav a:visible').count(),1);
  await page.locator('.manual-sidebar nav a:visible').click();
  assert.equal(new URL(page.url()).hash,'#bascula');
  await fits();
}

async function checkClips(page) {
  await page.goto(base+'tenkai-pos-landing.html#videos');
  const clips=page.locator('#videos video');
  assert.equal(await clips.count(),4);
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
  console.log('4 clips and seeking PASS');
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
