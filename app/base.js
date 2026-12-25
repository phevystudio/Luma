(()=>{'use strict';
/* LUMA base: new data stores, render hooks, bug fixes. Loaded after app.html, extras and recap. */
const LXV='20261217a';
const NEW=['events','habits','habitlog','vision','push'];
NEW.forEach(k=>S[k]=S[k]||[]);
const LX=window.LX={hooks:[],
mins:t=>{const[h,m]=String(t).split(':').map(Number);return h*60+m},
hm:n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),
diff:(a,b)=>Math.round((pd(b)-pd(a))/864e5),
when:n=>n===0?'today':n===1?'tomorrow':n>1?'in '+n+' days':n===-1?'yesterday':-n+' days ago',
el:h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild}};

/* ---------- styles ---------- */
const st=document.createElement('style');st.textContent=`
html,body{touch-action:pan-x pan-y;overscroll-behavior-y:none}
.ov{overscroll-behavior:contain;touch-action:none}.sh{overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch}
.lx-red{background:#FBE3DC!important;border-color:#E9A890!important}
.lx-warn{color:#9A3F22;font-weight:800;font-size:12.5px;background:#FBE3DC;border-radius:12px;padding:9px 11px}
.chip.clash{border-color:#C4512F;color:#9A3F22;background:#FBE3DC}.chip.on.clash{background:#C4512F;color:#fff}
.lx-dot{width:10px;height:10px;border-radius:50%;flex:none}
.lx-sw{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(28,26,38,.15);cursor:pointer;padding:0}.lx-sw.on{box-shadow:0 0 0 3px #1C1A26}
.lx-h{padding:4px 14px}.lx-h .row{padding:9px 0}.lx-h .hd .t{text-decoration:line-through;text-decoration-thickness:1.5px;color:#9A94B0;font-weight:500}.lx-h .hd .ck{opacity:.6}
.lx-img{width:100%;height:170px;object-fit:cover;border-radius:12px;display:block;background:#EEEAE2}
.lx-thumbs{display:flex;gap:8px;flex-wrap:wrap}.lx-thumbs span{position:relative}.lx-thumbs img{width:84px;height:84px;object-fit:cover;border-radius:12px;display:block;background:#EEEAE2}
.lx-thumbs button{position:absolute;top:-6px;right:-6px;width:26px;height:26px;border-radius:50%;border:0;background:#1C1A26;color:#fff;font-weight:800}
select{-webkit-appearance:none;appearance:none}`;document.head.appendChild(st);

/* ---------- no zoom ---------- */
const vp=document.querySelector('meta[name=viewport]');
if(vp)vp.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
['gesturestart','gesturechange'].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.target.classList&&e.target.classList.contains('ov')))e.preventDefault()},{passive:false});

/* ---------- distinct routine colours ---------- */
['#E0645C','#2F9E9E','#B07A3F','#3B5BA9','#A855B5','#5A6472'].forEach(c=>{if(!COL.includes(c))COL.push(c)});
function uniqueColors(){const used=new Set();for(const r of S.routines.filter(r=>r.status!=='archived')){
if(!r.color||used.has(r.color)){const c=COL.find(c=>!used.has(c)&&!S.routines.some(o=>o!==r&&o.color===c));if(c){r.color=c;put('routines',r)}}used.add(r.color)}}

/* ---------- load more than 1000 rows, plus the new stores ---------- */
repo.list=async s=>{const out=[];for(let i=0;;i+=1000){const{data,error}=await q(()=>sb.from('records').select('id,data').eq('store',s).order('id').range(i,i+999));if(error)throw error;out.push(...data.map(r=>r.data));if(data.length<1000)return out}};
async function loadNew(){for(const s of NEW){try{S[s]=await repo.list(s)}catch(e){console.error(e)}}}
const _load=load;load=async function(){await _load();await loadNew()};
const _su=setUser;setUser=async function(u){if(!u)NEW.forEach(k=>S[k]=[]);return _su(u)};

