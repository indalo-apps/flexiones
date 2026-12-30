// Flexiones · lógica. © 2026 Carlos Moreno Otto. Todos los derechos reservados.
"use strict";
const VERSION=document.querySelector('meta[name="app-version"]').content;
const REPO="https://github.com/indalo-apps/flexiones";
const NOVEDADES=[["1.1",["🎯 La meta: 50 flexiones seguidas, con lo que te falta siempre a la vista.","📈 El plan sigue del día 21 al 35, hasta una serie de 50. Tus 20 días no cambian.","💥 Prueba de máximo: cuenta cuántas haces sin parar."]],["1.0",["💪 Primera versión: plan de 20 días, cuenta de flexiones, descansos con aviso, progreso y plan editable."]]];
const PLAN0=`2-3-4-3-2
3-4-4-3-2
4-4-3-5-4
5-6-6-4-4
7-6-6-5-3
8-8-6-7-6
10-6-10-8-6
12-8-8-10-8
14-10-14-8-8
20
16-12-14-10-10
16-16-12-11-10
18-16-12-12-10
20-16-14-12-12
22-12-18-12-12
24-20-16-12-8
26-20-14-12-10
28-22-14-12-10
28-22-14-12-12
30-20-20-10-10
32-22-18-14-12
34-24-18-14-12
35-25-20-15-12
36-26-20-16-12
40
38-28-22-16-14
40-28-22-18-14
42-30-24-18-14
44-30-24-18-16
45
45-32-24-20-16
46-34-26-20-16
48-34-26-20-16
40-30-20-15-10
50`;
const META=50,PROPIOS=20; // los 20 primeros días son de Carlos; los demás, la ampliación hasta 50
const AVISO="Esta app es una ayuda para llevar la cuenta y puede contener errores. No es consejo médico. Si tienes una lesión, un problema de corazón o llevas mucho sin hacer ejercicio, consulta antes con tu médico. Para si notas dolor, mareo o presión en el pecho.";

/* ===================== DATOS ===================== */
const KEY="flexiones.v1";
let guardaOk=true;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){guardaOk=false;const a=document.getElementById("aviso-guardado");if(a)a.hidden=false;return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}};
const ent=(v,min,max,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.min(max,Math.max(min,v)):d};
const lista=a=>Array.isArray(a)&&a.length&&a.length<=20&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=999)?a.slice():null;
const serieOK=a=>{const l=lista(a);return l&&l.every(n=>n>0)?l:null};
// Lee un plan escrito: un día por línea; vale con guiones, comas o espacios y con viñeta delante
function leeLinea(t){const s=t.trim().replace(/^[*•]\s*/,"");if(!s||!/^\d+([\s,.;–—-]+\d+)*$/.test(s))return null;return serieOK(s.match(/\d+/g).map(Number))}
function leePlan(t){const plan=[],mal=[];t.split(/\n/).forEach((l,i)=>{if(!l.trim())return;const s=leeLinea(l);s?plan.push(s):mal.push(i+1)});return {plan,mal}}
const planBase=()=>leePlan(PLAN0).plan;
function normaliza(o){o=o&&typeof o==="object"?o:{};
  const p=(Array.isArray(o.plan)?o.plan:[]).map(serieOK).filter(Boolean).slice(0,200),b=planBase();let plan=p.length?p:b;
  // Lo guardado con la 1.0 (sin «v»): si el plan es el de 20 días sin cambios, se amplía una sola vez
  if(!o.v&&JSON.stringify(plan)===JSON.stringify(b.slice(0,PROPIOS)))plan=b;
  const log=(Array.isArray(o.log)?o.log:[]).map(r=>{const h=r&&lista(r.hechas),q=r&&serieOK(r.plan);return h&&q&&Number.isFinite(r.t)?{t:r.t,dia:ent(r.dia,1,200,1),plan:q,hechas:h,...(r.prueba===true?{prueba:true}:{})}:null}).filter(Boolean).sort((a,b)=>a.t-b.t);
  return {v:2,plan,dia:ent(o.dia,0,plan.length,0),log}}
let S=normaliza(store.get(KEY,null));
const PREF0={theme:"auto",fs:"m",descanso:60,sonido:true,vibra:true};
let PREF=Object.assign({},PREF0,store.get(KEY+".pref",{}));PREF.descanso=ent(PREF.descanso,10,600,60);
const guarda=()=>store.set(KEY,S),guardaPref=()=>store.set(KEY+".pref",PREF);
// C: entrenamiento en curso; se guarda a cada paso para poder seguirlo si se cierra la app
function leeCurso(){const c=store.get(KEY+".curso",null),p=c&&serieOK(c.plan);if(!p||!["serie","descanso","fin","prueba"].includes(c.fase))return null;
  if(c.prueba===true)return c.fase==="prueba"||c.fase==="fin"?{prueba:true,dia:ent(c.dia,1,200,1),plan:[META],hechas:c.fase==="fin"?[ent(c.hechas&&c.hechas[0],0,999,0)]:[],fase:c.fase,cuenta:ent(c.cuenta,0,999,0),hasta:0,total:60,sig:""}:null;
  if(c.fase==="prueba")return null;
  const h=(Array.isArray(c.hechas)?c.hechas:[]).slice(0,p.length).map(n=>ent(n,0,999,0));
  if(c.fase==="fin"?h.length!==p.length:h.length>=p.length)return null;if(c.fase==="descanso"&&!h.length)return null;
  return {dia:ent(c.dia,1,200,1),plan:p,hechas:h,fase:c.fase,cuenta:c.fase==="serie"?ent(c.cuenta,0,p[h.length]-1,0):0,hasta:+c.hasta||0,total:ent(c.total,1,3600,60),sig:c.sig==="sigue"||c.sig==="repite"?c.sig:""}}
let C=leeCurso(),enSesion=false;
const guardaC=()=>C?store.set(KEY+".curso",C):store.del(KEY+".curso");

