(()=>{'use strict';
/* LUMA plan: events / busy times, clash handling, routine slot conflicts, daily must-dos */
const{mins,hm,el,diff,when}=LX;
const dur=x=>Math.max(+x.minutes||0,5);
const over=(a,al,b,bl)=>a<b+bl&&b<a+al;
const span=e=>e.allDay?[0,1440]:[mins(e.from),Math.max(mins(e.to)-mins(e.from),5)];
const on=(e,d)=>e.date===d||(e.weekly&&d>e.date&&dow(d)===dow(e.date));
const evs=d=>S.events.filter(e=>on(e,d)).sort((a,b)=>span(a)[0]-span(b)[0]);
const label=e=>e.allDay?'All day':e.from+'–'+e.to;
LX.evs=evs;LX.on=on;
const hit=x=>evs(x.date).filter(e=>e.allDay||(x.time&&over(mins(x.time),dur(x),...span(e))));
const clashes=d=>d<T0()?[]:S.sessions.filter(x=>x.date===d&&x.state==='planned'&&live(x)&&!x.clashOk&&hit(x).length).sort(sort);

/* first free start after the events, skipping other sessions */
function freeAfter(x){const h=hit(x);if(!h.length||h.some(e=>e.allDay))return null;
let s=Math.max(...h.map(e=>span(e)[0]+span(e)[1]));
const busy=[...evs(x.date).filter(e=>!e.allDay).map(span),...S.sessions.filter(o=>o.id!==x.id&&o.date===x.date&&o.time&&o.state!=='skipped'&&live(o)).map(o=>[mins(o.time),dur(o)])].sort((a,b)=>a[0]-b[0]);
for(const[b,l]of busy)if(over(s,dur(x),b,l))s=b+l;
return s+dur(x)<=1440?s:null}
const moved=x=>{x.origDate=x.origDate||x.date;x.moved=true};
async function resolve(x,how){
if(how==='after'){const s=freeAfter(x);if(s===null)return false;moved(x);x.time=hm(s)}
if(how==='tomorrow'){moved(x);x.date=ad(x.date,1)}
if(how==='mini'){x.fullMinutes=x.fullMinutes||x.minutes;x.minutes=5;x.moved=true;x.clashOk=true}
if(how==='skip')x.state='skipped';
if(how==='keep'){x.clashOk=true;x.moved=true}
await put('sessions',x);return true}
A.clopen=e=>open('clash',{id:e.id});
A.cl=async e=>{const x=sx(e.id);if(!x)return close();if(!await resolve(x,e.how))return toast('No free time left that day');close();toast({after:'Moved to '+x.time,tomorrow:'Moved to tomorrow',mini:'5-minute version. It still counts.',skip:'Skipped for today',keep:'Kept as planned'}[e.how])};
A.clall=async e=>{let n=0,left=0;for(const x of clashes(e.d))await resolve(x,'after')?n++:left++;draw();toast(n+' moved'+(left?', '+left+' need another option':''))};
A.minisess=async()=>{const x=sx(SH.d.id);await resolve(x,'mini');close();toast('5-minute version. It still counts.')};

/* ---------- events ---------- */
A.newevent=e=>open('event',{isNew:true,id:uid(),title:'',date:(e&&e.d)||T0(),from:'09:00',to:'10:00',allDay:false,weekly:false,important:false});
A.editevent=e=>{const v=S.events.find(x=>x.id===e.id);if(v)open('event',{...v})};
A.evsave=async()=>{const{isNew,...v}=SH.d;v.title=v.title.trim();if(!v.title||!v.date)return toast('Add a title and date');
if(!v.allDay&&(!v.from||!v.to||mins(v.to)<=mins(v.from)))return toast('End time must be after start time');
await put('events',v);let d=v.date;if(v.weekly)while(d<T0())d=ad(d,7);
if(clashes(d).length)open('clashday',{d});else close()};
A.evdel=async()=>{await del('events',SH.d.id);close()};

/* ---------- daily must-dos ---------- */
const log=d=>S.habitlog.find(x=>x.id===d);
const done=(d,id)=>!!(log(d)&&log(d).done.includes(id));
const streak=id=>{let n=0,d=done(T0(),id)?T0():ad(T0(),-1);while(done(d,id)){n++;d=ad(d,-1)}return n};
LX.habitsLeft=()=>S.habits.filter(h=>!done(T0(),h.id)).length;
A.hb=async e=>{const l=log(T0())||{id:T0(),done:[]},i=l.done.indexOf(e.id);i<0?l.done.push(e.id):l.done.splice(i,1);await put('habitlog',l);draw();if(i<0&&!LX.habitsLeft())toast('All must-dos done. Nice.')};
A.habits=()=>open('habits',{title:''});
A.hbadd=async()=>{const t=(SH.d.title||'').trim();if(!t)return;await put('habits',{id:uid(),title:t,at:Date.now()});SH.d.title='';draw()};
A.hbdel=async e=>{await del('habits',e.id);draw()};
const habits=()=>S.habits.slice().sort((a,b)=>(a.at||0)-(b.at||0));

/* ---------- extra sheets (drawn inside the app's own sheet frame) ---------- */
LX.sheets={};
const _sheet=sheet;sheet=function(){const f=SH&&LX.sheets[SH.k];if(!f)return _sheet();return `<div class="ov" data-act="ovc"><div class="sh" role="dialog" aria-modal="true"><div class="grab"></div>${f(SH.d)}<button class="btn t2" data-act="close">Close</button></div></div>`};
const check=(f,v,l)=>`<label class="r g8" style="text-transform:none;letter-spacing:0;font-size:14px"><input type="checkbox" data-f="${f}" ${v?'checked':''} style="width:20px;height:20px">${l}</label>`;
LX.check=check;
LX.sheets.event=d=>`<h2>${d.isNew?'Add event or busy time':'Event'}</h2>${fld('What','title',d.title,'text','placeholder="e.g. Family event, Exam, Class"')}${fld('Date','date',d.date,'date')}<div class="r g8"><div class="fl">${fld('From','from',d.from||'','time')}</div><div class="fl">${fld('To','to',d.to||'','time')}</div></div>${check('allDay',d.allDay,'All day')}${check('weekly',d.weekly,'Repeats every week')}${check('important',d.important,'Important date (remind me ahead)')}<button class="btn w" data-act="evsave">Save</button>${d.isNew?'':'<button class="btn bad w" data-act="evdel">Delete event</button>'}`;
const opts=x=>{const s=freeAfter(x);return `<div class="r g8" style="flex-wrap:wrap">${s!==null?`<button class="btn sm" data-act="cl" data-how="after" data-id="${x.id}">After event · ${hm(s)}</button>`:''}<button class="btn s sm" data-act="cl" data-how="mini" data-id="${x.id}">5-min version</button><button class="btn s sm" data-act="cl" data-how="tomorrow" data-id="${x.id}">Tomorrow</button><button class="btn s sm" data-act="cl" data-how="skip" data-id="${x.id}">Skip</button><button class="btn t2 sm" data-act="cl" data-how="keep" data-id="${x.id}">Keep anyway</button></div>`};
LX.sheets.clash=d=>{const x=sx(d.id);if(!x)return '';return `<h2>${esc(x.title)}</h2><div class="lx-warn">Overlaps ${hit(x).map(e=>esc(e.title)+' ('+label(e)+')').join(', ')}</div><div class="m">Pick what fits today. A short version still counts as progress.</div>${opts(x)}`};
LX.sheets.clashday=d=>{const c=clashes(d.d);return `<h2>${c.length?'Make room':'All sorted'}</h2><div class="m">${fd(d.d,{weekday:'long',day:'numeric',month:'short'})}${c.length?' · '+c.length+' session'+(c.length>1?'s':'')+' overlap your event':''}</div>${c.map(x=>`<div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="t">${esc(x.title)} <span class="m">${x.time||''}</span></div>${opts(x)}</div>`).join('')}${c.length>1?`<button class="btn w" data-act="clall" data-d="${d.d}">Move all after the event</button>`:''}`};
/* inside clashday the sheet stays open until everything is handled */
const _cl=A.cl;A.cl=async e=>{if(SH&&SH.k==='clashday'){const x=sx(e.id);if(!await resolve(x,e.how))return toast('No free time left that day');draw()}else await _cl(e)};
LX.sheets.habits=d=>`<h2>Every day must-dos</h2><div class="m">Small things you want done daily. No time, no routine.</div>${habits().map(h=>`<div class="r sp card"><span class="t fl">${esc(h.title)}</span><button class="btn t2 sm" data-act="hbdel" data-id="${h.id}">Remove</button></div>`).join('')}<div class="r g8"><div class="fl"><input type="text" data-f="title" value="${esc(d.title)}" placeholder="e.g. Screen time under 5 hours" aria-label="New must-do"></div><button class="btn sm" data-act="hbadd">Add</button></div>`;

/* ---------- routine slot conflicts ---------- */
function slotHits(d,i,j){const x=d.templates[i];if(!x.time)return{hard:[],soft:[]};const a=mins(x.time),al=dur(x),hard=[];
const chk=(t,rn)=>{if(t.time&&t.days.includes(j)&&over(a,al,mins(t.time),dur(t)))hard.push(`${t.name||'another session'}${rn?' ('+rn+')':''} ${t.time}`)};
S.routines.filter(r=>r.id!==d.id&&r.status==='active').forEach(r=>r.templates.forEach(t=>chk(t,r.name)));
d.templates.forEach((t,k)=>{if(k!==i)chk(t,'')});
const soft=S.events.filter(e=>dow(e.date)===j&&(e.weekly||(e.date>=T0()&&diff(T0(),e.date)<=56))&&!e.allDay&&over(a,al,...span(e))).map(e=>e.title+' '+label(e)+(e.weekly?' weekly':' on '+fd(e.date,{day:'numeric',month:'short'})));
return{hard,soft}}
function paint(){if(!SH||SH.k!=='routine')return;const d=SH.d;
d.templates.forEach((x,i)=>{const chips=[...document.querySelectorAll(`.sh [data-act=tday][data-i="${i}"]`)];if(!chips.length)return;
const card=chips[0].closest('.card');let w=card.querySelector('.lx-warn');const msg=[];
chips.forEach(c=>{const j=+c.dataset.j,h=slotHits(d,i,j),sel=x.days.includes(j);c.classList.toggle('clash',h.hard.length>0);
if(sel&&h.hard.length)msg.push(DN[j]+': time already used by '+h.hard.join(', '));if(sel&&h.soft.length)msg.push(DN[j]+': you are busy with '+h.soft.join(', ')+'. You can adjust it on the day.')});
if(!msg.length){if(w)w.remove();return}if(!w){w=el('<div class="lx-warn" role="alert"></div>');chips[0].parentElement.after(w)}w.innerHTML=msg.map(esc).join('<br>')})}
['input','change'].forEach(n=>document.addEventListener(n,ev=>{if(ev.target.dataset&&ev.target.dataset.f&&/templates\.\d+\.(time|minutes|name)/.test(ev.target.dataset.f))paint()}));
/* block only newly created overlaps between routines, so old schedules can still be edited */
const _rs=A.rsave;A.rsave=async()=>{const d=SH.d,old=rt(d.id);
for(let i=0;i<d.templates.length;i++){const t=d.templates[i];if(!t.name.trim()||!t.time)continue;const o=old&&old.templates.find(y=>y.id===t.id);
for(const j of t.days){if(o&&o.time===t.time&&+o.minutes===+t.minutes&&o.days.includes(j))continue;const h=slotHits(d,i,j).hard;if(h.length)return toast(DN[j]+' '+t.time+' is taken by '+h[0])}}
await _rs()};
/* one-off sessions and reschedules: warn once, then allow */
const busyAt=(id,date,time,m)=>{if(!time)return'';const a=mins(time),al=Math.max(+m||0,5);const o=S.sessions.find(x=>x.id!==id&&x.date===date&&x.time&&x.state==='planned'&&live(x)&&over(a,al,mins(x.time),dur(x)));if(o)return o.title;const e=evs(date).find(e=>over(a,al,...span(e)));return e?e.title:''};
for(const[name,info]of [['addsave',d=>[d.id,d.date,d.time,d.minutes]],['smove',d=>[d.id,d.date,d.time,d.minutes]]]){const f=A[name];A[name]=async()=>{const d=SH.d,b=busyAt(...info(d)),k=d.date+d.time;if(b&&d.warned!==k){d.warned=k;return toast('Overlaps '+b+'. Tap again to keep it.')}await f()}}

/* ---------- screen additions ---------- */
const clashCard=d=>{const c=clashes(d);if(!c.length)return null;return el(`<div class="card lx-red"><div class="t">${c.length} session${c.length>1?'s':''} overlap your plans</div><div class="m">${evs(d).map(e=>esc(e.title)+' '+label(e)).join(' · ')}</div>${c.map(x=>`<div class="row"><div class="fl"><div class="t">${esc(x.title)}</div><div class="m">${x.time||'Any time'}</div></div><button class="btn sm" data-act="clopen" data-id="${x.id}">Adjust</button></div>`).join('')}</div>`)};
const evCard=d=>{const e=evs(d);return e.length?el(`<div class="card lx-h" style="background:#FFF4E2">${e.map(v=>`<div class="row" data-act="editevent" data-id="${v.id}" role="button" tabindex="0"><div class="fl"><div class="t">${v.important?'★ ':''}${esc(v.title)}</div><div class="m">${label(v)}${v.weekly?' · weekly':''}</div></div></div>`).join('')}</div>`):null};
const habitCard=()=>{const h0=habits(),n=h0.filter(x=>done(T0(),x.id)).length,h=[...h0.filter(x=>!done(T0(),x.id)),...h0.filter(x=>done(T0(),x.id))];return el(h.length?`<div class="card lx-h"><div class="r sp" style="padding-top:6px"><span class="l" style="padding:0">Every day · ${n===h.length?'all done':n+'/'+h.length}</span><button class="btn t2 sm" data-act="habits">Edit</button></div>${h.map(x=>{const dn=done(T0(),x.id);return `<div class="row${dn?' hd':''}">${ckb(dn,'hb',x.id,x.title)}<div class="fl t">${esc(x.title)}</div>${!dn&&streak(x.id)>1?`<span class="pill n">${streak(x.id)} days</span>`:''}</div>`}).join('')}</div>`:`<div class="card r sp"><div class="fl"><div class="t">Every day must-dos</div><div class="m">Screen time, gratitude, water…</div></div><button class="btn s sm" data-act="habits">+ Add</button></div>`)};
LX.hooks.push(({p})=>{const app=document.getElementById('app');paint();
if(SH&&SH.k==='sess'){const x=sx(SH.d.id),b=document.querySelector('.sh [data-act=sdone]');if(x&&b&&x.state==='planned'&&x.minutes!==5)b.after(el('<button class="btn s w" data-act="minisess">Only got 5 minutes? Do a mini version</button>'))}
if(SH&&SH.k==='add'){const h=document.querySelector('.sh h2');if(h)h.after(el('<button class="btn s w" data-act="newevent">Event or busy time</button>'))}
if(p==='today'){const days=app.querySelector('.days');if(!days)return;let at=days;
for(const c of [clashCard(T0()),evCard(T0()),habitCard()])if(c){at.after(c);at=c}}
if(p==='planner'){document.querySelectorAll('#app .grid7 [data-day]').forEach(b=>{const e=evs(b.dataset.d);if(e.length){b.style.boxShadow='inset 0 -4px 0 '+(e.some(v=>v.important)?'#D9915F':'#E3A94B')}});
const add=app.querySelector('[data-act=addsess].w');
if(P.mode==='day'&&add){for(const c of [clashCard(P.date),evCard(P.date)])if(c)add.before(c);add.after(el(`<button class="btn s w" data-act="newevent" data-d="${P.date}">Add event or busy time</button>`))}
if(P.mode==='week'){app.querySelectorAll('[data-act=addsess]').forEach(b=>{const d=b.dataset.d,card=b.closest('.card');for(const v of evs(d))card.appendChild(el(`<div class="row" data-act="editevent" data-id="${v.id}"><div class="fl"><div class="t">${v.important?'★ ':''}${esc(v.title)}</div><div class="m">${label(v)}</div></div></div>`))})}
if(P.mode==='month'){const card=app.querySelector('.grid7:last-of-type');if(card)card.closest('.card').after(el(`<button class="btn s w" data-act="newevent">Add important date or event</button>`))}}
document.querySelectorAll('#app .row [data-act=osess]').forEach(n=>{const x=sx(n.dataset.id);if(x&&x.date>=T0()&&x.state==='planned'&&!x.clashOk){const h=hit(x);if(h.length)n.appendChild(el(`<div class="m" style="color:#9A3F22">Overlaps ${esc(h[0].title)}</div>`))}})});
})();
