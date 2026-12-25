(()=>{'use strict';
const m=document.querySelector('meta[name="luma-page"]');const cur=m&&m.content;if(!cur)return;
async function chk(){try{const t=await(await fetch('/',{cache:'no-store'})).text(),x=t.match(/name="luma-page" content="([^"]+)"/);
if(x&&x[1]!==cur){const k='luma_reload',last=+sessionStorage.getItem(k)||0;if(Date.now()-last>20000){sessionStorage.setItem(k,String(Date.now()));location.reload()}}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()});
})();
/* monthly recap */
document.body.appendChild(Object.assign(document.createElement('script'),{src:'/recap.js',async:false}));
/* features added later: load order matters */
['base','plan','vision','push','more','week','system','affirm','lists','onboard','legal','ui','navfix'].forEach(n=>document.body.appendChild(Object.assign(document.createElement('script'),{src:'/'+n+'.js',async:false})));
