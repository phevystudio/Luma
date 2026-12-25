(()=>{'use strict';
/* LUMA system: connects goals to what you do each day. Next up on Today, a weekly system line on goals, "Goals this week" on Progress. */
const{el,mins}=LX;
const wkOf=()=>{const w=wst(T0());return[w,ad(w,6)]};
function goalWeek(g){const[a,b]=wkOf(),rs=S.routines.filter(r=>r.goalId===g.id&&r.status!=='archived'),ids=new Set(rs.map(r=>r.id));
const s=S.sessions.filter(x=>ids.has(x.routineId)&&live(x)&&x.state!=='skipped'&&x.date>=a&&x.date<=b);
return{routines:rs.length,planned:s.length,done:s.filter(x=>x.state==='done').length}}
A.gsys=e=>{A.newroutine();if(SH&&SH.d)SH.d.goalId=e.id;draw()};

/* ---------- next up: one thing at a time ---------- */
function nextUp(){const t=T0(),now=new Date(),nm=now.getHours()*60+now.getMinutes();
const a=S.sessions.filter(x=>x.date===t&&x.state==='planned'&&live(x));if(!a.length)return null;
const timed=a.filter(x=>x.time).sort((p,q)=>mins(p.time)-mins(q.time));
const soon=timed.find(x=>mins(x.time)+Math.max(+x.minutes||0,5)>=nm);
return soon||a.find(x=>!x.time)||timed[0]}
function nextCard(){const f=LX.fx&&LX.fx();if(f&&!f.fired)return null;const x=nextUp();if(!x)return null;
const r=rt(x.routineId),g=r&&S.goals.find(o=>o.id===r.goalId&&!o.archived);
const meta=[r?r.name:'',x.time||'Any time today',(+x.minutes||0)?(+x.minutes)+' min':''].filter(Boolean).join(' · ');
return el(`<div class="card lx-next"><div class="l" style="padding:0">Next up</div><div class="t" style="font-size:18px;margin-top:4px">${esc(x.title)}</div><div class="m" style="margin-top:2px">${esc(meta)}</div>${g?`<div class="m" style="margin-top:2px">For: ${esc(g.title)}</div>`:''}<div class="r g8" style="margin-top:12px">${A.fxstart?`<button class="btn s fl" data-act="fxstart" data-id="${x.id}">Focus timer</button>`:''}<button class="btn fl" data-act="tsess" data-id="${x.id}">Mark done</button></div></div>`)}

LX.hooks.push(({p})=>{const app=document.getElementById('app');if(!app||SH)return;
if(p==='today'){const days=app.querySelector('.days');if(days&&!app.querySelector('.lx-next')){const c=nextCard();if(c)days.after(c)}}
if(p==='goals'){app.querySelectorAll('[data-act=editgoal]').forEach(c=>{if(c.querySelector('.lx-sys'))return;const g=S.goals.find(o=>o.id===c.dataset.id);if(!g||g.archived)return;const w=goalWeek(g);
if(!w.routines)c.appendChild(el(`<div class="r sp lx-sys" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)"><span class="m">No daily system yet</span><button class="btn s sm" data-act="gsys" data-id="${g.id}">Build one</button></div>`));
else c.appendChild(el(`<div class="lx-sys" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)"><div class="r sp"><span class="m">This week</span><span class="m" style="font-weight:700;color:var(--ink)">${w.planned?w.done+' of '+w.planned+' sessions':'Nothing planned'}</span></div>${w.planned?`<div class="bar" style="margin-top:6px"><i style="width:${w.done*100/w.planned}%"></i></div>`:''}</div>`))})}
if(p==='progress'&&!app.querySelector('.lx-gw')){const gs=S.goals.filter(g=>!g.archived);const first=app.querySelector(':scope>.card');if(!gs.length||!first)return;
const rows=gs.map(g=>{const w=goalWeek(g);return `<div style="padding:8px 0"><div class="r sp"><span class="t" style="font-size:14px">${esc(g.title)}</span><span class="m">${!w.routines?'No routine linked':w.planned?w.done+' of '+w.planned:'Nothing planned'}</span></div>${w.planned?`<div class="bar" style="margin-top:6px"><i style="width:${w.done*100/w.planned}%"></i></div>`:''}</div>`}).join('');
first.after(el(`<div class="card lx-gw"><div class="l" style="padding:0 0 2px">Goals this week</div><div class="m">What your daily sessions did for each goal.</div>${rows}</div>`))}
});
if(USER&&!SH)draw();
})();
