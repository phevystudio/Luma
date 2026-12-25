(()=>{'use strict';
/* LUMA lists: your own sections in the to-do list (Film, Books, Groceries...). Tasks keep a "list" id; lists live in settings. */
const{el}=LX;
const lists=()=>Array.isArray(S.set.tlists)?S.set.tlists:[];
const lid=t=>t&&t.list&&lists().some(x=>x.id===t.list)?t.list:'';
const nm=id=>(lists().find(x=>x.id===id)||{}).name||'General';
let SEL='all';try{SEL=localStorage.getItem('luma_tl')||'all'}catch(e){}
const keep=()=>{try{localStorage.setItem('luma_tl',SEL)}catch(e){}};
const sel=()=>SEL==='all'||SEL==='gen'||lists().some(x=>x.id===SEL)?SEL:'all';
LX.tlist=nm;

A.tlsel=e=>{SEL=e.v;keep();draw()};
A.tlnew=()=>open('tlists',{name:''});
A.tladd=async()=>{const n=(SH.d.name||'').trim().slice(0,24);if(!n)return toast('Give the list a name');
if(lists().some(x=>x.name.toLowerCase()===n.toLowerCase()))return toast('That list already exists');
const l={id:uid(),name:n};S.set.tlists=[...lists(),l];await saveSet();SEL=l.id;keep();close()};
A.tldel=async e=>{for(const t of S.tasks)if(t.list===e.id){t.list='';await put('tasks',t)}
S.set.tlists=lists().filter(x=>x.id!==e.id);await saveSet();if(SEL===e.id){SEL='all';keep()}draw()};
LX.sheets.tlists=d=>{const n=id=>S.tasks.filter(t=>!t.done&&lid(t)===id).length;
return `<h2>Lists</h2><div class="m">Make your own sections, like Film, Books or Groceries.</div>${lists().map(l=>`<div class="r sp card"><span class="t fl">${esc(l.name)} <span class="m">${n(l.id)} open</span></span><button class="btn t2 sm" data-act="tldel" data-id="${l.id}">Delete</button></div>`).join('')}<div class="r g8"><div class="fl"><input type="text" data-f="name" value="${esc(d.name)}" placeholder="e.g. Film to watch" aria-label="New list name" maxlength="24"></div><button class="btn sm" data-act="tladd">Add</button></div>${lists().length?'<div class="m">Deleting a list keeps its tasks and moves them to General.</div>':''}`};

/* quick add goes into the list you are looking at */
const _q=A.quicktask;A.quicktask=async()=>{const before=new Set(S.tasks.map(t=>t.id)),s=sel();await _q();
if(s!=='all'&&s!=='gen'){let ch=0;for(const t of S.tasks)if(!before.has(t.id)&&!t.list){t.list=s;await put('tasks',t);ch=1}if(ch)draw()}
const i=document.getElementById('qt');if(i)i.focus()};

LX.hooks.push(({p})=>{const app=document.getElementById('app');if(!app)return;
if(SH&&SH.k==='task'){const d=SH.d,at=document.querySelector('.sh [data-f="title"]');
if(d.isNew&&d.list===undefined&&sel()!=='all'&&sel()!=='gen')d.list=sel();
if(at&&lists().length&&!document.querySelector('.sh [data-f="list"]'))at.parentElement.after(el(`<div><label>List</label><select data-f="list"><option value="">General</option>${lists().map(l=>`<option value="${l.id}" ${d.list===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</select></div>`));return}
if(SH)return;
const rows=[...app.querySelectorAll('.row')].filter(r=>r.querySelector('[data-act=otask]'));
if(p==='today'){rows.forEach(r=>{const t=tx(r.querySelector('[data-act=otask]').dataset.id),m=r.querySelector('.m');if(t&&lid(t)&&m)m.textContent=m.textContent==='Task'?nm(lid(t)):m.textContent+' \u00b7 '+nm(lid(t))});return}
if(p!=='todo')return;
const tabs=app.querySelector('.tabs');if(!tabs||app.querySelector('.lx-tl'))return;
const s=sel(),open_=S.tasks.filter(t=>!t.done),cnt=id=>open_.filter(t=>lid(t)===id).length,L=lists();
const chip=(v,l,n)=>`<button class="chip ${s===v?'on':''}" data-act="tlsel" data-v="${v}">${esc(l)}${n?` <span style="opacity:.7">${n}</span>`:''}</button>`;
tabs.after(el(`<div class="chips lx-tl" style="margin:0">${chip('all','All',open_.length)}${L.length?chip('gen','General',cnt('')):''}${L.map(l=>chip(l.id,l.name,cnt(l.id))).join('')}<button class="chip" data-act="tlnew">${L.length?'+ List':'+ New list'}</button></div>`));
const qt=document.getElementById('qt');if(qt&&s!=='all'&&s!=='gen')qt.placeholder='Add to '+nm(s)+'\u2026';
const card=rows[0]&&rows[0].parentElement;
if(s!=='all'){let shown=0;rows.forEach(r=>{const t=tx(r.querySelector('[data-act=otask]').dataset.id),ok=(s==='gen'?'':s)===lid(t);r.style.display=ok?'':'none';if(ok)shown++});
if(card&&!shown){card.replaceWith(el(`<div class="card empty"><h2>Nothing in ${esc(nm(s==='gen'?'':s))}</h2><div class="m" style="font-size:13.5px;line-height:1.5">Add something above, or move a task here from its details.</div></div>`))}
else if(card&&s!=='all'){const lg=s!=='gen'?`<div style="display:flex;justify-content:flex-end"></div>`:'';}}
else if(L.length&&card){const groups=['',...L.map(l=>l.id)];card.querySelectorAll(':scope>.lx-group').forEach(g=>g.remove());
groups.forEach(g=>{const rs=rows.filter(r=>lid(tx(r.querySelector('[data-act="otask"]').dataset.id))===g);if(!rs.length)return;card.appendChild(el(`<div class="lx-group" style="padding:12px 0 2px">${esc(nm(g))} \u00b7 ${rs.length}</div>`));rs.forEach(r=>card.appendChild(r))})}
});
if(USER&&!SH)draw();
})();
