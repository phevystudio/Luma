// New: says what LUMA does on the sign-in screen, and invites people to turn on reminders.
(()=>{const HIDE='luma_nudge_hidden';
const box=(id,html,css)=>{const d=document.createElement('div');d.id=id;d.innerHTML=html;d.style.cssText=css;return d};
function paint(){
 const em=document.getElementById('em'),head=[...document.querySelectorAll('h1')].find(h=>h.textContent.trim()==='Sign in');
 if(em&&head&&!document.getElementById('lb-why'))head.after(box('lb-why','Turn one big goal into a tiny daily action. Plan your day, focus, and start again without guilt.','margin:6px 0 10px;font-weight:600;line-height:1.45'));
 const card=document.querySelector('#app .card'),today=['','#/','#/today'].includes(location.hash);
 const show=today&&card&&typeof USER!=='undefined'&&USER&&S.ready===USER.id&&S.routines.length&&!localStorage.getItem(HIDE)&&!(window.Notification&&Notification.permission==='granted');
 const old=document.getElementById('lb-nudge');
 if(!show){old?.remove();return}
 if(old)return;
 const ios=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;
 const d=box('lb-nudge','<b>One gentle reminder a day?</b><div style="margin:4px 0 10px;font-size:14px">'+(ios?'On iPhone, first tap Share, then Add to Home Screen. Open LUMA from that icon.':'A short line and your due items, so you remember to come back.')+'</div>'+(ios?'':'<button id="lb-go" style="border:0;border-radius:12px;padding:9px 14px;background:#1d1a2b;color:#fff;font-weight:700;margin-right:8px">Set up</button>')+'<button id="lb-no" style="border:0;background:none;padding:9px;font-weight:700">Not now</button>','background:#fff;border-radius:18px;padding:14px 16px;margin:0 0 12px;box-shadow:0 2px 10px #0000000d');
 card.before(d);
 d.querySelector('#lb-no').onclick=()=>{localStorage.setItem(HIDE,'1');d.remove()};
 const go=d.querySelector('#lb-go');if(go)go.onclick=()=>{location.hash='#/me'};
}
let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(paint,60)}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('hashchange',paint)})();
