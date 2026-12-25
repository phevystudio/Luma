(()=>{'use strict';
/* LUMA vision: long-term goals with photos, milestone and to-do due dates, coming-up reminders */
const{el,diff,when}=LX;
const IMG={};
async function fetchImgs(ids){const need=ids.filter(i=>IMG[i]===undefined);if(!need.length)return;need.forEach(i=>IMG[i]='');
const{data,error}=await q(()=>sb.from('records').select('id,data').eq('store','vimg').in('id',need));
if(error){need.forEach(i=>delete IMG[i]);return}data.forEach(r=>IMG[r.id]=r.data.data);
document.querySelectorAll('img[data-img]').forEach(n=>{if(IMG[n.dataset.img])n.src=IMG[n.dataset.img]})}
const img=(id,cls)=>`<img data-img="${id}" class="${cls||''}" alt="" ${IMG[id]?`src="${IMG[id]}"`:''}>`;
const shrink=file=>new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const k=Math.min(1,1100/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.72))};i.onerror=no;i.src=u});
const visions=()=>S.vision.slice().sort((a,b)=>(a.target||'9').localeCompare(b.target||'9'));
const msStat=g=>{const m=g.milestones||[];return{n:m.length,d:m.filter(x=>x.done).length}};
const bar=p=>`<div class="bar fl"><i style="width:${p}%"></i></div>`;

/* ---------- vision page and sheet ---------- */
V.vision=()=>`<div class="m" style="font-weight:800"><a href="#/me" style="text-decoration:none">‹ Me</a></div>${hdr('Vision','Where you are heading, long term')}${visions().map(v=>{const gs=S.goals.filter(g=>g.visionId===v.id&&!g.archived),t=gs.reduce((a,g)=>{const s=msStat(g);return{n:a.n+s.n,d:a.d+s.d}},{n:0,d:0});
return `<div class="card" data-act="editvision" data-id="${v.id}" role="button" tabindex="0">${v.images&&v.images[0]?img(v.images[0],'lx-img'):''}<div class="d" style="font-size:21px;margin-top:8px">${esc(v.title)}</div>${v.target?`<div class="m">By ${fd(v.target,{month:'long',year:'numeric'})}</div>`:''}${v.story?`<div style="white-space:pre-wrap;margin-top:6px">${esc(v.story)}</div>`:''}${v.images&&v.images.length>1?`<div class="lx-thumbs" style="margin-top:8px">${v.images.slice(1).map(i=>`<span>${img(i)}</span>`).join('')}</div>`:''}${gs.length?`<div class="m" style="margin-top:10px">${gs.map(g=>esc(g.title)).join(', ')}</div>`:'<div class="m" style="margin-top:10px">Link a goal to this vision from the Goals screen.</div>'}${t.n?`<div class="r g8" style="margin-top:6px">${bar(t.d*100/t.n)}<span class="m">${t.d}/${t.n} steps</span></div>`:''}</div>`}).join('')}<button class="btn w" data-act="newvision">+ Add a big goal</button>`;
A.newvision=()=>open('vision',{isNew:true,id:uid(),title:'',story:'',target:'',images:[],pending:{},removed:[]});
A.editvision=e=>{const v=S.vision.find(x=>x.id===e.id);if(v){open('vision',{...JSON.parse(JSON.stringify(v)),pending:{},removed:[]})}};
LX.sheets.vision=d=>`<h2>${d.isNew?'Big goal':'Edit vision'}</h2>${fld('Vision','title',d.title,'text','placeholder="e.g. Study abroad"')}<div><label>Picture it. Why does it matter?</label><textarea data-f="story" placeholder="Write as if it already happened…">${esc(d.story||'')}</textarea></div>${fld('By when (optional)','target',d.target||'','date')}<div><label>Photos (up to 6)</label><div class="lx-thumbs">${d.images.map(i=>`<span>${d.pending[i]?`<img src="${d.pending[i]}" alt="">`:img(i)}<button data-act="vrm" data-id="${i}" aria-label="Remove photo">×</button></span>`).join('')}</div>${d.images.length<6?'<input type="file" id="vfile" accept="image/*" multiple style="margin-top:10px;max-width:100%">':''}</div><button class="btn w" data-act="vsave">Save</button>${d.isNew?'':'<button class="btn bad w" data-act="vdel">Delete vision</button>'}`;
document.addEventListener('change',async ev=>{if(ev.target.id!=='vfile'||!SH||SH.k!=='vision')return;const d=SH.d;
for(const f of [...ev.target.files].slice(0,6-d.images.length)){try{const id=uid();d.pending[id]=await shrink(f);d.images.push(id)}catch(e){toast('Could not read that photo')}}draw()});
A.vrm=e=>{const d=SH.d;d.images=d.images.filter(i=>i!==e.id);if(d.pending[e.id])delete d.pending[e.id];else d.removed.push(e.id);draw()};
A.vsave=async()=>{const{isNew,pending,removed,...v}=SH.d;v.title=v.title.trim();if(!v.title)return toast('Give it a title');
for(const[id,data]of Object.entries(pending)){try{await repo.put('vimg',{id,data});IMG[id]=data}catch(e){return fail(e)}}
if(removed.length)try{await repo.removeMany('vimg',removed)}catch(e){}await put('vision',v);close()};
A.vdel=()=>{const v=S.vision.find(x=>x.id===SH.d.id);open('confirm',{title:'Delete this vision?',msg:'Its photos are removed. Linked goals stay.',yes:'Delete vision',act:async()=>{if(v&&v.images.length)try{await repo.removeMany('vimg',v.images)}catch(e){}await del('vision',v.id);close()}})};