/* ===================== UTILIDADES ===================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const suma=a=>a.reduce((x,y)=>x+y,0);
const nf=n=>n.toLocaleString("es-ES");
const flex=n=>`${nf(n)} ${n===1?"flexión":"flexiones"}`;
const ser=n=>n===1?"1 serie":n+" series";
const mmss=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const ini=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d};
const haceDias=t=>Math.round((ini(Date.now())-ini(t))/864e5);
const cuando=t=>{const d=haceDias(t);return d<=0?"hoy":d===1?"ayer":`hace ${d} días`};
const fecha=t=>new Date(t).toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short",year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:"numeric"});
function verCmp(a,b){const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0?1:-1}return 0}
let toastT;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),3200)}
const di=t=>{const v=$("#voz");v.textContent="";setTimeout(()=>{v.textContent=t},60)};
const mqD=matchMedia("(prefers-color-scheme: dark)");
const FS={s:.92,m:1,l:1.12,xl:1.25};
function aspecto(){const d=PREF.theme==="dark"||PREF.theme!=="light"&&mqD.matches,r=document.documentElement;
  if(d)r.dataset.theme="dark";else delete r.dataset.theme;r.style.setProperty("--fs",FS[PREF.fs]||1);
  document.querySelectorAll('meta[name="theme-color"]').forEach(m=>{m.content=enSesion||d?"#0c1722":"#e9edf1"})}
mqD.addEventListener("change",aspecto);
const alto=(n,max)=>Math.max(3,Math.round(n/max*100));
function barras(a,px,max,et){max=max||Math.max(...a,1);return `<div class="barras${a.length>7?" muchas":""}" role="img" aria-label="${et||"Series: "+a.join(", ")}">${a.map(n=>`<div>${n}<i style="height:${Math.round(alto(n,max)*px/100)}px"></i></div>`).join("")}</div>`}

/* ===================== PANTALLAS ===================== */
const SVI=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const TABS=[["hoy","Hoy",SVI('<path d="M4 20V14M8 20V10M12 20V5M16 20V10M20 20V14"/>')],["plan","Plan",SVI('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>')],["progreso","Progreso",SVI('<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>')],["ajustes","Ajustes",SVI('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>')]];
let tab="hoy";
const mejor=()=>Math.max(0,...S.log.flatMap(r=>r.hechas));
function metaHTML(boton){const m=mejor(),l=S.log.find(r=>Math.max(...r.hechas)>=META);
  return `<section class="card"><h2 class="t3">Meta: ${META} seguidas</h2><div class="meta" aria-hidden="true"><i style="width:${Math.min(100,m/META*100)}%"></i></div><p>${l?`<b>✓ Conseguida</b> el ${fecha(l.t)}. Tu mejor serie: <b>${m}</b>.`:m?`Tu mejor serie: <b>${m}</b>. Te ${META-m===1?"falta":"faltan"} <b>${META-m}</b>.`:"Haz la prueba para saber de cuántas partes."}</p>${boton?`<button class="btn block" data-a="prueba">Probar cuántas hago seguidas</button>`:""}</section>`}
function vHoy(){
  const fin=S.dia>=S.plan.length,p=S.plan[S.dia],ult=S.log[S.log.length-1],ultP=S.log.filter(r=>!r.prueba).pop();
  const cab=t=>`<div class="cab"><h1>${t}</h1><span>${ult?"Último: "+cuando(ult.t):""}</span></div>`;
  let h=installBannerHTML();
  if(C&&C.prueba){h+=cab("Prueba")+`<section class="card"><h2 style="margin-top:0">La tienes a medias</h2><p>Llevas ${flex(C.hechas[0]||C.cuenta)}.</p><div class="pila"><button class="btn pri gr block" data-a="seguir">Seguir</button><button class="btn block" data-a="descartar">Descartar</button></div></section>`;return h}
  if(C){const n=C.hechas.length;h+=cab("Día "+C.dia)+`<section class="card"><h2 style="margin-top:0">Lo tienes a medias</h2>${barras(C.plan,150)}<p style="margin-top:14px">${C.fase==="fin"?"Has hecho todas las series. Falta guardarlo.":`Llevas ${n} de ${ser(C.plan.length)}.`}</p><div class="pila"><button class="btn pri gr block" data-a="seguir">Seguir</button><button class="btn block" data-a="descartar">Descartar</button></div></section>`;return h}
  if(fin){h+=cab("Plan terminado")+`<section class="card"><p>Has completado los ${S.plan.length} días. En total, <b>${flex(suma(S.log.flatMap(r=>r.hechas)))}</b>.</p><div class="pila"><button class="btn pri gr block" data-a="ultimo">Repetir el último día</button><button class="btn block" data-a="reiniciar">Empezar otra vez por el día 1</button><button class="btn block" data-a="editar">Escribir un plan nuevo</button></div></section>`+metaHTML(true);return h}
  const hoy=ultP&&haceDias(ultP.t)<=0;
  h+=cab(`Día ${S.dia+1} de ${S.plan.length}`)+`<section class="card">${barras(p,170)}<div class="resumen"><span><b>${flex(suma(p))}</b> en ${ser(p.length)}</span>${p.length>1?`<span>Descanso: <b>${mmss(PREF.descanso)}</b></span>`:""}</div>
   ${hoy?`<p class="hintbox">✓ Hoy ya has entrenado. Este es el siguiente día del plan.</p>`:""}<button class="btn ${hoy?"":"pri "}gr block" data-a="empezar">Empezar</button></section>`+metaHTML(true);
  return h}
function vPlan(){const max=Math.max(...S.plan.flat());
  return `<div class="cab"><h1>Plan</h1><span>${S.plan.length} ${S.plan.length===1?"día":"días"} · ${flex(suma(S.plan.flat()))}</span></div>${S.plan.map((p,i)=>{const sep=i===PROPIOS&&JSON.stringify(S.plan)===JSON.stringify(planBase())?`<h2>Ampliación hasta ${META}</h2>`:"",e=i<S.dia?"✓ Hecho":i===S.dia?"Te toca":"";
  return `${sep}<button class="dia${i===S.dia?" hoy":""}" data-dia="${i}"${i===S.dia?' aria-current="true"':""}><span class="n"><small>Día</small>${i+1}</span><span><span class="mini" aria-hidden="true">${p.map(n=>`<i style="height:${alto(n,max)}%"></i>`).join("")}</span><span class="s">${p.join("-")}</span></span><span class="e"><b>${suma(p)}</b>${e}</span></button>`}).join("")}
  <button class="btn block" data-a="editar" style="margin-top:8px">Editar todo el plan</button>`}
