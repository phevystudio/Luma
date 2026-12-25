(()=>{'use strict';
/* LUMA monthly recap. Loaded after app.html + extras. Route: #/recap/YYYY-MM */
const st=document.createElement('style');st.textContent=`
.rc-hero{text-align:center;padding:22px 16px;background:linear-gradient(160deg,#ECE9FB,#FCEBDD)}
.rc-big{font-family:"Bricolage Grotesque",Manrope,sans-serif;font-weight:600;font-size:56px;line-height:1.05}
.rc-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.rc-grid .card{min-width:0;overflow-wrap:anywhere}
.rc-v{font-family:"Bricolage Grotesque",Manrope,sans-serif;font-weight:600;font-size:24px;line-height:1.15;margin:4px 0 2px}
.rc-fx{position:fixed;top:-12px;width:8px;height:12px;border-radius:2px;z-index:40;pointer-events:none;animation:rcfall 2.2s ease-in forwards}
@keyframes rcfall{to{transform:translateY(105vh) rotate(520deg);opacity:.2}}
@media (prefers-reduced-motion:reduce){.rc-fx{display:none}}`;document.head.appendChild(st);

const M=()=>T0().slice(0,7);
const shift=(m,n)=>{const[y,mo]=m.split('-').map(Number);return ymd(new Date(y,mo-1+n,1)).slice(0,7)};
const mname=(m,o)=>fd(m+'-01',o||{month:'long'});
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const seenKey=m=>'luma_recap_seen_'+(USER?USER.id:'')+'_'+m;

function stats(m){
const t=T0(),inM=d=>!!d&&d.slice(0,7)===m;
/* planned = scheduled in this month up to today; today only counts once done, so an open day never lowers the rate */
const pl=S.sessions.filter(x=>live(x)&&x.state!=='skipped'&&inM(x.date)&&(x.date<t||x.state==='done'));
const done=pl.filter(x=>x.state==='done');
const tasks=S.tasks.filter(x=>x.done&&inM(x.doneDate));
const days={},wd=[0,0,0,0,0,0,0];
const add=d=>{if(!inM(d))return;days[d]=(days[d]||0)+1;wd[dow(d)]++};
S.sessions.filter(x=>x.state==='done'&&live(x)).forEach(x=>add(x.doneDate||x.date));tasks.forEach(x=>add(x.doneDate));
let best=0,run=0,prev=null;Object.keys(days).sort().forEach(d=>{run=prev&&ad(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d});
const rs=S.routines.map(r=>{const a=pl.filter(x=>x.routineId===r.id),n=a.filter(x=>x.state==='done').length;return{name:r.name,d:n,n:a.length,p:a.length?n/a.length:0}}).filter(r=>r.d>0);
/* a routine needs 3+ planned sessions to beat one with more history */
rs.sort((a,b)=>(b.n>=3)-(a.n>=3)||b.p-a.p||b.d-a.d);
const top=Math.max(...wd);
return{planned:pl.length,done:done.length,tasks:tasks.length,rate:pl.length?Math.round(done.length*100/pl.length):null,
active:Object.keys(days).length,streak:best,routine:rs[0]||null,
day:top?DN.filter((_,i)=>wd[i]===top):[],dayN:top,total:wd.reduce((n,x)=>n+x,0)}}

function verdict(s){
if(s.rate===null)return s.total?['Good','You got things done. Add a routine when you want a plan to measure against.']:null;
if(s.rate>=70)return['Solid','You showed up for most of what you planned. That is real consistency.'];
if(s.rate>=40)return['Good','You kept things moving. Every finished session counts.'];
return['Rebuilding',s.done?'You kept a thread going, and that is what you build from. A lighter plan is a fine next step.':'A quiet month is part of the story. One small session is a great restart.']}

function compare(s,m){
const p=stats(shift(m,-1)),n=mname(shift(m,-1));
if(s.rate===null||p.rate===null)return['First marks','Next time there will be a month to compare with.'];
const d=s.rate-p.rate;
if(d>0)return['+'+d+' points','Up from '+p.rate+'% in '+n+'. Nice lift.'];
if(d===0)return['Steady','Same '+s.rate+'% as '+n+'.'];
return[s.rate+'% now',n+' was '+p.rate+'%. Months have different shapes.']}

const tile=(l,v,s)=>`<div class="card"><div class="l" style="padding:0">${l}</div><div class="rc-v">${esc(v)}</div><div class="m">${esc(s)}</div></div>`;
const plural=(n,w)=>n+' '+w+(n===1?'':'s');

V.recap=id=>{
const now=M(),m=/^\d{4}-(0[1-9]|1[0-2])$/.test(id||'')&&id<=now?id:now,s=stats(m),v=verdict(s),cur=m===now;
const nav=`<div class="m" style="font-weight:800"><a href="#/progress" style="text-decoration:none">‹ Progress</a></div><div class="r sp"><button class="btn s sm" data-act="rcnav" data-m="${shift(m,-1)}" aria-label="Previous month">‹</button><span class="t">${mname(m,{month:'long',year:'numeric'})}${cur?' · so far':''}</span><button class="btn s sm" data-act="rcnav" data-m="${shift(m,1)}" aria-label="Next month" ${cur?'disabled style="opacity:.35"':''}>›</button></div>`;
const head=hdr('Monthly recap','A look at what you did');
if(!v)return head+nav+empty('Nothing to recap yet','Complete a session or task and this month will fill in.','');
const c=compare(s,m),r=s.routine;
return head+nav+`<div class="card rc-hero"><div class="l" style="padding:0">${cur?'So far':'Your month'}</div><div class="rc-big">${v[0]}</div><div class="t" style="font-weight:600;margin-top:6px">${esc(v[1])}</div></div>
<div class="card"><div class="l" style="padding:0">Completion</div><div class="rc-big" style="font-size:44px">${s.rate===null?'–':s.rate+'%'}</div><div class="m" style="margin-bottom:8px">${s.planned?s.done+' of '+plural(s.planned,'planned session'):'No planned sessions'}${s.tasks?' · '+plural(s.tasks,'task')+' done':''}</div><div class="bar"><i style="width:${s.rate||0}%"></i></div></div>
<div class="rc-grid">${tile('Best streak',plural(s.streak,'day'),plural(s.active,'active day')+' in total')}
${tile('Best day',s.day.length===0?'–':s.day.length>2?'Spread out':s.day.join(' & '),s.day.length>2?'Several days share the lead':plural(s.dayN,'completion'))}
${tile('Most consistent',r?r.name:'–',r?r.d+' of '+r.n+' sessions':'A routine will show here')}
${tile('Vs last month',c[0],c[1])}</div>
<button class="btn w" data-act="rccheer">Celebrate</button>`};

function confetti(){const C=['#7B6FE0','#4E9A78','#E3A94B','#D9915F','#5B8DEF','#C9669A'];
for(let i=0;i<44;i++){const e=document.createElement('i');e.className='rc-fx';e.style.left=Math.random()*100+'vw';e.style.background=C[i%6];e.style.animationDelay=Math.random()*.6+'s';document.body.appendChild(e);setTimeout(()=>e.remove(),3000)}}
A.rccheer=()=>confetti();
A.rcnav=e=>{if(e.m<=M())location.hash='#/recap/'+e.m};

/* entry points */
const _pr=V.progress;V.progress=id=>_pr(id)+`<a class="card r sp" href="#/recap/${M()}" style="text-decoration:none;color:inherit"><div><div class="t">Monthly recap</div><div class="m">${mname(M())} so far, and earlier months</div></div><span class="m" style="font-size:20px">›</span></a>`;
/* Today banner: last 3 days of a month, or first 7 days of the next one, until opened */
function due(){const t=T0(),d=+t.slice(8),m=M();const k=ad(t,3).slice(0,7)!==m?m:d<=7?shift(m,-1):null;return k&&!get(seenKey(k))&&verdict(stats(k))?k:null}
const _td=V.today;V.today=id=>{const h=_td(id),m=due();return m?h.replace('<div class="days">',`<a class="card r sp" href="#/recap/${m}" style="text-decoration:none;color:inherit;background:#ECE9FB"><div><div class="t">Your ${mname(m)} recap is ready</div><div class="m">See what went well</div></div><span class="m" style="font-size:20px">›</span></a><div class="days">`):h};

let shown='';
const _draw=draw;draw=function(){_draw();if(!USER){shown='';return}const{p,id}=route();if(p!=='recap'){shown='';return}
const a=document.querySelector('nav a[href="#/progress"]');if(a)a.classList.add('on');
const m=id&&id<=M()?id:M();if(shown===m)return;shown=m;
const s=stats(m);if(!verdict(s))return;
/* a finished month (or month end) is marked as seen and celebrated once */
if(m<M()||ad(T0(),3).slice(0,7)!==M()){set(seenKey(m),'1');if(s.total)confetti()}};
if(USER)draw();
})();
