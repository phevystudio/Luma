(()=>{const SB='cgmrcxwfgxvrcfticipc.supabase.co',f=window.fetch.bind(window);
window.fetch=(i,o={})=>{const u=new URL(i.url||i,location.href),m=(o.method||i.method||'GET').toUpperCase(),p=u.pathname;
if(u.host!==SB||m==='OPTIONS'||(p==='/rest/v1/records'&&(m==='GET'||m==='HEAD'))||(p==='/auth/v1/token'&&m==='POST')||(p==='/auth/v1/user'&&m==='GET'))return f(i,o);
const j={'content-type':'application/json'};
if(p==='/auth/v1/logout')return Promise.resolve(new Response(null,{status:204}));
if(p==='/rest/v1/records')return Promise.resolve(m==='DELETE'?new Response(null,{status:204}):new Response('[]',{status:201,headers:j}));
return Promise.resolve(new Response('{"message":"Read-only preview"}',{status:403,headers:j}))};
if(window.Notification)Notification.requestPermission=async()=>'denied';
addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.textContent='READ-ONLY PREVIEW - nothing is saved';b.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:0;right:0;z-index:2147483647;background:#9A3F22;color:#fff;font:700 11px system-ui;text-align:center;padding:3px;pointer-events:none';document.body.appendChild(b)})})();
