// © 2026 Carlos Moreno Otto. Dibuja los iconos y og.png: node herramientas/iconos.js (necesita playwright)
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");const R=path.join(__dirname,"..");
const barras=(x,y,w,h)=>{const s=[2,3,4,3,2],a=w/5.8;return s.map((n,i)=>`<rect x="${x+i*a*1.2}" y="${y+h-h*n/4}" width="${a}" height="${h*n/4}" rx="${a*.16}" fill="#ffc72c"/>`).join("")+`<rect x="${x-w*.05}" y="${y+h+w*.035}" width="${w*1.1}" height="${w*.06}" rx="${w*.03}" fill="#f1f4f7"/>`};
const icono=k=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="display:block;width:100vw;height:100vh"><rect width="100" height="100" fill="#0c1722"/>${barras(50-31*k,50-29*k,62*k,50*k)}</svg>`;
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),p=await b.newPage();
  const foto=async(f,w,h,html)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<body style="margin:0">${html}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(R,f)})};
  for(const [f,s] of [["icon-1024.png",1024],["icon-512.png",512],["icon-192.png",192],["icon-167.png",167],["icon-152.png",152],["apple-touch-icon.png",180],["favicon-32.png",32]])await foto(f,s,s,icono(1));
  await foto("icon-maskable-512.png",512,512,icono(.8));
  const t=fs.readFileSync(path.join(R,"fuentes/barlow-condensed-latin-800-normal.woff2")).toString("base64");
  await foto("og.png",1200,630,`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${t})}</style><div style="width:1200px;height:630px;background:#0c1722;color:#f1f4f7;display:flex;align-items:center;gap:70px;padding:0 80px;box-sizing:border-box;font-family:B"><svg viewBox="0 0 100 100" width="430">${barras(6,8,88,74)}</svg><div><div style="font-size:150px;line-height:1">Flexiones</div><div style="font-size:58px;margin-top:14px">De 2 a 30, día a día</div></div></div>`);
  await b.close()})();
