(()=>{'use strict';
/* LUMA more: focus timer, rest day, last-time notes, free time today */
const{el,mins,hm}=LX;
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};

/* ---------- focus timer (keeps running when the sheet is closed) ---------- */
let F=null,AUD=null;
LX.fx=()=>F;LX.fxSet=v=>{F=v};
const left=()=>F?(F.left!=null?F.left:F.endAt-Date.now()):0;
function wav(){const sr=22050,n=Math.floor(sr*1.2),f=new Float32Array(n);
[[523.25,0],[659.25,.15],[783.99,.3]].forEach(([hz,d])=>{const s0=Math.floor(d*sr);for(let i=0;s0+i<n;i++){const t=i/sr;f[s0+i]+=Math.sin(6.2832*hz*t)*.4*Math.min(1,i/(sr*.01))*Math.exp(-t*5)}});
const b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function ding(){try{if(localStorage.getItem('luma_fx')!=='off'){if(!AUD){AUD=new Audio(wav());AUD.setAttribute('playsinline','')}AUD.currentTime=0;const p=AUD.play();if(p&&p.catch)p.catch(()=>{})}if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}}
setInterval(()=>{if(!F)return;const r=left();
document.querySelectorAll('.fxt').forEach(n=>n.textContent=F.fired?'Time is up':mmss(r));
if(!F.fired&&F.left==null&&r<=0){F.fired=true;ding();document.querySelectorAll('.fxt').forEach(n=>n.textContent='Time is up');if(!SH)toast('Focus time is up. Nice work.')}},500);

A.fxstart=e=>{const x=sx(e.id);if(!x)return;if(F&&F.id!==x.id)return toast('Another focus timer is running');
if(!F||F.id!==x.id){const m=+x.minutes||25;F={id:x.id,total:m*60000,endAt:Date.now()+m*60000,left:null,fired:false}}open('focus',{id:x.id})};
A.fxopen=()=>F&&open('focus',{id:F.id});
A.fxp=()=>{if(!F||F.fired)return;if(F.left==null)F.left=F.endAt-Date.now();else{F.endAt=Date.now()+F.left;F.left=null}draw()};
A.fx5=()=>{if(!F)return;if(F.left!=null)F.left+=3e5;else F.endAt+=3e5;F.fired=false;draw()};
A.fxstop=()=>{F=null;close()};
A.fxdone=async()=>{const id=F&&F.id,x=id&&sx(id);F=null;if(x&&x.state!=='done')await A.tsess({id});close()};
LX.sheets.focus=d=>{const x=sx(d.id);if(!x||!F)return `<h2>Focus</h2><div class="m">No timer running.</div>`;
return `<h2>${esc(x.title)}</h2><div class="m">One thing at a time. Put the phone down if you can.</div><div class="card" style="text-align:center"><div class="rc-big fxt" style="font-size:64px">${F.fired?'Time is up':mmss(left())}</div></div>
<div class="r g8"><button class="btn s fl" data-act="fxp">${F.left!=null?'Resume':'Pause'}</button><button class="btn s fl" data-act="fx5">+5 min</button></div>
<button class="btn w" data-act="fxdone">Finish and mark done</button><button class="btn t2" data-act="fxstop">Stop timer</button>`};

/* ---------- rest day: skip today's sessions without it counting as missed ---------- */
A.rest=async()=>{const t=T0(),ids=S.sessions.filter(x=>x.date===t&&x.state==='planned'&&live(x)).map(x=>x.id);
for(const id of ids){const x=sx(id);x.state='skipped';x.rested=true;await put('sessions',x)}
S.set.rest={date:t,ids};await saveSet();draw();toast('Rest day. Nothing counts as missed.')};
A.unrest=async()=>{const r=S.set.rest;if(!r)return;for(const id of r.ids){const x=sx(id);if(x&&x.rested){x.state='planned';delete x.rested;await put('sessions',x)}}S.set.rest=null;await saveSet();draw()};

/* ---------- let go of everything missed ---------- */
const missedNow=()=>S.sessions.filter(x=>x.state==='planned'&&x.date<T0()&&live(x));
A.letgoall=async()=>{const l=missedNow();if(!l.length)return;const ids=l.map(x=>x.id);
for(const x of l){x.state='skipped';x.letgo=true;await put('sessions',x)}
S.set.letgo={date:T0(),ids};await saveSet();draw();toast('Let go. Fresh start.')};
A.unletgo=async()=>{const r=S.set.letgo;if(!r)return;for(const id of r.ids){const x=sx(id);if(x&&x.letgo){x.state='planned';delete x.letgo;await put('sessions',x)}}S.set.letgo=null;await saveSet();draw()};

/* ---------- free time today ---------- */
function gaps(){const t=T0(),now=new Date(),from=Math.max(420,t===T0()?now.getHours()*60+now.getMinutes():0),busy=[];
for(const e of LX.evs(t))if(e.allDay)return{all:true,gaps:[]};else busy.push([mins(e.from),mins(e.to)]);
S.sessions.filter(x=>x.date===t&&x.time&&x.state!=='skipped'&&live(x)).forEach(x=>busy.push([mins(x.time),mins(x.time)+Math.max(+x.minutes||0,5)]));
busy.sort((a,b)=>a[0]-b[0]);const out=[];let c=from;
for(const[a,b]of busy){if(a-c>=20)out.push([c,a]);c=Math.max(c,b)}if(1320-c>=20)out.push([c,1320]);return{all:false,gaps:out}}

/* ---------- hooks ---------- */
LX.hooks.push(({p})=>{const app=document.getElementById('app');
if(SH&&SH.k==='sess'){const x=sx(SH.d.id),b=document.querySelector('.sh [data-act=sdone]');
if(x&&b&&x.state==='planned'){if(!(F&&F.id!==x.id))b.after(el(`<button class="btn s w" data-act="fxstart" data-id="${x.id}">${F&&F.id===x.id?'Open focus timer':'Start focus timer · '+(+x.minutes||25)+' min'}</button>`));
const prev=x.templateId&&S.sessions.filter(o=>o.templateId===x.templateId&&o.id!==x.id&&o.date<x.date&&(o.progress||'').trim()).sort((a,b)=>b.date.localeCompare(a.date))[0];
const ta=document.querySelector('.sh textarea[data-f=progress]');
if(prev&&ta)ta.parentElement.before(el(`<div class="card" style="background:#F4F0E8"><div class="l" style="padding:0">Last time · ${fd(prev.date,{day:'numeric',month:'short'})}</div><div class="t" style="font-weight:600;white-space:pre-wrap">${esc(prev.progress)}</div></div>`))}}
if(p!=='today')return;const days=app.querySelector('.days');if(!days)return;
const end=app.querySelector(':scope>.fab')||app.querySelector(':scope>nav');
if(F&&!F.fired){const c=el(`<button class="card r sp" data-act="fxopen" style="background:#ECE9FB;width:100%;text-align:left"><div><div class="t">Focus running</div><div class="m">${esc((sx(F.id)||{}).title||'')}</div></div><span class="d fxt" style="font-size:24px">${mmss(left())}</span></button>`);days.after(c)}
const lg=S.set.letgo;
if(lg&&lg.date===T0()&&lg.ids.some(id=>{const x=sx(id);return x&&x.letgo}))days.after(el(`<div class="card r sp" style="background:#E8F3EC"><div><div class="t">Let go. Fresh start.</div><div class="m">Missed sessions are set aside. Nothing counts against you.</div></div><button class="btn t2 sm" data-act="unletgo">Undo</button></div>`));
const r=S.set.rest;
if(r&&r.date===T0())days.after(el(`<div class="card r sp" style="background:#E8F3EC"><div><div class="t">Rest day</div><div class="m">Today's sessions are set aside. No pressure.</div></div><button class="btn t2 sm" data-act="unrest">Undo</button></div>`));
else{const open=S.sessions.some(x=>x.date===T0()&&x.state==='planned'&&live(x));
const g=gaps();const untimed=S.sessions.filter(x=>x.date===T0()&&x.state==='planned'&&!x.time&&live(x));
if(!g.all&&untimed.length&&g.gaps.length){const tot=untimed.reduce((a,x)=>a+(+x.minutes||0),0);
const rd=m=>Math.ceil(m/15)*15,gs=g.gaps.map(([a,b])=>[rd(a),b]).filter(([a,b])=>b-a>=30),H=m=>hm(m).replace(/^0/,'');
if(gs.length){const [a0,b0]=gs[0],ln=Math.round((b0-a0)/6)/10,more=gs.length-1;
const c=el(`<div class="card" style="padding:14px 16px"><div class="l" style="padding:0">Free time today</div><div class="t" style="margin-top:4px;font-weight:600">${H(a0)} – ${H(b0)} <span class="m" style="font-weight:500">(${ln<=1?Math.round(b0-a0)+' min':ln+' h'})</span></div><div class="m" style="margin-top:4px">${more>0?'+ '+more+' more open window'+(more>1?'s':'')+' · ':''}${untimed.length} to fit in${tot?' · ~'+tot+' min':''}</div></div>`);
const anchor=[...app.querySelectorAll(':scope>.card')].find(k=>[...k.querySelectorAll(':scope>.l')].some(l=>l.textContent==='Sessions'));(anchor||days).after(c)}}
const rc=[...app.querySelectorAll(':scope>.card')].find(k=>k.querySelector('[data-act=reset]'));
if(open&&rc)rc.after(el(`<button class="btn t2 w" data-act="rest">Take a rest day</button>`))}
});
if(USER&&!SH)draw();
})();
