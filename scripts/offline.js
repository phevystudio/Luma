(()=>{const REF='cgmrcxwfgxvrcfticipc',URL0='https://'+REF+'.supabase.co/rest/v1/records',Q='luma_queue_v1',net=window.fetch.bind(window),seen={};
const stable=v=>v&&typeof v==='object'?(Array.isArray(v)?'['+v.map(stable)+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k]))+'}'):JSON.stringify(v);
const load=()=>JSON.parse(localStorage.getItem(Q)||'[]'),save=q=>{localStorage.setItem(Q,JSON.stringify(q));pill()};
const sess=()=>{try{return JSON.parse(localStorage.getItem('sb-'+REF+'-auth-token'))}catch(e){return null}};
const mine=()=>{const u=sess()?.user?.id;return load().filter(o=>o.u===u)};
const key=o=>o.u+'|'+o.store+'|'+o.id;
const reply=(s,b)=>new Response(b,{status:s,headers:{'content-type':'application/json'}});
let busy=null,apikey='';
async function send(o,h){
 const f='?store=eq.'+encodeURIComponent(o.store)+'&id=eq.'+encodeURIComponent(o.id);
 const r=await net(URL0+f+'&select=data',{headers:h});if(!r.ok)return r.status;
 const cur=(await r.json())[0],now=cur?stable(cur.data):null,want=o.data?stable(o.data):null;
 if(now===want)return 200;
 if(now!==o.base&&!o.force)return 'conflict';
 const w=o.data?await net(URL0+'?on_conflict=user_id,store,id',{method:'POST',headers:{...h,'content-type':'application/json',prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:o.u,store:o.store,id:o.id,data:o.data})}):await net(URL0+f,{method:'DELETE',headers:h});
 return w.status}
function flush(){return busy||(busy=(async()=>{const held=new Set();
 for(const o of mine()){if(held.has(key(o)))continue;const s=sess();if(!s||!apikey)break;
  let st;try{st=await send(o,{apikey,authorization:'Bearer '+s.access_token})}catch(e){break}
  if(st==='conflict'||(st>=400&&st<500&&![401,403,408,429].includes(st))){held.add(key(o));save(load().map(x=>x.n===o.n?{...x,problem:st}:x));continue}
  if(!(st<300))break;
  seen[o.store+'|'+o.id]=o.data?stable(o.data):null;save(load().filter(x=>x.n!==o.n))}
})().finally(()=>{busy=null;pill()}))}
window.fetch=async(i,init={})=>{const url=String(i.url||i);if(!url.startsWith(URL0))return net(i,init);
 const u=new URL(url),m=(init.method||'GET').toUpperCase(),h=new Headers(init.headers);apikey=h.get('apikey')||apikey;
 const eq=k=>u.searchParams.get(k)?.replace(/^eq\./,''),store=eq('store');
 if(m==='GET'){if(mine().length)await flush();const r=await net(i,init);if(!r.ok)return r;
  let rows=await r.clone().json();if(!store||!Array.isArray(rows))return r;
  rows.forEach(x=>{if(x.data)seen[store+'|'+x.id]=stable(x.data)});
  const p=mine().filter(o=>o.store===store);if(!p.length)return r;
  const filtered=u.searchParams.has('id');
  for(const o of p){const at=rows.findIndex(x=>x.id===o.id);if(!o.data){if(at>=0)rows.splice(at,1)}else if(at>=0)rows[at]={id:o.id,data:o.data};else if(!filtered&&!+u.searchParams.get('offset'))rows.push({id:o.id,data:o.data})}
  return reply(200,JSON.stringify(rows))}
 let ops=null;
 if(m==='POST')ops=[].concat(JSON.parse(init.body)).map(x=>({u:x.user_id,store:x.store,id:x.id,data:x.data}));
 if(m==='DELETE'){const id=u.searchParams.get('id'),ids=id?.startsWith('eq.')?[id.slice(3)]:id?.startsWith('in.(')?id.slice(4,-1).split(',').map(s=>s.replace(/^"|"$/g,'')):null;
  if(ids)ops=ids.map(x=>({u:sess()?.user?.id,store,id:x,data:null}))}
 if(!ops)return net(i,init);
 const waiting=()=>ops.some(o=>mine().some(p=>key(p)===key(o)));
 let err;
 if(!waiting()){try{const r=await net(i,init);if(r.status<500&&r.status!==408&&r.status!==429){if(r.ok)ops.forEach(o=>seen[o.store+'|'+o.id]=o.data?stable(o.data):null);return r}err=r}catch(e){err=e}}
 try{const q=load();ops.forEach((o,k)=>{const last=q.filter(p=>key(p)===key(o)).pop();q.push({...o,n:Date.now()+'-'+Math.random()+k,base:last?(last.data?stable(last.data):null):seen[o.store+'|'+o.id]??null})});save(q)}
 catch(e){if(err instanceof Response)return err;throw err||e}
 if(!err)flush();
 return m==='DELETE'?reply(204,null):reply(201,'[]')};
function pill(){if(!document.body)return;let b=document.getElementById('lq');
 const p=mine(),bad=p.filter(o=>o.problem).length;
 if(!p.length&&navigator.onLine){b?.remove();return}
 if(!b){b=document.createElement('button');b.id='lq';b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 20px);right:8px;z-index:2147483646;border:0;border-radius:20px;background:#1d1a2b;color:#fff;font:700 12px system-ui;padding:7px 12px';
  b.onclick=()=>{if(mine().some(o=>o.problem)&&confirm('Some changes were also edited somewhere else, or were rejected.\n\nOK = send this device\'s version and overwrite.\nCancel = keep them waiting on this device.'))save(load().map(o=>({...o,force:true,problem:undefined})));flush()};document.body.appendChild(b)}
 b.textContent=bad?bad+' change(s) need attention':(navigator.onLine?'Syncing ':'Offline · ')+p.length+' waiting'}
addEventListener('online',flush);addEventListener('offline',pill);addEventListener('DOMContentLoaded',pill);setInterval(()=>{if(mine().length)flush()},15000)})();
