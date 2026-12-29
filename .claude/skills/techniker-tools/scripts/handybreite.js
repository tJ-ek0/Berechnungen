// Handybreite: Texte aller Bühnen auf Rand und gegenseitige Überlappung prüfen, an allen Auswahl- und Endstellungen; Bilder je Seite
const WURZEL=require('path').join(__dirname,'../../../..');process.chdir(WURZEL);
const AUS=require('path').join(require('os').tmpdir(),'prinzip-bilder');require('fs').mkdirSync(AUS,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
await Promise.all(process.argv.slice(2).map(async n=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>console.log(n,e.message));
await p.goto('file://'+WURZEL+'/Prinzip_'+n+'.html');await p.waitForTimeout(500);const B=await p.evaluate(()=>document.documentElement.scrollWidth);if(B>390)console.log(n,'BREITE',B);
for(const e of await p.$$('.mp-buehne')){await e.scrollIntoViewIfNeeded();await p.waitForTimeout(150);
const r=await e.evaluate(async x=>{const R=[...x.querySelectorAll('[data-regler]')],aus=new Set(),pr=()=>{const s=x.querySelector('svg').getBoundingClientRect(),T=[...x.querySelectorAll('svg text')].filter(t=>t.textContent&&t.getClientRects().length&&t.getBoundingClientRect().width).map(t=>[t.textContent,t.getBoundingClientRect()]);
T.forEach(([t,r],i)=>{if(r.left<s.left-1||r.right>s.right+1||r.top<s.top-3||r.bottom>s.bottom+3)aus.add('RAND '+t);T.slice(i+1).forEach(([u,q])=>{const w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(w>1&&h>5)aus.add('ÜBER '+t+' / '+u)})})};
const st=R.map(s=>s.options?[...s.options].map(o=>o.value):[s.min,s.max]),alt=R.map(s=>s.value);pr();for(const a of st[0]||[0])for(const c of st[1]||[0]){if(R[0]){R[0].value=a;R[0].dispatchEvent(new Event("input"))}if(R[1]){R[1].value=c;R[1].dispatchEvent(new Event('input'))}await new Promise(f=>setTimeout(f,60));pr()}R.forEach((s,i)=>{s.value=alt[i];s.dispatchEvent(new Event('input'))});return [x.dataset.prinzip,...aus]});
if(r.length>1)console.log(n,r.join(' | '))}
await p.waitForTimeout(600);const h=await p.$$('.mp-buehne');for(let i=0;i<h.length;i++){await h[i].scrollIntoViewIfNeeded();await p.waitForTimeout(250);await h[i].screenshot({path:`${AUS}/${n}_${i}.png`})}}));await b.close();console.log('fertig, Bilder in '+AUS)})();