function vProgreso(){const L=S.log;let h=`<div class="cab"><h1>Progreso</h1></div>`;
  if(!L.length)return h+`<section class="card vacio"><p>Aquí verás tus totales y cada entrenamiento.</p><button class="btn pri" data-a="ir-hoy">Ir al día de hoy</button></section>`;
  const tot=r=>suma(r.hechas),lun=ini(Date.now());lun.setDate(lun.getDate()-(lun.getDay()+6)%7);const sem=L.filter(r=>r.t>=+lun),u=L.slice(-10);
  h+=metaHTML(false)+`<div class="cifras"><div><b>${nf(suma(L.map(tot)))}</b>flexiones en total</div><div><b>${nf(suma(sem.map(tot)))}</b>esta semana</div><div><b>${nf(L.length)}</b>${L.length===1?"entrenamiento":"entrenamientos"}</div><div><b>${nf(Math.max(...L.flatMap(r=>r.hechas)))}</b>mejor serie</div></div>`;
  if(L.length>1)h+=`<section class="card hist"><h2 class="t3">Flexiones por entrenamiento${L.length>10?" (los 10 últimos)":""}</h2>${barras(u.map(tot),130,0,"Flexiones de los últimos entrenamientos: "+u.map(tot).join(", "))}</section>`;
  const v=todos?L:L.slice(-20);
  h+=`<h2>Entrenamientos</h2><section class="card filas">${v.slice().reverse().map(r=>`<div class="reg"><div><b>${fecha(r.t)}</b> · ${r.prueba?"Prueba":"Día "+r.dia}<div class="s">${r.hechas.join("-")}</div><span class="hint">${flex(tot(r))}${r.prueba?" seguidas":completo(r)?" · ✓ completo":` de ${suma(r.plan)}`}</span></div><button class="x" data-borra="${r.t}" aria-label="Borrar el entrenamiento del ${fecha(r.t)}">✕</button></div>`).join("")}</section>`;
  if(v.length<L.length)h+=`<button class="btn block" data-a="todos">Ver los ${L.length}</button>`;
  return h}
let todos=false;
const completo=r=>r.plan.every((n,i)=>r.hechas[i]>=n);
const seg=(id,t,ops,val)=>`<h3 id="g-${id}">${t}</h3><div class="seg${ops.length===4?" dos":""}" role="group" aria-labelledby="g-${id}">${ops.map(([k,l])=>`<button data-pref="${id}" data-v="${k}" aria-pressed="${String(val)===String(k)}">${l}</button>`).join("")}</div>`;
const fila=(a,t,s,c)=>`<button class="fila ${c||""}" data-a="${a}"><span><b>${t}</b>${s?`<small>${s}</small>`:""}</span><i aria-hidden="true">›</i></button>`;
function vAjustes(){const SN=[["true","Sí"],["false","No"]];
  return `<div class="cab"><h1>Ajustes</h1></div>
  <h2>Apariencia</h2><section class="card">${seg("fs","Tamaño de letra",[["s","Pequeña"],["m","Normal"],["l","Grande"],["xl","Muy grande"]],PREF.fs)}${seg("theme","Aspecto",[["auto","Automático"],["light","Claro"],["dark","Oscuro"]],PREF.theme)}</section>
  <h2>Entrenamiento</h2><section class="card">${seg("descanso","Descanso entre series",[30,45,60,90,120,180].map(s=>[s,mmss(s)]),PREF.descanso)}${seg("sonido","Pitidos al acabar el descanso",SN,PREF.sonido)}${"vibrate" in navigator?seg("vibra","Vibración",SN,PREF.vibra):""}<button class="btn block" data-a="probar">Probar sonido</button>${IS_IOS?`<p class="hint" style="margin:10px 0 0">Si no lo oyes, quita el modo silencio del ${IS_IPAD?"iPad":"iPhone"} y sube el volumen.</p>`:""}</section>
  <h2>Instalar en el móvil</h2><section class="card filas">${isStandalone()?`<p class="hint" style="margin:14px 0">✓ Ya la estás usando como app instalada.</p>`:fila("instalar","Cómo añadirla a la pantalla de inicio","Sin tienda y sin registrarse")}</section>
  <h2>Tus datos</h2><section class="card filas">${fila("copia","Guardar copia","Plan y entrenamientos, en un archivo")}${fila("restaurar","Restaurar copia","Sustituye lo que hay ahora")}${fila("borrar-todo","Borrar todo","Plan, entrenamientos y día","danger")}<input type="file" id="arch" accept=".json,application/json" hidden></section>
  <h2>Acerca de</h2><section class="card"><div class="acerca"><img src="icon-192.png" alt="" width="58" height="58"><div><b>Flexiones</b><br><span class="hint">Creada por Carlos Moreno Otto</span></div></div><p class="hint">© 2026 Carlos Moreno Otto. Todos los derechos reservados. Uso personal gratuito. Letra de los números: Barlow Condensed (Jeremy Tribby), licencia SIL Open Font License 1.1.</p><div class="fila-b"><a class="btn" href="${REPO}/issues" target="_blank" rel="noopener">Contacto y sugerencias</a><button class="btn" data-a="privacidad">Privacidad</button></div></section>
  <h2>Aviso</h2><section class="card"><p style="margin:0">${AVISO}</p></section>
  <h2>Versión</h2><section class="card filas">${fila("buscar","Buscar actualizaciones",`<span id="upd" role="status">Versión ${VERSION}. Se actualiza sola.</span>`)}${fila("novedades","Ver novedades","")}</section>`}
