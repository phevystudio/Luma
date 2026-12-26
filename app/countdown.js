// New: Deadline plan. Splits work before a date into small daily to-dos; "Adjust" spreads what is left.
(()=>{
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const label=a=>a.reduce((r,n)=>{const l=r[r.length-1];l&&n===l[1]+1?l[1]=n:r.push([n,n]);return r},[]).map(([x,y])=>x===y?x:x+'–'+y).join(', ');
const plans=()=>{const m=new Map();for(const t of S.tasks)if(t.plan){const p=m.get(t.plan.id)||{...t.plan,tasks:[]};p.tasks.push(t);m.set(p.id,p)}return[...m.values()]};
const doneSet=p=>new Set((p?p.tasks:[]).filter(t=>t.done).flatMap(t=>t.plan.items));
function split(total,done,deadline,week){
 const left=[],free=[];for(let n=1;n<=total;n++)if(!done.has(n))left.push(n);
 for(let d=T0();d<=deadline&&free.length<400;d=ad(d,1))if(week.includes(dow(d)))free.push(d);
 const k=Math.min(free.length,left.length,120);
 return Array.from({length:k},(_,i)=>({due:free[Math.floor(i*free.length/k)],items:left.slice(Math.floor(left.length*i/k),Math.floor(left.length*(i+1)/k))}))}
const nice=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
let showLater=false;
async function removePlan(p){if(!confirm('Delete this plan? Unfinished steps are removed, finished ones stay in Done.'))return;
 for(const t of p.tasks){if(t.done){const{plan,...rest}=t;await put('tasks',rest)}else await del('tasks',t.id)}draw()}
const el=(tag,css,html)=>{const e=document.createElement(tag);e.style.cssText=css;e.innerHTML=html;return e};
const inp='width:100%;box-sizing:border-box;border:1px solid #0002;border-radius:12px;padding:11px;font-size:16px;margin:4px 0 12px';
function form(p){
 const bg=el('div','position:fixed;inset:0;z-index:2147483000;background:#0006;display:flex;align-items:flex-end;justify-content:center',''),
 s=el('div','background:#fff;color:#1d1a2b;width:100%;max-width:480px;max-height:90%;overflow:auto;border-radius:22px 22px 0 0;padding:20px',
 `<h2 style="margin:0 0 14px">${p?'Adjust plan':'Plan a deadline'}</h2>
 <label>What are you working toward?<input id="cd-n" style="${inp}" maxlength="60" placeholder="Client report, exam, portfolio…"></label>
 <label>Deadline<input id="cd-d" type="date" style="${inp}"></label>
 <label>Time (optional)<input id="cd-h" type="time" style="${inp}"></label>
 <label>How much work?<input id="cd-t" type="number" min="1" max="2000" style="${inp}" placeholder="e.g. 40"></label>
 <label>Counted in<input id="cd-u" style="${inp}" maxlength="20" placeholder="pages, slides, chapters, tasks"></label>
 <div>Days you can work</div><div id="cd-w" style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px">${DAYS.map((d,i)=>`<button type="button" data-i="${i}" class="btn s sm">${d}</button>`).join('')}</div>
 <p id="cd-p" style="font-weight:700" aria-live="polite"></p>
 <button id="cd-ok" class="btn w">Save plan</button><button id="cd-no" class="btn s w" style="margin-top:8px">Cancel</button>`);
 bg.append(s);document.body.append(bg);
 const $=i=>s.querySelector('#cd-'+i),week=new Set(p?p.days:[0,1,2,3,4]);
 if(p){$('n').value=p.name;$('d').value=p.deadline;$('t').value=p.total;$('u').value=p.unit;$('h').value=p.time||'';$('t').disabled=$('u').disabled=true}
 let parts=[];
 const show=()=>{s.querySelectorAll('[data-i]').forEach(b=>{const on=week.has(+b.dataset.i);b.setAttribute('aria-pressed',on);b.style.background=on?'#1d1a2b':'';b.style.color=on?'#fff':''});
  const t=Math.floor(+$('t').value),d=$('d').value;parts=t>0&&t<=2000&&d?split(t,doneSet(p),d,[...week]):[];
  $('p').textContent=parts.length?`${parts.length} small steps, up to ${Math.max(...parts.map(x=>x.items.length))} ${$('u').value||'units'} each`:(d&&t?'Pick a later date or more days.':'')};
 s.oninput=show;s.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;week.has(i)?week.delete(i):week.add(i);show()});
 $('no').onclick=()=>bg.remove();
 $('ok').onclick=async()=>{const name=$('n').value.trim(),unit=$('u').value.trim()||'units';
  if(!name||!parts.length){$('p').textContent='Add a name, a future date and an amount.';return}
  $('ok').disabled=true;$('ok').textContent='Saving…';
  const meta={id:p?p.id:uid(),name,unit,total:Math.floor(+$('t').value),deadline:$('d').value,time:$('h').value,days:[...week]},old=p?p.tasks.filter(t=>!t.done):[];
  // add the new steps before removing the old ones, so an interruption never loses work
  for(const x of parts)await put('tasks',{id:uid(),title:`${name}: ${unit} ${label(x.items)}`,notes:'',due:x.due,pinned:false,done:false,...(x.due===meta.deadline&&meta.time?{dueTime:meta.time}:{}),plan:{...meta,items:x.items}});
  for(const t of old)await del('tasks',t.id);
  bg.remove();draw()};
 show()}
