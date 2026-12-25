(()=>{'use strict';
/* LUMA weekly review. Route: #/week/YYYY-MM-DD (first day of the week). Encouraging, never guilt-based. */
const{el}=LX;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const seenKey=w=>'luma_week_seen_'+(USER?USER.id:'')+'_'+w;
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const tile=(l,v,s)=>`<div class="card"><div class="l" style="padding:0">${l}</div><div class="rc-v" style="font-family:'Bricolage Grotesque',Manrope,sans-serif;font-weight:600;font-size:24px;line-height:1.15;margin:4px 0 2px">${esc(v)}</div><div class="m">${esc(s)}</div></div>`;

function stats(w){const t=T0(),e=ad(w,6),inW=d=>!!d&&d>=w&&d<=e;
const pl=S.sessions.filter(x=>live(x)&&x.state!=='skipped'&&inW(x.date)&&(x.date<t||x.state==='done'));
const done=pl.filter(x=>x.state==='done');
const tasks=S.tasks.filter(x=>x.done&&inW(x.doneDate));
const days={},wd=[0,0,0,0,0,0,0];
const add=d=>{if(!inW(d))return;days[d]=(days[d]||0)+1;wd[dow(d)]++};
S.sessions.filter(x=>x.state==='done'&&live(x)).forEach(x=>add(x.doneDate||x.date));tasks.forEach(x=>add(x.doneDate));
const rs=S.routines.map(r=>{const a=pl.filter(x=>x.routineId===r.id),n=a.filter(x=>x.state==='done').length;return{name:r.name,d:n,n:a.length,p:a.length?n/a.length:0}}).filter(r=>r.d>0);
rs.sort((a,b)=>(b.n>=2)-(a.n>=2)||b.p-a.p||b.d-a.d);
const hids=new Set(S.habits.map(h=>h.id));let hd=0,hp=0;
for(let d=w;d<=e&&d<=t;d=ad(d,1)){if(S.habits.length){hp+=S.habits.length;const l=S.habitlog.find(x=>x.id===d);if(l)hd+=l.done.filter(i=>hids.has(i)).length}}
const top=Math.max(...wd);
/* routine that could use a lighter plan: planned 2+, finished under half */
const soft=S.routines.map(r=>{const a=pl.filter(x=>x.routineId===r.id);return{name:r.name,n:a.length,p:a.length?a.filter(x=>x.state==='done').length/a.length:1}}).filter(r=>r.n>=2&&r.p<.5).sort((a,b)=>a.p-b.p)[0]||null;
return{planned:pl.length,done:done.length,tasks:tasks.length,rate:pl.length?Math.round(done.length*100/pl.length):null,active:Object.keys(days).length,routine:rs[0]||null,
day:top?DN.filter((_,i)=>wd[i]===top):[],dayN:top,total:wd.reduce((n,x)=>n+x,0),hd,hp,soft}}

function verdict(s,early){
if(early&&s.rate!==null&&s.rate<40)return['In progress','Still early. There is plenty of week left, and every session counts.'];
if(s.rate===null)return s.total?['Good','You got things done this week. Add a routine whenever you want a plan to measure against.']:null;
if(s.rate>=70)return['Solid','You showed up for most of what you planned. That is real consistency.'];
if(s.rate>=40)return['Good','You kept things moving. Every finished session counts.'];
return['Rebuilding',s.done?'You kept a thread going, and that is what you build from.':'A quiet week is part of the story. One small session is a great restart.']}

function compare(s,w){const p=stats(ad(w,-7));
if(s.rate===null||p.rate===null)return['First marks','Next week there will be one to compare with.'];
const d=s.rate-p.rate;
if(d>0)return['+'+d+' points','Up from '+p.rate+'% last week. Nice lift.'];
if(d===0)return['Steady','Same '+s.rate+'% as last week.'];
return[s.rate+'% now','Last week was '+p.rate+'%. Weeks have different shapes.']}

const label=w=>fd(w,{day:'numeric',month:'short'})+' – '+fd(ad(w,6),{day:'numeric',month:'short'});
V.week=id=>{const cw=wst(T0()),w=/^\d{4}-\d\d-\d\d$/.test(id||'')&&id<=cw?wst(id):cw,cur=w===cw,s=stats(w),v=verdict(s,cur&&ad(w,6)!==T0());
const nav=`<div class="m" style="font-weight:800"><a href="#/progress" style="text-decoration:none">‹ Progress</a></div><div class="r sp"><button class="btn s sm" data-act="wknav" data-w="${ad(w,-7)}" aria-label="Previous week">‹</button><span class="t">${label(w)}${cur?' · so far':''}</span><button class="btn s sm" data-act="wknav" data-w="${ad(w,7)}" aria-label="Next week" ${cur?'disabled style="opacity:.35"':''}>›</button></div>`;
const head=hdr('Weekly review','A look back, in a kind way');
if(!v)return head+nav+empty('Nothing to review yet','Complete a session or task and this week will fill in.','');
const c=compare(s,w),r=s.routine;
const next=s.soft?`Next week, maybe a lighter plan for ${esc(s.soft.name)}. A 5-minute version still counts.`:s.rate!==null&&s.rate>=70?'Keep the same rhythm next week. It is working.':'Pick one small thing to protect next week. That is enough.';
return head+nav+`<div class="card rc-hero"><div class="l" style="padding:0">${cur?'So far':'Your week'}</div><div class="rc-big">${v[0]}</div><div class="t" style="font-weight:600;margin-top:6px">${esc(v[1])}</div></div>
<div class="card"><div class="l" style="padding:0">Completion</div><div class="rc-big" style="font-size:44px">${s.rate===null?'–':s.rate+'%'}</div><div class="m" style="margin-bottom:8px">${s.planned?s.done+' of '+plural(s.planned,'planned session'):'No planned sessions'}${s.tasks?' · '+plural(s.tasks,'task')+' done':''}</div><div class="bar"><i style="width:${s.rate||0}%"></i></div></div>
<div class="rc-grid">${tile('Active days',s.active+' of 7','You did something on '+plural(s.active,'day'))}
${tile('Best day',s.day.length===0?'–':s.day.length>2?'Spread out':s.day.join(' & '),s.day.length>2?'Several days share the lead':plural(s.dayN,'completion'))}
${tile('Most consistent',r?r.name:'–',r?r.d+' of '+r.n+' sessions':'A routine will show here')}
${S.habits.length?tile('Must-dos',s.hd+' of '+s.hp,'Small daily things add up'):tile('Vs last week',c[0],c[1])}</div>
${S.habits.length?`<div class="card"><div class="l" style="padding:0">Vs last week</div><div class="rc-v" style="font-family:'Bricolage Grotesque',Manrope,sans-serif;font-weight:600;font-size:24px;margin:4px 0 2px">${esc(c[0])}</div><div class="m">${esc(c[1])}</div></div>`:''}
<div class="card" style="background:#ECE9FB"><div class="l" style="padding:0">For next week</div><div class="t" style="font-weight:600;margin-top:4px">${next}</div></div>`};
A.wknav=e=>{if(e.w<=wst(T0()))location.hash='#/week/'+e.w};

/* entry points */
const _pr=V.progress;V.progress=id=>_pr(id)+`<a class="card r sp" href="#/week/${wst(T0())}" style="text-decoration:none;color:inherit"><div><div class="t">Weekly review</div><div class="m">This week so far, and earlier weeks</div></div><span class="m" style="font-size:20px">›</span></a>`;
/* Today banner: on the last day of the week, and for 2 days after, until opened */
function due(){const t=T0(),cw=wst(t);const k=ad(cw,6)===t?cw:t<=ad(cw,1)?ad(cw,-7):null;return k&&!get(seenKey(k))&&verdict(stats(k))?k:null}
const _td=V.today;V.today=id=>{const h=_td(id),w=due();return w?h.replace('<div class="days">',`<a class="card r sp" href="#/week/${w}" style="text-decoration:none;color:inherit;background:#E8F3EC"><div><div class="t">Your week in review is ready</div><div class="m">${label(w)} · see what went well</div></div><span class="m" style="font-size:20px">›</span></a><div class="days">`):h};

LX.hooks.push(({p,id})=>{if(p!=='week')return;const a=document.querySelector('nav a[href="#/progress"]');if(a)a.classList.add('on');
const cw=wst(T0()),w=id&&/^\d{4}-\d\d-\d\d$/.test(id)&&id<=cw?wst(id):cw;
if((w<cw||ad(cw,6)===T0())&&verdict(stats(w)))set(seenKey(w),'1')});
if(USER&&!SH)draw();
})();
