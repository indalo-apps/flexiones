// © 2026 Carlos Moreno Otto. Pruebas de Flexiones: node tests/prueba.js (necesita playwright y axe-core)
const {chromium}=require("playwright"),fs=require("fs"),http=require("http"),path=require("path"),cp=require("child_process");
const R=path.join(__dirname,".."),AXE=fs.readFileSync(require.resolve("axe-core"),"utf8"),CAP=process.env.CAPTURAS;
const T={".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".woff2":"font/woff2",".json":"application/json",".webmanifest":"application/manifest+json"};
let ver=null,bien=0,mal=0;const ok=(c,t)=>{c?bien++:(mal++,console.log("✗ "+t))};
const PLAN=["2-3-4-3-2","3-4-4-3-2","4-4-3-5-4","5-6-6-4-4","7-6-6-5-3","8-8-6-7-6","10-6-10-8-6","12-8-8-10-8","14-10-14-8-8","20","16-12-14-10-10","16-16-12-11-10","18-16-12-12-10","20-16-14-12-12","22-12-18-12-12","24-20-16-12-8","26-20-14-12-10","28-22-14-12-10","28-22-14-12-12","30-20-20-10-10","32-22-18-14-12","34-24-18-14-12","35-25-20-15-12","36-26-20-16-12","40","38-28-22-16-14","40-28-22-18-14","42-30-24-18-14","44-30-24-18-16","45","45-32-24-20-16","46-34-26-20-16","48-34-26-20-16","40-30-20-15-10","50"];
(async()=>{
 ok(cp.spawnSync("node",[path.join(R,"herramientas/sellar.js"),"--comprobar"]).status===0,"sellado al día");
 const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split("?")[0]);if(f.endsWith("/"))f+="index.html";const a=path.join(R,f);if(ver&&f==="/version.json"){r.end(JSON.stringify({version:ver}));return}if(!fs.existsSync(a)){r.statusCode=404;r.end();return}
   let c=fs.readFileSync(a);r.setHeader("content-type",T[path.extname(a)]||"text/plain");if(ver&&f==="/index.html")c=c.toString().replace(/(app-version" content=")[^"]+/,"$1"+ver);r.end(c)}).listen(0);
 const U=`http://localhost:${srv.address().port}/`,b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 const errs=[];const nueva=async(o={})=>{const x=await b.newContext({viewport:{width:390,height:844},locale:"es-ES",reducedMotion:"reduce",...o}),p=await x.newPage();p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load|ERR_/.test(m.text()))errs.push(m.text())});await p.clock.install();await p.goto(U);return p};
 const A=(p,a)=>p.click(`[data-a="${a}"]`),espera=p=>p.clock.runFor(600),txt=(p,s)=>p.innerText(s),foto=async(p,n)=>{if(CAP)await p.screenshot({path:`${CAP}/${n}.png`})};
 const axe=async(p,n)=>{await p.evaluate(AXE);const r=await p.evaluate(()=>axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa","best-practice"]}));r.violations.forEach(v=>console.log("  axe",n,v.id,v.nodes.slice(0,3).map(x=>x.target+" "+x.failureSummary).join(" | ")));ok(!r.violations.length,"axe "+n);
   const mide=await p.evaluate(()=>({ancho:document.documentElement.scrollWidth<=innerWidth&&(!document.querySelector(".ses")||document.querySelector("#sesion").scrollWidth<=innerWidth),peq:[...document.querySelectorAll("button,a.btn")].filter(e=>e.offsetParent&&!e.closest("[inert]")).filter(e=>{const r=e.getBoundingClientRect();return r.width<43.5||r.height<43.5}).map(e=>e.outerHTML.slice(0,80))}));ok(mide.ancho,"sin desplazamiento lateral "+n);ok(!mide.peq.length,"44 px "+n+" "+mide.peq)};
 let p=await nueva();
 // Plan exacto
 await p.click('[data-tab="plan"]');ok(JSON.stringify(await p.$$eval(".dia .s",e=>e.map(x=>x.textContent)))===JSON.stringify(PLAN),"los 35 días");await foto(p,"plan");
 // Aspecto y accesibilidad
 for(const th of ["light","dark"])for(const t of ["hoy","plan","progreso","ajustes"]){await p.click('[data-tab="ajustes"]');await p.click(`[data-pref="theme"][data-v="${th}"]`);await p.click(`[data-tab="${t}"]`);await axe(p,t+" "+th);if(t!=="plan")await foto(p,t+"-"+th)}
 // Sesión entera
 await p.click('[data-tab="hoy"]');await A(p,"empezar");await espera(p);await axe(p,"serie");await foto(p,"serie");
 await A(p,"cuenta");ok(await txt(p,".disco b")==="1","contar tocando");await A(p,"cuenta");ok(await p.$("#seg"),"al llegar a 0 empieza el descanso");
 await A(p,"ya");ok(await p.$("#seg"),"un segundo toque inmediato no se salta el descanso");
 ok(/^(1:00|0:59)$/.test(await txt(p,"#seg")),"descanso de 1:00");await p.clock.runFor(20000);await axe(p,"descanso");await foto(p,"descanso");
 await A(p,"mas15");ok(/^0:5[3-5]$/.test(await txt(p,"#seg")),"+15 s: "+await txt(p,"#seg"));
 await p.clock.runFor(56000);ok(await txt(p,".disco b")==="3","al acabar el descanso llega la serie 2");await espera(p);
 // A medias: salir, recargar y seguir
 await A(p,"hecha");await p.click('[data-aj="1"][data-d="-1"]');await A(p,"salir");await p.reload();ok(/a medias/.test(await txt(p,"#app")),"se guarda a medias");await axe(p,"a medias");
 await A(p,"seguir");await espera(p);await A(p,"ya");await espera(p);ok(/Serie 3 de 5/.test(await txt(p,"#sesion")),"sigue por la serie 3");
 // Atrás del móvil no pierde nada
 await p.goBack();ok(await p.isHidden("#sesion"),"atrás sale de la sesión");await A(p,"seguir");await espera(p);
 await A(p,"cuenta");ok(/Terminar con 1/.test(await txt(p,'[data-a="hecha"]')),"terminar antes");await A(p,"hecha");await espera(p);await A(p,"ya");await espera(p);await A(p,"hecha");await espera(p);await A(p,"ya");await espera(p);await A(p,"hecha");await espera(p);
 ok(await p.isChecked('[value="repite"]'),"si falta algo propone repetir");for(let i=0;i<3;i++)await p.click('[data-aj="2"][data-d="1"]');await p.click('[data-aj="1"][data-d="1"]');
 ok(await p.isChecked('[value="sigue"]')&&/completado/.test(await txt(p,"#fin-t")),"si está todo propone seguir");await axe(p,"fin");await foto(p,"fin");
 await A(p,"guardar");ok(/Día 2 de 35/.test(await txt(p,"h1"))&&/ya has entrenado/.test(await txt(p,"#app")),"pasa al día 2");
 let s=await p.evaluate(()=>JSON.parse(localStorage["flexiones.v1"]));ok(s.log.length===1&&s.log[0].hechas.join()==="2,3,4,3,2","registro guardado");
 // Editar
 await p.click('[data-tab="plan"]');await p.click('[data-dia="2"]');await axe(p,"hoja día");await p.fill("#ed-dia","4-x");await p.click("[data-guarda-dia]");ok(/solo números/.test(await txt(p,"#ed-mal")),"serie mal escrita avisa");await p.fill("#ed-dia","5, 5 5");await p.click("[data-guarda-dia]");ok(/5-5-5/.test(await txt(p,'[data-dia="2"]')),"día editado");
 await A(p,"editar");await axe(p,"hoja plan");await p.fill("#ed-plan","* 1-2\nhola\n3");await A(p,"guarda-plan");ok(/línea 2/.test(await txt(p,"#ed-mal")),"dice la línea mala");await p.fill("#ed-plan","* 1-2\n\n3");await A(p,"guarda-plan");ok((await p.$$(".dia")).length===2,"plan nuevo de 2 días");
 // Último día: plan terminado
 await p.click('[data-tab="hoy"]');await A(p,"empezar");await espera(p);await A(p,"hecha");await espera(p);await A(p,"guardar");ok(/Plan terminado/.test(await txt(p,"h1")),"plan terminado");await axe(p,"terminado");
 await A(p,"editar");await A(p,"original");await A(p,"guarda-plan");await p.click('[data-tab="plan"]');ok(JSON.stringify(await p.$$eval(".dia .s",e=>e.map(x=>x.textContent)))===JSON.stringify(PLAN),"plan original");
 // Progreso, copia y restaurar
 await p.click('[data-tab="progreso"]');ok(/17/.test(await txt(p,".cifras")),"total 17");await axe(p,"progreso con datos");
 await p.click('[data-tab="ajustes"]');const [d]=await Promise.all([p.waitForEvent("download"),A(p,"copia")]);const copia=fs.readFileSync(await d.path());
 await A(p,"borrar-todo");await A(p,"si");ok((await p.evaluate(()=>JSON.parse(localStorage["flexiones.v1"]).log.length))===0,"borrar todo");
 await p.setInputFiles("#arch",{name:"a.json",mimeType:"application/json",buffer:Buffer.from('{"x":1}')});await p.waitForFunction(()=>/no es una copia/.test(document.querySelector("#toast").textContent));ok(true,"archivo ajeno");
 await p.setInputFiles("#arch",{name:"c.json",mimeType:"application/json",buffer:copia});await A(p,"si");ok((await p.evaluate(()=>JSON.parse(localStorage["flexiones.v1"]).log.length))===2,"copia restaurada");
 await p.click('[data-tab="progreso"]');await p.click("[data-borra]");await A(p,"si");ok((await p.$$(".reg")).length===1,"borrar un registro");
 // Datos dañados
 await p.evaluate(()=>{localStorage["flexiones.v1"]='{"plan":[["<img>"],[0],5],"dia":-3,"log":[{"t":"x"},7]}';localStorage["flexiones.v1.curso"]='{"plan":[2],"hechas":[2],"fase":"serie"}'});await p.reload();ok(/Día 1 de 35/.test(await txt(p,"h1")),"datos dañados no rompen");
 // Paso de la 1.0 a la 1.1: se amplía el plan sin tocar, una sola vez, y no el cambiado
 const pon=(o)=>p.evaluate(o=>{localStorage["flexiones.v1"]=JSON.stringify(o)},o),n20=PLAN.slice(0,20).map(x=>x.split("-").map(Number));
 await pon({plan:n20,dia:20,log:[{t:1,dia:20,plan:n20[19],hechas:n20[19]}]});await p.reload();ok(/Día 21 de 35/.test(await txt(p,"h1")),"de 20 a 35 días y sigue en el 21");ok(/Te faltan 20/.test(await txt(p,"#app")),"faltan 20");
 await pon({v:2,plan:n20,dia:3,log:[]});await p.reload();ok(/Día 4 de 20/.test(await txt(p,"h1")),"si se acorta a propósito, se respeta");await pon({plan:[[1],[2]],dia:1,log:[]});await p.reload();ok(/Día 2 de 2/.test(await txt(p,"h1")),"plan propio intacto");
 // Prueba de máximo
 await A(p,"prueba");await espera(p);await axe(p,"prueba");for(let i=0;i<3;i++)await A(p,"sube");await foto(p,"prueba");await A(p,"salir");await p.reload();ok(/Llevas 3 flexiones/.test(await txt(p,"#app")),"prueba a medias");await A(p,"seguir");await espera(p);await A(p,"acaba");await espera(p);await axe(p,"fin prueba");
 ok(await p.inputValue("#num")==="3","lleva la cuenta");await p.fill("#num","");await A(p,"guardar");ok(/Escribe un número/.test(await txt(p,"#num-mal")),"pide un número");await p.fill("#num","50");await A(p,"guardar");
 ok(/Día 2 de 2/.test(await txt(p,"h1"))&&/Conseguida/.test(await txt(p,"#app")),"50: meta conseguida y el día no avanza");await foto(p,"meta");await p.click('[data-tab="progreso"]');ok(/Prueba/.test(await txt(p,".reg")),"la prueba sale en el registro");await axe(p,"progreso con prueba");
 await p.evaluate(()=>localStorage.removeItem("flexiones.v1"));await p.reload();
 // Sin conexión y actualización
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForFunction(()=>navigator.serviceWorker.controller);await p.context().setOffline(true);await p.reload();ok(/Día 1/.test(await txt(p,"h1")),"sin conexión");await p.context().setOffline(false);
 await A(p,"empezar");await espera(p);ver="9.9";await p.clock.runFor(95000);await p.waitForTimeout(300);await p.clock.runFor(4000);ok(await p.isVisible("#sesion"),"no se actualiza en mitad de la sesión");
 await A(p,"salir");await p.clock.runFor(4500);await p.waitForFunction(()=>document.querySelector('meta[name="app-version"]').content==="9.9",null,{timeout:8000}).then(()=>ok(true),()=>ok(false,"se actualiza al salir"));ver=null;
 await p.context().close();
 // iPhone pequeño, letra muy grande, horizontal, series largas
 p=await nueva({viewport:{width:375,height:667},isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1"});
 ok(/Instálala/.test(await txt(p,"#app")),"aviso de instalar");await foto(p,"iphone");await p.click("#ib-how");ok(/iOS 27/.test(await txt(p,"#sheet"))&&/tres rayas/.test(await txt(p,"#sheet")),"ayuda iOS 27");await axe(p,"instalar");await p.click(".xbtn");await p.click("#ib-x");
 const cabe=()=>p.evaluate(()=>{const s=document.querySelector("#sesion");return s.scrollHeight<=s.clientHeight+1});
 await A(p,"empezar");await espera(p);ok(await cabe(),"la serie cabe sin bajar");await A(p,"hecha");await espera(p);ok(await cabe(),"el descanso cabe sin bajar");await foto(p,"iphone-descanso");await A(p,"salir");
 await p.click('[data-tab="ajustes"]');await p.click('[data-pref="fs"][data-v="xl"]');await axe(p,"ajustes xl");for(const t of ["hoy","plan"]){await p.click(`[data-tab="${t}"]`);await axe(p,t+" xl")}await p.click('[data-tab="hoy"]');await A(p,"seguir");await axe(p,"descanso xl");await foto(p,"iphone-xl");await espera(p);await A(p,"ya");await axe(p,"serie xl");
 await p.setViewportSize({width:667,height:375});await axe(p,"horizontal");ok(await cabe(),"en horizontal cabe sin bajar");await foto(p,"horizontal");await p.context().close();
 ok(!errs.length,"sin errores: "+errs);console.log(`${bien} correctas, ${mal} mal`);await b.close();srv.close();process.exit(mal?1:0)})().catch(e=>{console.error(e);process.exit(1)});