/* ---------- export / import / wipe include the new data (photos and devices excluded) ---------- */
const KEEP=['events','habits','habitlog','vision'];
const _ex=A.export;A.export=()=>{_ex();const j=JSON.parse(SH.d.json);KEEP.forEach(k=>j[k]=S[k]);SH.d.json=JSON.stringify(j,null,1);draw()};
const _im=A.impj;A.impj=async()=>{let j;try{j=JSON.parse(document.getElementById('dj').value)}catch(e){}await _im();
if(j&&j.app==='luma')for(const s of KEEP)if(Array.isArray(j[s])){await repo.clear(s);S[s]=[];await putMany(s,j[s])}draw()};
const _wp=A.wipe;A.wipe=()=>{_wp();const act=SH.d.act;SH.d.act=async()=>{for(const s of [...KEEP,'vimg']){try{await repo.clear(s)}catch(e){fail(e)}if(S[s])S[s]=[]}await act()}};

/* ---------- render: keep scroll inside sheets, lock the page behind them ---------- */
let lockY=null,lastSheet=null;
const lock=y=>{lockY=y;const b=document.body.style;b.position='fixed';b.top=-y+'px';b.left='0';b.right='0'};
const unlock=()=>{if(lockY===null)return;const b=document.body.style;b.position=b.top=b.left=b.right='';window.scrollTo(0,lockY);lockY=null};
const _sheet=sheet;sheet=function(){let h=_sheet();if(SH&&SH===lastSheet)h=h.replace(/ autofocus/g,'');return h};
const _draw=draw;draw=function(){
const old=document.querySelector('.sh'),top=old&&SH&&SH===lastSheet?old.scrollTop:0;
unlock();const y=window.scrollY;_draw();
if(USER){uniqueColors();for(const f of LX.hooks){try{f(route())}catch(e){console.error(e)}}}
const sh=document.querySelector('.sh');if(sh)sh.scrollTop=top;
lastSheet=sh?SH:null;window.scrollTo(0,y);if(sh)lock(y)};
window.addEventListener('hashchange',()=>{if(lockY!==null){lockY=0;document.body.style.top='0px'}});

/* ---------- routine colour: tinted ring, edge stripe, dot on every session, picker ---------- */
LX.hooks.push(()=>{
document.querySelectorAll('#app a.card[href^="#/routine/"]').forEach(a=>{const r=rt(a.getAttribute('href').split('/')[2]);if(!r)return;a.style.borderLeft='6px solid '+r.color;const c=a.querySelector('circle');if(c)c.setAttribute('stroke',r.color+'40')});
document.querySelectorAll('#app .row [data-act=osess]').forEach(n=>{const x=sx(n.dataset.id),r=x&&rt(x.routineId),t=n.querySelector('.t');if(r&&t)t.insertAdjacentHTML('afterbegin',`<span class="lx-dot" style="display:inline-block;margin-right:7px;background:${r.color}"></span>`)});
if(SH&&SH.k==='routine'){const n=document.querySelector('.sh [data-f="goalId"]');if(n){const d=SH.d;if(!d.color)d.color=COL.find(c=>!S.routines.some(r=>r.color===c))||COL[S.routines.length%COL.length];
const taken=S.routines.filter(r=>r.id!==d.id&&r.status!=='archived').map(r=>r.color);
n.parentElement.after(LX.el(`<div><label>Ring colour</label><div class="chips">${COL.filter(c=>c===d.color||!taken.includes(c)).map(c=>`<button type="button" class="lx-sw ${c===d.color?'on':''}" style="background:${c}" data-act="rcolor" data-c="${c}" aria-label="Colour ${c}"></button>`).join('')}</div></div>`))}}});
A.rcolor=e=>{SH.d.color=e.c;draw()};

/* ---------- pick up new versions when the app comes back ---------- */
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState!=='visible')return;try{const t=await(await fetch('/base.js',{cache:'no-store'})).text(),m=t.match(/LXV='([^']+)'/);if(m&&m[1]!==LXV)location.reload()}catch(e){}});
if(USER)loadNew().then(()=>draw());
})();