let pintado="";
function render(foco){
  $("#app").innerHTML={hoy:vHoy,plan:vPlan,progreso:vProgreso,ajustes:vAjustes}[tab]();pintado=new Date().toDateString();
  $("#tabs").innerHTML=TABS.map(([k,l,i])=>`<button data-tab="${k}"${tab===k?' aria-current="page"':""}>${i}<span>${l}</span></button>`).join("");
  if(foco){const e=$(foco);e&&e.focus({preventScroll:true})}}
function ir(t){tab=t;render(`[data-tab="${t}"]`);scrollTo(0,0);if(t==="plan"){const e=$(".dia.hoy");e&&S.dia>4&&e.scrollIntoView({block:"center"})}}

/* ===================== SESIÓN ===================== */
let cambio=0,ultPit=-1,reloj=0;
const fase=f=>{C.fase=f;cambio=Date.now()};
function empezar(){C={dia:S.dia+1,plan:S.plan[S.dia].slice(),hechas:[],fase:"serie",cuenta:0,hasta:0,total:PREF.descanso,sig:""};abreSesion()}
function prueba(){C={prueba:true,dia:S.dia+1,plan:[META],hechas:[],fase:"prueba",cuenta:0,hasta:0,total:60,sig:""};abreSesion()}
function abreSesion(){preparaSonido();enSesion=true;cambio=Date.now();guardia();$("#sesion").hidden=false;fondo(true);aspecto();despierta();
  if(C.fase==="descanso"&&C.hasta<=Date.now())fase("serie");
  clearInterval(reloj);reloj=setInterval(tic,200);pintaSesion()}
function salSesion(){enSesion=false;clearInterval(reloj);guardaC();$("#sesion").hidden=true;$("#sesion").innerHTML="";fondo(false);aspecto();despierta();render('[data-a="seguir"],[data-a="empezar"]');scrollTo(0,0)}
const fondo=v=>{["#app","#tabs"].forEach(s=>{$(s).inert=v});document.body.classList.toggle("con-hoja",v)};
const pasos=()=>`<ol class="pasos${C.plan.length>7?" muchas":""}" aria-label="Series">${C.plan.map((n,i)=>{const h=C.hechas.length,ya=i<h,a=i===h;return `<li class="${ya?"ya":a?"act":""}"${a?' aria-current="step"':""}>${ya?`<span class="sr">Hecha: </span>${C.hechas[i]}`:n}</li>`}).join("")}</ol>`;
const ajuste=(i,t)=>`<div class="ajuste"><span>${t}</span><div><button class="x" data-aj="${i}" data-d="-1" aria-label="Una menos en la serie ${i+1}"${C.hechas[i]<=0?" disabled":""}>−</button><output>${C.hechas[i]}</output><button class="x" data-aj="${i}" data-d="1" aria-label="Una más en la serie ${i+1}"${C.hechas[i]>=999?" disabled":""}>+</button></div></div>`;
function pintaSesion(foco){guardaC();
  const i=C.hechas.length,n=C.plan.length;let h;
  const cab=(t)=>`<div class="ses-c"><button class="btn" data-a="salir">Salir</button><b>${t}</b></div>`;
  if(C.fase==="prueba"){
    h=cab("Prueba de máximo")+`<div class="centro"><button class="disco" data-a="sube" aria-label="Contar una flexión. Llevas ${C.cuenta}"><b>${C.cuenta}</b><span>de ${META}</span></button><p class="hint" style="margin:0">Haz todas las que puedas sin parar y toca el círculo en cada una. Si prefieres no tocar, apuntas el número al final.</p></div><button class="btn pri gr block" data-a="acaba">He terminado</button>`;
  }else if(C.prueba){
    h=cab("Prueba de máximo")+`<div><h1 id="fin-t" tabindex="-1" style="outline:0">${C.hechas[0]>=META?`¡${C.hechas[0]} seguidas!`:"Prueba hecha"}</h1></div><section class="card campo" style="margin:0"><label for="num">¿Cuántas has hecho seguidas?</label><input id="num" type="number" inputmode="numeric" min="1" max="999" value="${C.hechas[0]||""}"><p class="mal" id="num-mal" role="alert"></p></section><button class="btn pri gr block" data-a="guardar">Guardar</button>`;
  }else if(C.fase==="serie"){const q=C.plan[i]-C.cuenta;
    h=cab(`Día ${C.dia} · Serie ${i+1} de ${n}`)+pasos()+`<div class="centro"><button class="disco" data-a="cuenta" aria-label="Contar una flexión. Quedan ${q}"><b>${q}</b><span>${C.cuenta?"te quedan":q===1?"flexión":"flexiones"}</span></button><p class="hint" style="margin:0">Deja el móvil en el suelo y toca el círculo en cada flexión, o hazlas y pulsa el botón.</p></div><button class="btn pri gr block" data-a="hecha">${C.cuenta?`Terminar con ${C.cuenta}`:"Serie hecha"}</button>`;
  }else if(C.fase==="descanso"){
    h=cab(`Día ${C.dia} · Descanso`)+pasos()+`<div class="centro"><div class="disco desc" role="timer" aria-label="Descanso"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="pista" cx="60" cy="60" r="54"/><circle class="av" id="arco" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="100"/></svg><b id="seg"></b></div><p class="luego">Después: ${flex(C.plan[i])}</p></div>${ajuste(i-1,"Has hecho")}<div class="fila-b"><button class="btn gr" data-a="mas15">+15 s</button><button class="btn pri gr" data-a="ya">Empezar ya</button></div>`;
  }else{const r={plan:C.plan,hechas:C.hechas},ok=completo(r),ult=C.dia>=S.plan.length,sg=C.sig||(ok?"sigue":"repite");
    const op=(v,t)=>`<label><input type="radio" name="sig" value="${v}"${sg===v?" checked":""}>${t}</label>`;
    h=cab(`Día ${C.dia}`)+`<div><h1 id="fin-t" tabindex="-1" style="outline:0">${Math.max(...C.hechas)>=META?`¡${Math.max(...C.hechas)} seguidas!`:ok?"¡Día completado!":"Entrenamiento hecho"}</h1><p style="margin:8px 0 0">${flex(suma(C.hechas))}${ok&&suma(C.hechas)===suma(C.plan)?"":` · el plan pedía ${suma(C.plan)}`}</p></div>
    <section class="card" style="margin:0"><h2 class="t3">¿Cuántas has hecho?</h2>${C.hechas.map((_,k)=>ajuste(k,`Serie ${k+1} <span class="hint">de ${C.plan[k]}</span>`)).join("")}</section>
    <fieldset class="elige"><legend>La próxima vez</legend>${op("sigue",ult?"Dar el plan por terminado":`Pasar al día ${C.dia+1}`)}${op("repite",`Repetir el día ${C.dia}`)}</fieldset><button class="btn pri gr block" data-a="guardar">Guardar</button>`}
  $("#sesion").innerHTML=`<div class="ses">${h}</div>`;
  if(C.fase==="descanso")pintaTiempo();
  const f=$(foco||(C.fase==="fin"?"#fin-t":C.fase==="serie"?'[data-a="hecha"]':C.fase==="prueba"?'[data-a="sube"]':'[data-a="ya"]'));f&&f.focus({preventScroll:true})}