function paint(){
 if(!['#/todo','#/goals'].includes(location.hash)||typeof USER==='undefined'||!USER||S.ready!==USER.id)return;
 const first=document.querySelector('#app .card');if(!first||document.getElementById('cd-card'))return;
 const list=plans(),card=el('div','background:#f1eeff;border:2px solid #7c6cf0;border-radius:18px;padding:14px 16px;margin:0 0 16px;color:#1d1a2b','<b style="color:#5546c9">DEADLINE PLANS</b>');card.id='cd-card';
 for(const p of list){const n=doneSet(p).size,open=p.tasks.filter(t=>!t.done).sort((x,y)=>x.due<y.due?-1:1),late=open.some(t=>t.due<T0()),next=open.find(t=>t.due>=T0());
  const row=el('div','background:#fff;border-radius:14px;padding:12px;margin-top:10px',`<b>${esc(p.name)}</b><div style="font-size:13px;opacity:.7">${n}/${p.total} ${esc(p.unit)} · by ${nice(p.deadline)}${p.time?', '+esc(p.time):''}</div>
  <div role="progressbar" aria-valuenow="${n}" aria-valuemax="${p.total}" style="height:6px;background:#e6e2fb;border-radius:6px;margin:8px 0"><div style="height:6px;border-radius:6px;background:#7c6cf0;width:${Math.min(100,100*n/p.total)}%"></div></div>
  <div style="font-size:14px">${n>=p.total?'All done. Nice work.':late?'Some days passed. Adjust to spread them out.':next?(next.due===T0()?'Today: ':'Next, '+nice(next.due)+': ')+esc(p.unit)+' '+label(next.plan.items):'Deadline passed. Adjust to pick a new date.'}</div>`);
  const bar=el('div','display:flex;gap:8px;margin-top:10px','');
  if(n<p.total){const b=el('button','','Adjust');b.className='btn s sm';b.onclick=()=>form(p);bar.append(b)}
  const x=el('button','border:0;background:none;color:#a33;font-weight:700;padding:6px','Delete');x.onclick=()=>removePlan(p);bar.append(x);row.append(bar);card.append(row)}
 // later steps stay out of the to-do list until their day, so it does not feel crowded
 const later=S.tasks.filter(t=>t.plan&&!t.done&&t.due>T0());
 if(location.hash==='#/todo'&&later.length){
  if(!showLater)for(const t of later)document.querySelector(`#app [data-act="otask"][data-id="${t.id}"]`)?.closest('.row')?.style.setProperty('display','none');
  const tg=el('button','border:0;background:none;color:#5546c9;font-weight:700;padding:10px 0 0;display:block',showLater?'Hide later steps':`Show ${later.length} later steps`);
  tg.onclick=()=>{showLater=!showLater;draw()};card.append(tg)}
 const add=el('button','margin-top:12px','+ Plan a deadline');add.className='btn s w';add.onclick=()=>form();card.append(add);first.before(card)}
let timer;new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(paint,80)}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('hashchange',()=>{document.getElementById('cd-card')?.remove();setTimeout(paint,80)});
})();
