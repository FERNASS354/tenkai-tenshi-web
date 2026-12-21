// Exercise the compiled practice app with a fixed cashier viewport.
const {chromium}=require(process.env.TENKAI_PLAYWRIGHT_PATH || require('node:path').join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const assert=require('node:assert/strict');
const base=process.env.TENKAI_SITE_URL || 'http://127.0.0.1:4173/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:768}});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',r=>{
      if(r.status()>=400 && r.url().includes('/apps/pos-demo/')) errors.push(r.url());
    });
    const path=base+'test-practice-credit';
    await page.route(path,route=>route.fulfill({contentType:'text/html',body:`<!doctype html>
      <style>body {margin:0} iframe {border:none;display:block;width:1280px;height:768px}</style>
      <script>window.addEventListener('message',e=>{
        if(e.origin===location.origin && e.data?.type==='pos-practice') window.totals=e.data;
      });</script><iframe src="apps/pos-demo/"></iframe>`}));
    await page.goto(path);
    const wait=(ms=520)=>page.waitForTimeout(ms);
    const click=async(x,y)=>{await page.mouse.click(x,y);await wait()};
    const key=async k=>{await page.keyboard.press(k);await wait()};
    const type=async code=>{await page.keyboard.type(code,{delay:50});await wait()};
    const expectTotals=async(sales,debt,stock)=>{
      await page.waitForFunction(([s,d,c])=>window.totals?.sales===s &&
        window.totals.debt===d && window.totals.colaStock===c,[sales,debt,stock],{timeout:6500});
      await wait();
    };
    await expectTotals(0,100000,24);
    await page.frameLocator('iframe').locator('#load').waitFor({state:'detached'});
    await wait(1650);
    await click(677,470);
    await click(342,27); // Clientes
    await click(1050,78); // Membresías
    await click(1180,717);
    await type('Mensual');
    await click(623,366);
    await type('150');
    await click(735,519);
    await expectTotals(0,100000,24);
    const selectPlan=async()=>{
      await click(1166,200);
      await click(624,405);
      await click(618,406); // Ana
    };
    await selectPlan();
    await click(650,630); // Cancelar
    await expectTotals(0,100000,24);
    await selectPlan();
    await expectTotals(0,100000,24);
    await page.mouse.dblclick(779,630,{delay:20});
    await expectTotals(1,100000,24);
    await click(654,483); // Listo
    await click(207,78);
    await expectTotals(1,100000,24);
    assert.deepEqual(errors,[]);
    console.log('Una renovación tras cancelar el primer intento y pulsar dos veces. Se conservan el inventario y la deuda.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