function pintaTiempo(){const s=Math.max(0,Math.ceil((C.hasta-Date.now())/1000)),e=$("#seg");if(!e)return s;const t=mmss(s);if(e.textContent!==t)e.textContent=t;$("#arco").style.strokeDashoffset=100-Math.min(100,Math.max(0,(C.hasta-Date.now())/C.total/10));return s}
function tic(){if(!enSesion||!C||C.fase!=="descanso")return;const s=pintaTiempo();
  if(s<=0){const tarde=Date.now()-C.hasta>1500;fase("serie");if(!tarde){pita(880,.5);vibra([300])}pintaSesion();$("#sesion").scrollTop=0;di(`Serie ${C.hechas.length+1}: ${flex(C.plan[C.hechas.length])}`);return}
  if(s<=3&&s!==ultPit){ultPit=s;pita(520,.12);vibra([60])}}
function terminaSerie(n){C.hechas.push(n);C.cuenta=0;vibra([80]);
  if(C.hechas.length>=C.plan.length){fase("fin");di("Has terminado")}
  else{C.total=PREF.descanso;C.hasta=Date.now()+C.total*1000;ultPit=-1;fase("descanso");di(`Descanso de ${C.total} segundos`)}
  pintaSesion();$("#sesion").scrollTop=0}
