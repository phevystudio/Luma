(()=>{'use strict';
/* LUMA push: turn on notifications for this device */
const{el}=LX;
const ok=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
let SUB=null,BUSY=false;
const devId=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.endpoint)))].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('');
const call=async body=>{const{data,error}=await sb.functions.invoke('remind',{body});if(error)throw error;return data};
const mine=async()=>SUB?S.push.find(x=>x.sub&&x.sub.endpoint===SUB.endpoint):null;
let REC=null;
async function refreshSub(){if(!ok())return;const r=await navigator.serviceWorker.getRegistration();SUB=r?await r.pushManager.getSubscription():null;const rec=await mine();if(rec&&rec.affirm===undefined){rec.affirm='08:00';put('push',rec).catch(()=>{})}
if(rec!==REC){REC=rec;if(route().p==='me'&&!SH)draw()}}
const b64=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
/* iPhone only allows subscribing right after the tap, so fetch the key and start the worker beforehand */
let KEY=null,PREP=null;
const prepare=()=>PREP||(PREP=(async()=>{KEY=(await call({action:'key'})).key;await navigator.serviceWorker.register('/sw.js');return navigator.serviceWorker.ready})().catch(e=>{PREP=null;throw e}));
A.pushon=async()=>{if(BUSY)return;BUSY=true;try{
if(await Notification.requestPermission()!=='granted')return toast('Allow notifications in iPhone Settings for LUMA');
const r=await prepare();
SUB=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(KEY)});
const rec={id:await devId(SUB),sub:SUB.toJSON(),tz:Intl.DateTimeFormat().resolvedOptions().timeZone,nudge:'20:00',affirm:'08:00'};await put('push',rec);REC=rec;draw();
await call({action:'test'});toast('Reminders are on. A test is on its way.')}
catch(e){console.error(e);toast('Could not turn on reminders. Try again.')}finally{BUSY=false}};
A.pushtest=async()=>{try{const r=await call({action:'test'});toast(r.sent?'Test sent':'No device reached. Turn reminders off and on.')}catch(e){toast('Could not send the test')}};
A.pushoff=async()=>{if(REC)await del('push',REC.id);if(SUB)await SUB.unsubscribe().catch(()=>{});SUB=null;REC=null;draw()};
A.affirm=async(e,n)=>{if(REC){REC.affirm=n.value;await put('push',REC)}};
A.nudge=async(e,n)=>{if(REC){REC.nudge=n.value;await put('push',REC)}};
const _so=A.signout;A.signout=async()=>{try{if(REC)await del('push',REC.id);if(SUB)await SUB.unsubscribe()}catch(e){}SUB=null;REC=null;await _so()};
LX.hooks.push(({p})=>{if(p!=='me'&&p!=='settings')return;const at=[...document.querySelectorAll('#app .card')].find(c=>/Your data/.test(c.textContent));if(!at)return;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
let body;if(!ok())body=`<div class="m">${standalone?'This device does not support notifications (iPhone needs iOS 16.4 or newer).':'On iPhone, open LUMA from the Home Screen icon (Safari → Share → Add to Home Screen), then turn reminders on here.'}</div>`;
else if(!REC)body=`<div class="m" style="margin-bottom:8px">One short encouraging line each morning, due to-dos, milestones (2 weeks, 3 days, on the day) and important dates.</div><button class="btn w" data-act="pushon">Turn on reminders</button>`;
else body=`<label for="afm">Daily encouragement</label><select id="afm" data-act="affirm">${['','07:00','08:00','09:00','12:00','18:00'].map(v=>`<option value="${v}" ${(REC.affirm||'')===v?'selected':''}>${v||'Off'}</option>`).join('')}</select><div class="m" style="margin:4px 0 10px">One short, honest line a day. No streak talk.</div><label for="ndg">Evening nudge for unfinished must-dos</label><select id="ndg" data-act="nudge">${['','19:00','20:00','21:00','22:00'].map(v=>`<option value="${v}" ${REC.nudge===v?'selected':''}>${v||'Off'}</option>`).join('')}</select><div class="r g8" style="margin-top:8px"><button class="btn s fl" data-act="pushtest">Send a test</button><button class="btn s fl" data-act="pushoff">Turn off</button></div>`;
at.before(el(`<div class="card"><div class="t" style="margin-bottom:4px">Reminders</div>${body}</div>`));if(ok()&&!REC)prepare().catch(()=>{});refreshSub().catch(()=>{})});
/* last module: paint once more now that every hook is registered */
if(USER&&!SH)draw();
})();