/* ---------- reminders for tasks ---------- */
const REM=[['none','No reminder'],['0','On the day'],['1','1 day before'],['3','3 days before'],['7','1 week before'],['14','2 weeks before']];
LX.rem=t=>t.remind===undefined?'0':t.remind;

/* ---------- coming up ---------- */
function upcoming(){const t=T0(),out=[];
for(const g of S.goals.filter(g=>!g.archived))for(const m of g.milestones||[]){if(m.done||!m.due)continue;const n=diff(t,m.due);if(n>14||n<-30)continue;const s=msStat(g);out.push({n,title:m.title,sub:g.title+' · '+s.d+'/'+s.n+' done',p:s.n?s.d*100/s.n:0,act:'editgoal',id:g.id})}
for(const x of S.tasks){if(x.done||!x.due)continue;const n=diff(t,x.due),r=LX.rem(x);if(n<=0||n>Math.max(3,r==='none'?0:+r))continue;out.push({n,title:x.title,sub:'To-do'+(x.dueTime?' · '+x.dueTime:''),act:'otask',id:x.id})}
for(const e of S.events){if(!e.important||e.weekly)continue;const n=diff(t,e.date);if(n<=0||n>14)continue;out.push({n,title:e.title,sub:'Important date',act:'editevent',id:e.id})}
return out.sort((a,b)=>a.n-b.n)}
const soon=()=>{const u=upcoming();if(!u.length)return null;return el(`<div class="card lx-h"><div class="l" style="padding:8px 0 0">Coming up</div>${u.slice(0,3).map(i=>`<div class="row" data-act="${i.act}" data-id="${i.id}" role="button" tabindex="0"><div class="fl"><div class="t">${esc(i.title)}</div><div class="m">${esc(i.sub)}</div>${i.p!==undefined?`<div class="bar" style="height:6px;margin-top:5px"><i style="height:6px;width:${i.p}%"></i></div>`:''}</div><span class="pill ${i.n>3?'':'n'}">${i.n<0?'was '+when(i.n):when(i.n)}</span></div>`).join('')}${u.length>3?`<div class="m" style="padding:4px 0 8px">+${u.length-3} more later</div>`:''}</div>`)};