function guardarSesion(){const pr=C.prueba,antes=mejor();
  if(pr){const n=Number($("#num").value);if(!Number.isInteger(n)||n<1||n>999){$("#num-mal").textContent="Escribe un número del 1 al 999.";$("#num").focus();return}C.hechas=[n]}
  const sg=pr?"":$('input[name="sig"]:checked').value;
  let t=Date.now();while(S.log.some(r=>r.t===t))t++;
  S.log.push({t,dia:C.dia,plan:C.plan,hechas:C.hechas,...(pr?{prueba:true}:{})});const m=mejor();if(!pr)S.dia=Math.min(S.plan.length,sg==="sigue"?C.dia:C.dia-1);
  const ok=guarda();C=null;guardaC();tab="hoy";salSesion();if(ok)toast(antes&&m>antes?`Guardado. Tu mejor serie: ${m}`:"Guardado");
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}}
/* Sonido, vibración y pantalla encendida */
let audio=null,vela=null;
function preparaSonido(){if(!PREF.sonido)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=="running")audio.resume()}catch(e){}}
function pita(f,d){if(!PREF.sonido||!audio)return;try{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
function vibra(p){if(PREF.vibra&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
async function despierta(){try{if(enSesion&&document.visibilityState==="visible"){if(!vela&&navigator.wakeLock){const v=await navigator.wakeLock.request("screen");if(!enSesion){v.release();return}vela=v;v.addEventListener("release",()=>{if(vela===v)vela=null})}}else if(vela){const v=vela;vela=null;await v.release()}}catch(e){}}

/* ===================== HOJAS Y «ATRÁS» ===================== */
// Un solo paso de historial protege las capas: «atrás» cierra la hoja o sale de la sesión sin perderla
let guardada=false,vuelve=null,PQ=null;
function guardia(){if(!guardada){history.pushState({capa:1},"");guardada=true}}
addEventListener("popstate",()=>{guardada=false;if(!$("#sheet").hidden){closeSheet();if(enSesion)guardia()}else if(enSesion)salSesion()});
function openSheet(tit,cuerpo,pie){const s=$("#sheet");if(s.hidden)vuelve=document.activeElement;guardia();
  s.innerHTML=`<div class="sheet-bg" data-cierra><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><button class="xbtn" data-cierra aria-label="Cerrar">✕</button><h2 id="sh-t">${tit}</h2>${cuerpo}<div class="pila" style="margin-top:16px">${pie||`<button class="btn pri block" data-cierra>Entendido</button>`}</div></div></div>`;
  s.hidden=false;fondo(true);$("#sesion").inert=true;s.querySelector(".xbtn").focus()}
function closeSheet(){const s=$("#sheet");if(s.hidden)return;s.hidden=true;s.innerHTML="";PQ=null;$("#sesion").inert=false;if(!enSesion)fondo(false);if(vuelve&&document.contains(vuelve))vuelve.focus({preventScroll:true})}
function pregunta(tit,txt,si,fn){openSheet(tit,`<p>${txt}</p>`,`<button class="btn danger block" data-a="si">${si}</button><button class="btn block" data-cierra>Cancelar</button>`);PQ=fn}
function hojaDia(i){const p=S.plan[i];openSheet("Día "+(i+1),`${barras(p,110)}<div class="campo" style="margin-top:18px"><label for="ed-dia">Series, separadas con guiones</label><input id="ed-dia" value="${p.join("-")}" autocomplete="off" inputmode="text"></div><p class="mal" id="ed-mal" role="alert"></p>`,
  `<button class="btn ${i===S.dia?"":"pri "}block" data-guarda-dia="${i}">Guardar cambios</button>${i===S.dia?"":`<button class="btn block" data-ir-dia="${i}">Ponerme en este día</button>`}`)}
function hojaPlan(){openSheet("Editar el plan",`<div class="campo"><label for="ed-plan">Un día por línea, con las series separadas con guiones</label><textarea id="ed-plan" spellcheck="false" autocomplete="off">${S.plan.map(p=>p.join("-")).join("\n")}</textarea></div><p class="mal" id="ed-mal" role="alert"></p>`,
  `<button class="btn pri block" data-a="guarda-plan">Guardar plan</button><button class="btn block" data-a="original">Volver a poner el plan original</button>`)}
const MAL="Escribe solo números del 1 al 999 separados con guiones, por ejemplo 2-3-4-3-2 (20 series como mucho).";
function descargar(n,t){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2e4)}
async function hacerCopia(){const t=JSON.stringify({app:"flexiones",version:VERSION,datos:S},null,1),d=new Date(),n=`flexiones-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}.json`;
  try{const f=new File([t],n,{type:"application/json"});if((IS_IOS||IS_ANDROID)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==="AbortError")return}
  descargar(n,t)}
async function leeCopia(f){let o=null;try{o=JSON.parse(await f.text())}catch(e){}
  if(!o||o.app!=="flexiones"||!o.datos||!Array.isArray(o.datos.plan)){toast("Ese archivo no es una copia de Flexiones");return}
  const n=normaliza(o.datos);pregunta("Restaurar copia",`La copia tiene ${n.plan.length} días de plan y ${n.log.length} ${n.log.length===1?"entrenamiento":"entrenamientos"}. Sustituirá lo que hay ahora (${S.log.length}).`,"Sustituir",()=>{S=n;C=null;guardaC();const ok=guarda();render();if(ok)toast("Copia restaurada")})}

/* ===================== INSTALAR EN LA PANTALLA DE INICIO ===================== */
const UA=navigator.userAgent;
const IS_IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const IS_ANDROID=/Android/.test(UA);
const IN_APP=/FBAN|FBAV|Instagram|Line\/|; wv\)|GSA\//.test(UA);
const IOS_OTHER=IS_IOS&&/CriOS|FxiOS|EdgiOS/.test(UA);
const IS_IPAD=/iPad/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let deferredPrompt=null;
function iosVersion(){const sv=UA.match(/Version\/(\d+)(?:\.(\d+))?.*Safari/);if(sv&&!IOS_OTHER)return [+sv[1],+(sv[2]||0)];const os=UA.match(/OS (\d+)_(\d+)/);return os?[+os[1],+os[2]]:[0,0]}
function isStandalone(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}
addEventListener("beforeinstallprompt",ev=>{ev.preventDefault();deferredPrompt=ev;if(tab==="hoy"&&$("#sheet").hidden)render()});
addEventListener("appinstalled",()=>{deferredPrompt=null;store.set("flexiones-install-hide",1);closeSheet();render()});
function installBannerHTML(){
  if(isStandalone()||store.get("flexiones-install-hide",0))return "";
  if(!IS_IOS&&!IS_ANDROID&&!deferredPrompt)return "";
  return `<div class="install-banner"><img src="icon-192.png" alt=""><div><b>📲 Instálala en tu móvil</b>Como una app, y el iPhone no borra tu progreso.</div>
    <button class="btn primary" id="ib-how">${deferredPrompt?"Instalar":"Ver cómo"}</button><button class="x" id="ib-x" aria-label="No mostrar más el aviso de instalar">×</button></div>`;
}
async function installNow(){if(!deferredPrompt)return;deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(e){}deferredPrompt=null}
const SV=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SHARE_SVG=SV('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>');
const DOTS_SVG=SV('<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>');
const MENU3_SVG=SV('<path d="M5 7h14M5 12h14M5 17h10"/>');
const HDOTS_SVG=SV('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>');
const PLUS_SVG=SV('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>');
function openInstall(){
  if(deferredPrompt&&!IS_IOS){installNow();return}
  let body;
  if(IN_APP){
    body=`<p>Has abierto el enlace dentro de otra app. Para instalarla, ábrela primero en el navegador:</p>
      <ol class="steps-list"><li><span>Toca el menú ${DOTS_SVG} o el botón ${SHARE_SVG} de esta pantalla.</span></li>
      <li><span>Elige <b>«Abrir en ${IS_IOS?"Safari":"Chrome"}»</b> (o «Abrir en el navegador»).</span></li>
      <li><span>Allí, ve a <b>Ajustes → Cómo añadirla a la pantalla de inicio</b>.</span></li></ol>`;
  }else if(IS_IOS){
    const [maj,min]=iosVersion(),dev=IS_IPAD?"iPad":"iPhone";
    const ver=maj?`<p class="hintbox">Tu ${dev} tiene <b>iOS ${maj}${min?"."+min:""}</b>. Estos son los pasos para esa versión.</p>`:"";
    const end=`<li><span>Si aparece <b>«Abrir como app web»</b>, déjalo activado y pulsa <span class="kbd">Añadir</span> (arriba a la derecha).</span></li>
      <li><span>Listo: el icono <b>Flexiones</b> aparecerá en tu pantalla de inicio. Ábrela siempre desde ahí.</span></li>`;
    if(maj&&(maj<16||(maj===16&&min<4))&&IOS_OTHER){
      body=ver+`<p>En esta versión de iOS solo se puede instalar desde <b>Safari</b>:</p>
        <ol class="steps-list"><li><span>Copia el enlace y ábrelo en <b>Safari</b>. <button class="btn" id="inst-copy" style="margin-top:6px">Copiar enlace</button></span></li>
        <li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG} de la barra de abajo.</span></li>
        <li><span>Elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }else if(IOS_OTHER){
      body=ver+`<p>Desde este navegador (o desde Safari):</p>
        <ol class="steps-list"><li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG}, en la barra de direcciones o en el menú del navegador.</span></li>
        <li><span>Elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}. Si no está, toca <b>«Más»</b> o baja en la lista.</span></li>${end}</ol>`;
    }else if(maj>=26){
      body=ver+`<ol class="steps-list">
        <li><span>${maj>=27&&!IS_IPAD?`Toca el botón ${MENU3_SVG} de tres rayas que está a la izquierda, dentro de la barra de la dirección (abajo).`:`Toca el botón ${HDOTS_SVG} que está a la derecha de la barra de la dirección${IS_IPAD?" (arriba)":" (abajo)"}.`}</span></li>
        <li><span>Toca <b>«Compartir»</b> ${SHARE_SVG}.</span></li>
        <li><span>Toca <b>«Ver más»</b> si hace falta, baja en la lista y elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }else{
      body=ver+`<ol class="steps-list">
        <li><span>Toca el botón <b>Compartir</b> ${SHARE_SVG}${IS_IPAD?", arriba a la derecha.":", en el centro de la barra de abajo. Si no ves la barra, desliza un poco la página hacia arriba."}</span></li>
        <li><span>Baja en la lista y elige <b>«Añadir a pantalla de inicio»</b> ${PLUS_SVG}.</span></li>${end}</ol>`;
    }
  }else if(IS_ANDROID){
    body=`<p>En el móvil Android, con Chrome:</p><ol class="steps-list">
      <li><span>Toca el menú ${DOTS_SVG} (arriba a la derecha).</span></li>
      <li><span>Elige <b>«Añadir a pantalla de inicio»</b> o <b>«Instalar aplicación»</b>.</span></li>
      <li><span>Pulsa <span class="kbd">Instalar</span>. El icono aparecerá en tu pantalla de inicio.</span></li></ol>`;
  }else{
    body=`<p>Está pensada para el móvil: abre este mismo enlace en el teléfono y sigue los pasos que salen allí.</p>
      <ol class="steps-list"><li><span>En el ordenador también se puede instalar con Chrome o Edge: busca el icono de instalar ${PLUS_SVG} a la derecha de la barra de direcciones.</span></li></ol>`;
  }
  openSheet("Instalar la app",`<div class="about"><img src="icon-192.png" alt="" width="56" height="56"><span class="hint" style="margin:0">Gratis, sin tienda y sin registrarse</span></div>${IS_IOS&&!IN_APP&&S.log.length?`<div class="hintbox"><b>Haz antes una copia.</b> En el ${IS_IPAD?"iPad":"iPhone"}, la app instalada empieza vacía: no ve lo guardado en Safari. Guarda la copia aquí y, ya en la app, ve a <b>Ajustes → Restaurar copia</b>.<button class="btn block" id="inst-exp" style="margin-top:8px">${"Guardar copia"}</button></div>`:""}${body}
    <p class="hint">Una vez instalada se abre a pantalla completa, funciona sin conexión y se actualiza sola.</p>`,
    deferredPrompt?`<button class="btn primary block" id="inst-now">Instalar ahora</button>`:null);
}

