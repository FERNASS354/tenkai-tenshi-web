// Usage: node tools/record-pos.cjs <practice screenshot folder> with FFMPEG_PATH set.
// Each step is a 1280 × 768 screenshot of the isolated practice app.
const fs=require('node:fs'), path=require('node:path');
const { chromium }= require(process.env.PLAYWRIGHT_MODULE || path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const {execFileSync}=require('node:child_process');
const ffmpeg=process.env.FFMPEG_PATH || 'ffmpeg';
const out=path.join(__dirname,'../assets/pos-media');

const captures=path.resolve(process.argv[2]);
const clips={
 codigos:['Asociar códigos',[
 ['modcola','En Gestión, abre Modificar (F6). Busca la ficha con 1 y Enter.',401,83],
 ['gest1','Confirma la presentación y revisa los códigos existentes.',226,309],
 ['elegir','Elige UPC anterior para conservar el código principal.',895,282],
 ['add77','Escribe un número libre, como 77, y pulsa +.',1236,229],
 ['done77','El 77 ya aparece junto a los otros códigos de la botella.',94,175],
 ['sale77','Vuelve a Ventas. Teclea 77 y Enter para agregar una pieza.',137,307]]],
 buscador:['Buscador inteligente',[
 ['buscar1','Escribe Coca. Revisa precio y existencia antes de vender.',406,313],
 ['uno1','Con 1 y Enter agregas una botella de 2.5 litros.',1132,309],
 ['todos1','Usa también los tres códigos de barras. Se juntan 4 piezas.',1119,308],
 ['ticket1','Cobra con F12 y F1. El ticket suma $160 por las 4 botellas.',732,414],
 ['stock1','Busca Coca otra vez. Quedan 20 de las 24 piezas.',427,315],
 ['salidacola','En Gestión, abre Kardex (F8) y busca 1 para ver la salida.',170,481]]],
 inicio:['Promociones',[
 ['inicial','En Ventas escribe 7504 y pulsa Enter.',158,228],
 ['uno','La lechuga cuesta $18. Vuelve a capturar 7504.',1098,304],
 ['promoauto','Al llegar a dos, el POS aplica 2 por $30.',117,323],
 ['bolsa','Teclea 7505 para agregar la bolsita de tortillas de $10.',173,368],
 ['arroz','Agrega dos arroces con 7507 y pulsa Promociones.',980,90],
 ['manual','La oferta manual baja el arroz de $64 a $55.',142,436]]],
 producto:['Crear un artículo',[
 ['manage','Abre Gestión y selecciona Crear (F5).',253,84],
 ['rapida','Elige Captura rápida para registrar lo esencial.',335,156],
 ['nombre6','Introduce el código 7510 y el nombre del producto.',202,324],
 ['alta6','Captura el costo y revisa el precio de venta.',817,408],
 ['alta6','Comprueba los datos y pulsa Guardar producto.',550,587],
 ['saved6','El registro ya está listo para recibir mercancía.',116,734]]],
 entrada:['Inventario',[
 ['manage','Abre la pestaña Inventario en Gestión.',164,84],
 ['busca6','Busca la miel con el código 7510 y pulsa Enter.',190,162],
 ['inv6','Selecciona Agregar. La existencia inicial es cero.',532,224],
 ['entrada6','Recibiste diez piezas. Escribe 10 en Agregar.',524,304],
 ['entrada6','Revisa el costo y confirma con Aplicar.',765,615],
 ['kardex6','Busca 7510 en Kardex y comprueba la entrada.',210,512]]],
 venta:['Cobro y ticket',[
 ['manual','Comprueba el total y pulsa Cobrar (F12).',1165,723],
 ['pago','Selecciona Efectivo para cobrar los $95.',68,145],
 ['cambio','Recibes $150. El cambio es de $55.',120,267],
 ['cambio','Pulsa F1 para cerrar e imprimir el ticket.',965,720],
 ['ticket','La impresora virtual muestra el folio y el ahorro.',643,348],
 ['historial','Consulta la venta o imprime una copia desde F3.',797,297]]]
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 for (const [name,[title,steps]] of Object.entries(clips)){
  if(process.argv.length>3 && !process.argv.slice(3).includes(name))continue;
  const frames=[];
  for(const [i,[shot,caption,x,y]] of steps.entries()){
   const data=fs.readFileSync(path.join(captures,shot+'.png')).toString('base64');
   await page.setContent('<style>body{margin:0;background:#101c2e;color:white;font:22px Arial}main{position:relative;width:1080px;margin:auto}img{width:1080px;height:648px;display:block}i{position:absolute;width:38px;height:38px;border:3px solid #ffd672;box-shadow:0 0 0 5px #0a142092;border-radius:50%;transform:translate(-50%,-50%)}footer{display:flex;gap:23px;align-items:center;height:72px;margin:0 58px}b{font-size:19px;color:#90cdff}span{margin-left:auto;color:#90cdff}</style><main><img src="data:image/png;base64,'+data+'"><i style="left:'+x/12.8+'%;top:'+y/7.68+'%"></i></main><footer><b>'+title+'</b>'+caption+'<span>0'+(i+1)+' / 06</span></footer>');
   await page.locator('img').evaluate(img=>img.decode());
   frames.push(await page.screenshot());
   if(i===3)await page.screenshot({type:'jpeg',quality:94,path:path.join(out,name+'.jpg')});
  }
  execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','1/4','-vcodec','png','-i','pipe:0','-vf','fps=24,format=yuv420p','-c:v','libx264','-threads','3','-preset','fast','-crf','16','-movflags','+faststart',path.join(out,name+'.mp4')],{input:Buffer.concat(frames),windowsHide:true});
  console.log(name,frames.length);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