LX.hooks.push(({p})=>{const app=document.getElementById('app');
if(SH&&SH.k==='goal'){const d=SH.d;
document.querySelectorAll('.sh input[data-f^="milestones."][data-f$=".title"]').forEach(n=>{const i=+n.dataset.f.split('.')[1];n.closest('.r').after(el(`<div class="r g8" style="padding-left:40px"><span class="m">Due</span><div class="fl"><input type="date" data-f="milestones.${i}.due" value="${d.milestones[i].due||''}" aria-label="Milestone due date"></div></div>`))});
const t=document.querySelector('.sh [data-f="title"]');if(t&&S.vision.length)t.parentElement.after(el(`<div><label>Part of vision (optional)</label><select data-f="visionId"><option value="">None</option>${visions().map(v=>`<option value="${v.id}" ${d.visionId===v.id?'selected':''}>${esc(v.title)}</option>`).join('')}</select></div>`))}
if(SH&&SH.k==='task'){const d=SH.d,n=document.querySelector('.sh [data-f="due"]');if(n){const r=LX.rem(d);n.parentElement.after(el(`<div class="r g8"><div class="fl"><label>Time (optional)</label><input type="time" data-f="dueTime" value="${d.dueTime||''}"></div><div class="fl"><label>Remind me</label><select data-f="remind">${REM.map(([v,l])=>`<option value="${v}" ${r===v?'selected':''}>${l}</option>`).join('')}</select></div></div>`))}}
if(p==='today'){const days=app.querySelector('.days');if(days){const c=soon(),v=visions()[0];
if(c){const h=app.querySelector('[data-act=habits]');(h?h.closest('.card'):days).after(c)}
if(v){const b=el(`<a class="card r" href="#/vision" style="text-decoration:none;color:inherit;padding:8px 12px">${v.images&&v.images[0]?`<img data-img="${v.images[0]}" alt="" style="width:46px;height:46px;border-radius:10px;object-fit:cover" ${IMG[v.images[0]]?`src="${IMG[v.images[0]]}"`:''}>`:''}<div class="fl"><div class="m">Why you are doing this</div><div class="t">${esc(v.title)}</div></div></a>`);days.before(b)}}}
if(p==='goals'){const h=app.querySelector('h1');if(h)h.parentElement.after(el(`<a class="card r sp" href="#/vision" style="text-decoration:none;color:inherit;background:#ECE9FB"><div><div class="t">Vision board</div><div class="m">Your long-term big goals, with photos</div></div><span class="m" style="font-size:20px">›</span></a>`));
app.querySelectorAll('.card[data-act=editgoal]').forEach(c=>{const g=gt(c.dataset.id);if(!g||g.archived)return;const ms=(g.milestones||[]).slice().sort((a,b)=>!!a.done-!!b.done||(a.due||'9').localeCompare(b.due||'9'));
ms.forEach(m=>{const n=m.due?diff(T0(),m.due):null;c.appendChild(el(`<div class="r g8" style="padding-top:7px"><span class="lx-dot" style="background:${m.done?'var(--ok)':'rgba(28,26,38,.2)'}"></span><span class="fl" style="${m.done?'text-decoration:line-through;color:#8D87A6':''}">${esc(m.title)}</span>${n!==null&&!m.done?`<span class="m" style="${n<=14?'color:#9A3F22':''}">${fd(m.due,{day:'numeric',month:'short'})} · ${n<0?'was '+when(n):when(n)}</span>`:''}</div>`))})})}
if(p==='me'||p==='settings'){const a=app.querySelector('a[href="#/goals"]');if(a)a.before(el(`<a class="card r sp" href="#/vision" style="text-decoration:none;color:inherit"><span class="t">Vision board</span><span class="m">${S.vision.length} ›</span></a>`))}
if(p==='vision'){const n=document.querySelector('nav a[href="#/me"]');if(n)n.classList.add('on')}
const ids=[...document.querySelectorAll('img[data-img]')].map(n=>n.dataset.img);if(ids.length)fetchImgs([...new Set(ids)])});
})();