/* ===================== EVENTOS ===================== */
const ACC={empezar,prueba,
  sube:()=>{C.cuenta=Math.min(999,C.cuenta+1);vibra([25]);if(C.cuenta===META){pita(880,.5);di(META+" seguidas")}pintaSesion()},
  acaba:()=>{C.hechas=[C.cuenta];fase("fin");pintaSesion()},seguir:abreSesion,salir:salSesion,guardar:guardarSesion,editar:hojaPlan,"ir-hoy":()=>ir("hoy"),todos:()=>{todos=true;render()},
  descartar:()=>pregunta("¿Descartar este entrenamiento?","No se guardarán las series que llevas.","Descartar",()=>{C=null;guardaC();render('[data-a="empezar"]')}),
  ultimo:()=>{S.dia=S.plan.length-1;guarda();render('[data-a="empezar"]')},
  reiniciar:()=>{S.dia=0;guarda();render('[data-a="empezar"]')},
  cuenta:()=>{C.cuenta++;vibra([25]);if(C.cuenta>=C.plan[C.hechas.length])terminaSerie(C.cuenta);else pintaSesion('[data-a="cuenta"]')},
  hecha:()=>terminaSerie(C.cuenta||C.plan[C.hechas.length]),
  mas15:()=>{C.hasta+=15000;C.total=Math.max(C.total,Math.ceil((C.hasta-Date.now())/1000));ultPit=-1;guardaC();pintaTiempo()},
  ya:()=>{fase("serie");pintaSesion()},
  si:()=>{const f=PQ;closeSheet();f&&f()},
  "guarda-plan":()=>{const r=leePlan($("#ed-plan").value);if(r.mal.length||!r.plan.length||r.plan.length>200){$("#ed-mal").textContent=r.mal.length?`Revisa ${r.mal.length===1?"la línea":"las líneas"} ${r.mal.slice(0,5).join(", ")}. ${MAL}`:r.plan.length?"El plan puede tener 200 días como mucho.":"Escribe al menos un día.";return}
    S.plan=r.plan;S.dia=Math.min(S.dia,S.plan.length);const ok=guarda();closeSheet();render();if(ok)toast("Plan guardado")},
  original:()=>{$("#ed-plan").value=PLAN0;$("#ed-mal").textContent="";toast("Pulsa «Guardar plan» para dejarlo así")},
  probar:()=>{const s=PREF.sonido;PREF.sonido=true;preparaSonido();[0,350,700].forEach((d,i)=>setTimeout(()=>{const p=PREF.sonido;PREF.sonido=true;pita(i<2?520:880,i<2?.12:.5);PREF.sonido=p},d+60));PREF.sonido=s},
  instalar:openInstall,copia:hacerCopia,restaurar:()=>$("#arch").click(),
  "borrar-todo":()=>pregunta("¿Borrar todo?","Se borran los entrenamientos, tus cambios en el plan y el día por el que vas. No se puede deshacer.","Borrar todo",()=>{S=normaliza(null);C=null;guardaC();guarda();render();toast("Borrado")}),
  privacidad:()=>openSheet("Privacidad",`<p>Flexiones no recoge ningún dato. No hay cuentas, analítica ni publicidad.</p><p>Tu plan y tus entrenamientos se guardan <b>solo en este dispositivo</b>. Si borras los datos del navegador o quitas la app, se pierden: guarda una copia desde Ajustes.</p><p>«Contacto y sugerencias» abre GitHub, que tiene sus propias normas.</p>`),
  novedades:()=>verNovedades(null),
  buscar:async()=>{$("#upd").textContent="Buscando…";const v=await buscarVersion(true),m=$("#upd");if(m)m.textContent=!v?"No se ha podido comprobar. Prueba con conexión.":verCmp(v,VERSION)>0?`Hay una versión nueva (${v}). Se instalará en un momento.`:`Tienes la última versión (${VERSION}).`}};
