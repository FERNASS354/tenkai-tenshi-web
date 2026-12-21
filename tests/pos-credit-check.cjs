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
    await type('1');await key('Enter');await key('F12');await key('ArrowLeft');
    await click(441,242);await click(170,292);
    await key('F2');
    await expectTotals(1,104000,23);
    await key('Shift+F7');await click(592,366);await click(592,366);
    await click(562,382);await type('700');
    await click(781,532);
    await expectTotals(1,104000,23);
    await click(769,478);
    await expectTotals(1,34000,23);
    await click(687,485);await wait(1200);
    await expectTotals(1,34000,23);
    await key('Escape');
    await type('7501');await key('Enter');await key('F12');
    await key('ArrowRight');await key('ArrowRight');
    await type('40');await key('Enter');await type('20');await key('Enter');
    await type('1');await key('F2');
    await expectTotals(2,34000,23);
    assert.deepEqual(errors,[]);
    console.log('Crédito +$40, abono -$700 y comprobante sin otra venta. Saldo $340, 23 unidades. Pago mixto aparte.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
