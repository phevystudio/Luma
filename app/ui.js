(()=>{'use strict';
/* LUMA ui: comfort pass and interaction fixes. Loaded last. */
const{el}=LX;
const st=document.createElement('style');st.textContent=`
body{font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased}
#app{gap:14px}
#app h1{font-size:30px}
.card{border-color:rgba(28,26,38,.06);border-radius:20px;box-shadow:0 1px 2px rgba(40,30,80,.04),0 10px 28px -20px rgba(60,40,130,.35)}
.row{padding:13px 0}
.l{letter-spacing:.08em}
.btn{border-radius:16px;transition:transform .12s,opacity .12s}
.btn:active,.chip:active,.dy:active,.ck:active,a.card:active{transform:scale(.96)}
.ck{position:relative}.ck::after{content:"";position:absolute;inset:-9px}
input:focus,textarea:focus,select:focus{outline:none;border-color:var(--acc)!important;box-shadow:0 0 0 3px rgba(94,82,201,.16)}
nav{background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:0 12px 32px -14px rgba(40,30,90,.35)}
.fab{border-radius:50%;width:54px;height:54px;box-shadow:0 10px 24px -8px rgba(28,26,38,.55);transition:transform .2s,opacity .2s}
.fab.off{transform:translateY(20px) scale(.6);opacity:0;pointer-events:none}
.days{gap:5px}.dy{border-radius:14px}
.tm{border-radius:99px;width:max-content;max-width:calc(100% - 32px);text-align:center;box-shadow:0 10px 24px -10px rgba(0,0,0,.4)}
.sh{padding-top:10px;gap:12px;border-radius:28px 28px 0 0;position:relative}
.sh h2{padding-right:44px}
.lx-x{position:sticky;top:0;align-self:flex-end;margin-bottom:-48px;z-index:3;width:36px;height:36px;flex:none;border-radius:50%;border:0;background:#EFECE6;font-size:19px;font-weight:700;cursor:pointer}
.lx-foot{position:sticky;bottom:calc(-22px - env(safe-area-inset-bottom));margin:0 -18px calc(-22px - env(safe-area-inset-bottom));padding:10px 18px calc(16px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);border-top:1px solid rgba(28,26,38,.07);z-index:2;flex:none}
.sh>*{flex-shrink:0}
.lx-group{font-size:12px;font-weight:800;color:var(--ink2);padding:12px 0 2px}
.lx-week .row{padding:8px 0}.lx-week .row .fl>.m:nth-child(2){display:none}
.lx-late{color:#9A3F22!important}
#app.lx-in{animation:lxin .22s ease-out}@keyframes lxin{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){#app.lx-in{animation:none}.btn,.fab{transition:none}}`;document.head.appendChild(st);

/* ---------- today: what to do first, everything else below ---------- */
let MISS=false;
A.missed=()=>{MISS=!MISS;draw()};
function today(app){const days=app.querySelector('.days');if(!days)return;
const cards=[...app.querySelectorAll(':scope>.card')],find=f=>cards.find(f);
const progress=find(c=>/done today/.test(c.textContent)&&c.querySelector('.bar'));
const undo=find(c=>c.querySelector('[data-act=undoreset]'));
const clash=find(c=>c.classList.contains('lx-red'));
const main=find(c=>c.classList.contains('empty')||[...c.querySelectorAll(':scope>.l')].some(l=>l.textContent==='Sessions'));
const events=find(c=>c.classList.contains('lx-h')&&c.firstElementChild&&c.firstElementChild.dataset.act==='editevent');
const habits=find(c=>c.querySelector('[data-act=habits]'));
const coming=find(c=>{const l=c.querySelector(':scope>.l');return l&&l.textContent==='Coming up'});
const missed=find(c=>{const t=c.querySelector(':scope>.t');return t&&t.textContent==='Missed recently'});
const reset=find(c=>c.querySelector('[data-act=reset]'));
const nextUp=find(c=>c.classList.contains('lx-next'));
const free=find(c=>[...c.querySelectorAll(':scope>.l')].some(l=>l.textContent==='Free time today'));
const rest=app.querySelector(':scope>[data-act=rest]');
if(clash){const t=clash.querySelector('.t');t.textContent=t.textContent.replace(/^1 session overlap /,'1 session overlaps ');if(events)events.remove()}
if(missed){const rows=[...missed.querySelectorAll(':scope>.row')];rows.forEach(r=>r.style.display=MISS?'':'none');missed.querySelector(':scope>.m').textContent=MISS?'No pressure. Move them or let them go.':'No pressure. Open when you are ready.';
missed.appendChild(el(`<div class="r g8" style="margin-top:8px"><button class="btn s fl sm" data-act="missed" aria-expanded="${MISS}">${MISS?'Hide':'Show '+rows.length}</button><button class="btn t2 fl sm" data-act="letgoall">Let go of all</button></div>`))}
const end=app.querySelector(':scope>.fab')||app.querySelector(':scope>nav');
for(const c of [progress,nextUp,undo,clash,free,main,events&&events.parentNode?events:null,habits,coming,missed,reset,rest])if(c)app.insertBefore(c,end)}

/* ---------- routine page: group "still to do" by day ---------- */
function group(app){const lab=[...app.querySelectorAll(':scope>.l')].find(l=>/^Still to do/.test(l.textContent));if(!lab)return;
let last='';const t=T0();
lab.nextElementSibling.querySelectorAll(':scope>.row').forEach(r=>{const n=r.querySelector('[data-act=osess]'),x=n&&sx(n.dataset.id);if(!x||x.date===last)return;last=x.date;
const name=x.date===t?'Today':x.date===ad(t,1)?'Tomorrow':fd(x.date,{weekday:'long',day:'numeric'})+(x.date<t?' · still open':'');r.before(el(`<div class="lx-group">${name}</div>`))})}

/* ---------- sheets: close button on top, main action always reachable ---------- */
function frame(){const sh=document.querySelector('.sh');if(!sh)return;
const close=sh.querySelector(':scope>button.t2[data-act=close]');if(close)close.remove();
const grab=sh.querySelector('.grab');const x=el('<button type="button" class="lx-x" data-act="close" aria-label="Close">×</button>');grab?grab.after(x):sh.prepend(x);
const main=sh.querySelector(':scope>[data-act=tsave],:scope>[data-act=rsave],:scope>[data-act=gsave],:scope>[data-act=evsave],:scope>[data-act=vsave],:scope>[data-act=addsave]');
if(main){const f=el('<div class="lx-foot"></div>');main.classList.add('w');f.appendChild(main);sh.appendChild(f)}}

LX.hooks.push(({p})=>{const app=document.getElementById('app');
app.classList.toggle('lx-week',p==='planner'&&P.mode==='week');
if(p==='today')today(app);
if(p==='routine')group(app);
app.querySelectorAll('.row [data-act=otask]').forEach(n=>{const t=tx(n.dataset.id),m=n.querySelector('.m');if(t&&m&&!t.done&&t.due&&t.due<T0()){m.textContent='Was due '+m.textContent;m.classList.add('lx-late')}});
frame()});

/* ---------- typing is never interrupted by the little pop-up message ---------- */
let lastToast=null,lastSheet=null;
const typing=()=>{const a=document.activeElement;return a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!['checkbox','file'].includes(a.type))?a:null};
const _draw=draw;draw=function(){const a=typing(),toastOnly=TOAST!==lastToast&&SH===lastSheet&&a;lastToast=TOAST;
if(toastOnly){const l=document.getElementById('layer');let t=l.querySelector('.tm');if(!TOAST){if(t)t.remove();return}
if(!t){t=el('<div class="tm" role="status"></div>');l.appendChild(t)}t.innerHTML=`<span>${esc(TOAST.m)}</span>${TOAST.u?'<button data-act="toastundo">Undo</button>':''}`;return}
const qt=document.getElementById('qt'),typed=qt?qt.value:'',f=a&&SH&&SH===lastSheet?a.dataset.f:null,same=SH===lastSheet;
lastSheet=SH;_draw();
const q2=document.getElementById('qt');if(q2&&typed&&!q2.value)q2.value=typed;
if(f&&same){const n=document.querySelector(`.sh [data-f="${f}"]`);if(n&&document.activeElement!==n)n.focus({preventScroll:true})}};

/* ---------- a double tap saves once ---------- */
const busy={};
for(const name of ['quicktask','addsave','tsave','rsave','gsave','evsave','vsave','hbadd','acctsave']){const f=A[name];if(!f)continue;
A[name]=async(...args)=>{if(busy[name])return;busy[name]=true;try{const r=f(...args);if(name==='quicktask'){const i=document.getElementById('qt');if(i)i.value=''}await r}finally{busy[name]=false}}}

/* ---------- a stray tap outside no longer throws away a half-filled form ---------- */
const dirty=e=>{if(SH&&e.target.closest&&e.target.closest('.sh'))SH._dirty=true};
document.addEventListener('input',dirty,true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act=tday],[data-act=addtpl],[data-act=rmtpl],[data-act=mdone],[data-act=addms],[data-act=mrm],[data-act=rcolor],[data-act=vrm]'))dirty(e)},true);
const _ovc=A.ovc;A.ovc=(e,n,ev)=>{if(ev.target===n&&SH&&SH._dirty)return toast('Not saved yet. Tap × to discard.');_ovc(e,n,ev)};

/* ---------- Enter key ---------- */
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const n=e.target;if(n.tagName!=='INPUT')return;
if(SH&&SH.k==='habits'&&n.dataset.f==='title'){e.preventDefault();A.hbadd()}
else if(n.id==='pw'){e.preventDefault();const b=document.querySelector('#app [data-act=signin],#app [data-act=signup]');if(b)b.click()}
else if(SH){e.preventDefault();n.blur()}});

/* ---------- a new day starts on the new day ---------- */
let day=T0();
const newDay=()=>{const t=T0();if(t===day)return;if(P.date===day){P.date=t;P.month=t.slice(0,7)}day=t;MISS=false;if(USER&&!SH&&!typing())draw()};
document.addEventListener('visibilitychange',newDay);setInterval(newDay,60000);

/* ---------- calmer movement ---------- */
let lastY=0;
window.addEventListener('scroll',()=>{if(SH)return;const y=window.scrollY,f=document.querySelector('.fab');if(f&&Math.abs(y-lastY)>6){f.classList.toggle('off',y>lastY&&y>80);lastY=y}},{passive:true});
window.addEventListener('hashchange',()=>{const a=document.getElementById('app');a.classList.remove('lx-in');void a.offsetWidth;a.classList.add('lx-in');setTimeout(()=>a.classList.remove('lx-in'),300)});

if(USER&&!SH)draw();
})();