document.addEventListener("click",e=>{const b=e.target.closest("button,[data-cierra]");if(!b)return;const d=b.dataset;
  if(enSesion)preparaSonido();
  if("cierra" in d){if(b.tagName==="BUTTON"||e.target===b)closeSheet();return}
  if(d.tab){ir(d.tab);return}
  if(d.dia){hojaDia(+d.dia);return}
  if(d.aj){const i=+d.aj;C.hechas[i]=ent(C.hechas[i]+ +d.d,0,999,0);
    const y=$("#sesion").scrollTop,s=`[data-aj="${i}"][data-d="${d.d}"]`;pintaSesion($(s)&&s);$("#sesion").scrollTop=y;if(document.activeElement===document.body)$(`[data-aj="${i}"]:not(:disabled)`).focus();di(String(C.hechas[i]));return}
  if(d.borra){const r=S.log.find(x=>x.t===+d.borra);if(r)pregunta("¿Borrar este entrenamiento?",`${fecha(r.t)} · ${r.prueba?"Prueba":"Día "+r.dia} · ${flex(suma(r.hechas))}`,"Borrar",()=>{S.log=S.log.filter(x=>x!==r);guarda();render()});return}
  if(d.pref){PREF[d.pref]=d.v==="true"?true:d.v==="false"?false:d.pref==="descanso"?+d.v:d.v;guardaPref();aspecto();render(`[data-pref="${d.pref}"][data-v="${d.v}"]`);return}
  if(d.guardaDia){const s=leeLinea($("#ed-dia").value);if(!s){$("#ed-mal").textContent=MAL;$("#ed-dia").focus();return}S.plan[+d.guardaDia]=s;const ok=guarda();closeSheet();render(`[data-dia="${d.guardaDia}"]`);if(ok)toast("Día guardado");return}
  if(d.irDia){S.dia=+d.irDia;guarda();closeSheet();ir("hoy");return}
  if(b.id==="ib-how"||b.id==="inst-now"){b.id==="inst-now"?installNow():openInstall();return}
  if(b.id==="ib-x"){store.set("flexiones-install-hide",1);render();return}
  if(b.id==="inst-exp"){hacerCopia();return}
  if(b.id==="inst-copy"){const u=location.origin+location.pathname;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{b.textContent="✓ Enlace copiado"}).catch(()=>{b.textContent=u});return}
  if(d.a&&ACC[d.a]){// tras cambiar de fase, un segundo toque sin querer no salta la siguiente
    if(enSesion&&["hecha","ya","cuenta","guardar","sube","acaba"].includes(d.a)&&Date.now()-cambio<500)return;ACC[d.a]()}});
document.addEventListener("change",e=>{if(e.target.name==="sig"&&C){C.sig=e.target.value;guardaC()}
  if(e.target.id==="num"&&C){C.hechas=[ent(e.target.value,0,999,0)];guardaC()}
  if(e.target.id==="arch"&&e.target.files[0]){leeCopia(e.target.files[0]);e.target.value=""}});
document.addEventListener("keydown",e=>{const s=$("#sheet");if(s.hidden)return;
  if(e.key==="Escape"){closeSheet();return}
  if(e.key==="Tab"){const f=[...s.querySelectorAll("button,a,input,textarea")];if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}});
// Otra ventana de la app ha guardado algo: se lee lo último
addEventListener("storage",e=>{if(enSesion||e.key&&!e.key.startsWith(KEY))return;S=normaliza(store.get(KEY,null));C=leeCurso();if($("#sheet").hidden)render()});

/* ===================== ACTUALIZACIÓN AUTOMÁTICA ===================== */
function verNovedades(desde){const l=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(l.length)openSheet(desde?"¡La app se ha actualizado!":"Novedades",l.slice(0,4).map(([v,i])=>`<h3>Versión ${v}</h3><ul>${i.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`).join(""))}
const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==="localhost";
let pendiente=false,ultB=0;
// Nunca se recarga en mitad de un entrenamiento ni con una ventana abierta
const seguro=()=>!enSesion&&$("#sheet").hidden;
function actualizar(){if(!seguro()){pendiente=true;return}pendiente=false;$("#barra-act").hidden=false;setTimeout(()=>{if(!seguro()){$("#barra-act").hidden=true;pendiente=true;return}location.replace(location.pathname+"?u="+Date.now())},900)}
async function buscarVersion(f){if(!EN_WEB||f!==true&&Date.now()-ultB<4000)return null;ultB=Date.now();
  try{const j=await (await fetch("version.json?v="+Date.now(),{cache:"no-store"})).json(),v=String(j.version||"");if(!/^\d+(\.\d+)*$/.test(v))return null;if(verCmp(v,VERSION)>0)actualizar();return v}catch(e){return null}}
setInterval(()=>{if(pendiente)actualizar()},3000);setInterval(buscarVersion,90000);
function alVolver(){if(document.visibilityState!=="visible"){return}buscarVersion();despierta();if(enSesion&&audio)preparaSonido();if(!enSesion&&$("#sheet").hidden&&pintado!==new Date().toDateString())render()}
document.addEventListener("visibilitychange",alVolver);addEventListener("pageshow",alVolver);

aspecto();render();if(!guardaOk)$("#aviso-guardado").hidden=false;
if(/[?&]u=/.test(location.search))history.replaceState(null,"",location.pathname);
if(/[?&]instalar\b/.test(location.search)){history.replaceState(null,"",location.pathname);if(!isStandalone())setTimeout(openInstall,300)}
{const v=store.get("flexiones-version",null);store.set("flexiones-version",VERSION);if(v&&verCmp(VERSION,v)>0)setTimeout(()=>verNovedades(v),500)}
if(EN_WEB&&"serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").then(r=>r.update()).catch(()=>{}));
