(()=>{'use strict';
const XV='20261125a';
/* ---------- styles ---------- */
const st=document.createElement('style');st.textContent=`
.brand{display:flex;align-items:center;gap:8px}.brand img{border-radius:8px;display:block}
@keyframes pop{0%{transform:scale(.6)}55%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes fly{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.ck.pop{animation:pop .38s cubic-bezier(.2,.9,.3,1.4);position:relative;overflow:visible}
.ck i.bp{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;pointer-events:none;animation:fly .6s ease-out forwards}
.row[data-sw]{position:relative;background:#fff}.row[data-sw]::after{content:"Delete";position:absolute;left:100%;top:50%;transform:translateY(-50%);margin-left:14px;font-weight:800;font-size:12.5px;color:#9A3F22}
.row.swarm{background:#FBE3DC}
.fxok{width:46px;height:28px;border-radius:14px;background:rgba(28,26,38,.2);position:relative;border:0;padding:0;cursor:pointer}.fxok i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}.fxok.on{background:var(--ok)}.fxok.on i{left:21px}
.sh input[type=time],.sh input[type=date],.sh input[type=number]{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:46px;margin:0;-webkit-appearance:none;appearance:none;box-sizing:border-box;text-align:left}
.sh input[type=time]::-webkit-date-and-time-value,.sh input[type=date]::-webkit-date-and-time-value{text-align:left;min-width:0;margin:0}
.sh .fl,.sh .fl>div{min-width:0}
`;document.head.appendChild(st);
/* ---------- feedback: sound + haptics ---------- */
const fxOn=()=>localStorage.getItem('luma_fx')!=='off';
function wav(notes,len){const sr=22050,n=Math.floor(sr*len),f=new Float32Array(n);
notes.forEach(([hz,d,l])=>{const s0=Math.floor(d*sr),sl=Math.floor(l*sr);for(let i=0;i<sl&&s0+i<n;i++){const t=i/sr,e=Math.min(1,i/(sr*.01))*Math.exp(-t*6.5);f[s0+i]+=(Math.sin(6.2832*hz*t)*.42+Math.sin(6.2832*hz*2*t)*.1)*e}});
const b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
let EL=null,CUR='',U={};
function chime(big){try{const k=big?'b':'s';if(!U[k])U[k]=wav(big?[[523.25,0,.7],[659.25,.1,.7],[783.99,.2,.7],[1046.5,.32,1]]:[[659.25,0,.55],[987.77,.09,.7]],big?1.4:.8);
if(!EL){EL=new Audio();EL.preload='auto';EL.setAttribute('playsinline','')}
if(CUR!==k){EL.src=U[k];CUR=k}EL.volume=1;EL.currentTime=0;const p=EL.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function tick(){try{if(navigator.vibrate){navigator.vibrate(18);return}const l=document.createElement('label');l.style.cssText='position:fixed;opacity:0;pointer-events:none';l.innerHTML='<input type="checkbox" switch>';document.body.appendChild(l);l.firstChild.click();setTimeout(()=>l.remove(),60)}catch(e){}}
function burst(id){const b=document.querySelector('button.ck[data-id="'+id+'"]');if(!b)return;b.classList.add('pop');const C=['#7B6FE0','#4E9A78','#E3A94B','#D9915F','#5B8DEF'];
for(let k=0;k<8;k++){const a=k/8*Math.PI*2,i=document.createElement('i');i.className='bp';i.style.setProperty('--dx',Math.cos(a)*26+'px');i.style.setProperty('--dy',Math.sin(a)*26+'px');i.style.background=C[k%5];b.appendChild(i)}}
function allDone(){const t=T0(),s=items(t).s,k=S.tasks.filter(x=>x.done?x.doneDate===t:(x.due&&x.due<=t)||x.pinned);return s.length+k.length>0&&s.every(x=>x.state==='done')&&k.every(x=>x.done)}
function wrap(name,get){const f=A[name];A[name]=async function(e,el,ev){const was=get(e.id),fx=fxOn();const x=was;if(fx&&x&&!x.done&&x.state!=='done'){tick();chime(false)}const r=await f.call(this,e,el,ev);const y=get(e.id);if(y&&(y.done||y.state==='done')&&!(x&&(x.done||x.state==='done'))){burst(e.id);if(allDone()){if(fx)setTimeout(()=>chime(true),250);toast('Everything done for today. Nice work.')}}return r}}
wrap('tsess',id=>sx(id));wrap('ttask',id=>tx(id));
/* ---------- me: sound toggle ---------- */
A.fxtoggle=()=>{localStorage.setItem('luma_fx',fxOn()?'off':'on');if(fxOn()){tick();chime(false)}draw()};
/* ---------- brand + decorations after every draw ---------- */
const LOGO='<img src="/apple-touch-icon.png" width="28" height="28" alt="" />';
const _draw=draw;draw=function(){_draw();try{const app=document.getElementById('app');if(!app||!USER)return;const p=location.hash.replace(/^#\/?/,'').split('/')[0]||'today';
if(p==='today'){const f=app.querySelector('.r.sp .l');if(f&&!f.closest('.brand')){const w=document.createElement('span');w.className='brand';f.parentNode.insertBefore(w,f);w.innerHTML=LOGO;w.appendChild(f)}}
if(p==='me'||p==='settings'){const c=[...app.querySelectorAll('.card')].find(x=>/Your data/.test(x.textContent));if(c)c.insertAdjacentHTML('beforebegin','<div class="card r sp"><div class="fl"><div class="t">Sound &amp; haptics</div><div class="m">A chime and a tap when you finish something</div></div><button class="fxok '+(fxOn()?'on':'')+'" data-act="fxtoggle" role="switch" aria-checked="'+fxOn()+'" aria-label="Sound and haptics"><i></i></button></div>')}}catch(e){}};
/* ---------- loading splash while data loads ---------- */
const _su=setUser;setUser=async function(u){if(u&&(!USER||u.id!==USER.id)){const a=document.getElementById('app');if(a)a.innerHTML='<div class="splash"><img src="/apple-touch-icon.png" width="64" height="64" alt="" style="border-radius:16px"><div class="m">Loading your data…</div></div>'}return _su(u)};
/* ---------- forgot password with email code ---------- */
const FP={on:false,step:'email',email:'',err:'',ok:'',busy:false,t:0};
const _da=drawAuth;
function fpHtml(){const hd='<div style="padding-top:10vh;display:flex;flex-direction:column;gap:12px"><div class="brand"><img src="/apple-touch-icon.png" width="44" height="44" alt="" /></div>';
const msg=(FP.err?'<div class="t" style="color:#9A3F22" role="alert">'+esc(FP.err)+'</div>':'')+(FP.ok?'<div class="t" style="color:#2D6B4E" role="status">'+esc(FP.ok)+'</div>':'');
if(FP.step==='email')return hd+'<h1>Reset password</h1><div class="m">Enter your email. We will send a 6-digit code.</div><div class="card" style="display:flex;flex-direction:column;gap:10px"><div><label for="fpe">Email</label><input type="text" id="fpe" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" value="'+esc(FP.email)+'"></div>'+msg+'<button class="btn w" data-act="fpsend">'+(FP.busy?'Sending…':'Send code')+'</button><button class="btn t2 w" data-act="fpback">Back to sign in</button></div></div>';
return hd+'<h1>Enter your code</h1><div class="m">We sent a 6-digit code to '+esc(FP.email)+'. Check spam if you do not see it.</div><div class="card" style="display:flex;flex-direction:column;gap:10px"><div><label for="fpc">Code</label><input type="text" id="fpc" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="123456"></div><div><label for="fpp">New password</label><input type="password" id="fpp" autocomplete="new-password"></div><div><label for="fpq">Repeat new password</label><input type="password" id="fpq" autocomplete="new-password"></div>'+msg+'<button class="btn w" data-act="fpverify">'+(FP.busy?'Checking…':'Reset password')+'</button><button class="btn s w" data-act="fpsend" data-again="1">Send a new code</button><button class="btn t2 w" data-act="fpback">Back to sign in</button></div></div>'}
function fpDraw(){const a=document.getElementById('app');a.innerHTML=fpHtml();document.getElementById('layer').innerHTML=''}
drawAuth=function(){if(FP.on)return fpDraw();_da();try{const c=document.querySelector('#app .card');if(c&&!c.querySelector('[data-act=forgot]')&&document.querySelector('#app [data-act=signin]'))c.insertAdjacentHTML('beforeend','<button class="btn t2 w" data-act="forgot">Forgot password?</button>');const h=document.querySelector('#app h1');if(h&&!document.querySelector('#app .brand'))h.insertAdjacentHTML('beforebegin','<div class="brand"><img src="/apple-touch-icon.png" width="44" height="44" alt="" /></div>')}catch(e){}};
A.forgot=()=>{FP.on=true;FP.step='email';FP.err='';FP.ok='';FP.email=(typeof AUTHEM==='string'?AUTHEM:'')||'';fpDraw()};
A.fpback=()=>{FP.on=false;FP.err='';FP.ok='';drawAuth()};
A.fpsend=async(e)=>{const again=e&&e.again;const el=document.getElementById('fpe');const em=(el?el.value:FP.email).trim();FP.email=em;FP.err='';FP.ok='';
if(!/^\S+@\S+\.\S+$/.test(em)){FP.err='Enter a valid email.';return fpDraw()}
if(Date.now()-FP.t<30000&&again){FP.err='Please wait a few seconds before asking for another code.';return fpDraw()}
FP.busy=true;fpDraw();const{error}=await sb.auth.resetPasswordForEmail(em);FP.busy=false;
if(error){FP.err=error.message;return fpDraw()}FP.t=Date.now();FP.step='code';FP.ok=again?'A new code is on its way.':'';fpDraw()};
A.fpverify=async()=>{const code=document.getElementById('fpc').value.trim(),p1=document.getElementById('fpp').value,p2=document.getElementById('fpq').value;FP.err='';FP.ok='';
if(!/^\d{6}$/.test(code)){FP.err='Enter the 6-digit code from your email.';return fpDraw()}
if(p1.length<6){FP.err='Use a password of at least 6 characters.';return fpDraw()}
if(p1!==p2){FP.err='The two passwords do not match.';return fpDraw()}
FP.busy=true;fpDraw();const r=await sb.auth.verifyOtp({email:FP.email,token:code,type:'recovery'});FP.busy=false;
if(r.error){FP.err=r.error.message;return fpDraw()}
FP.on=false;const u=await sb.auth.updateUser({password:p1});
setTimeout(()=>toast(u.error?'Signed in, but the password was not changed. Use Me > Change password.':'Password updated. You are signed in.'),400)};
/* ---------- swipe left to delete a task ---------- */
let SW=null,LASTDEL=null,SWT=0;
document.addEventListener('touchstart',e=>{const r=e.target.closest&&e.target.closest('.row');if(!r||!r.querySelector('[data-act="otask"]')||SH)return;const t=e.touches[0];SW={r,x:t.clientX,y:t.clientY,dx:0,on:false}},{passive:true});
document.addEventListener('touchmove',e=>{if(!SW)return;const t=e.touches[0],dx=t.clientX-SW.x,dy=t.clientY-SW.y;
if(!SW.on){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5){SW.on=true;SW.r.dataset.sw='1';SW.card=SW.r.closest('.card');if(SW.card)SW.card.style.overflow='hidden'}else if(Math.abs(dy)>12){SW=null;return}else return}
SW.dx=Math.min(0,dx);SW.r.style.transition='none';SW.r.style.transform='translateX('+SW.dx+'px)';SW.r.classList.toggle('swarm',SW.dx<-90)},{passive:true});
document.addEventListener('touchend',()=>{const s=SW;SW=null;if(!s||!s.on)return;SWT=Date.now();const r=s.r;r.style.transition='transform .18s,opacity .18s';
if(s.dx<-90){r.style.transform='translateX(-110%)';r.style.opacity='0';const el=r.querySelector('[data-act="otask"]'),t=el&&tx(el.dataset.id);setTimeout(async()=>{if(!t){draw();return}LASTDEL=t;await del('tasks',t.id);draw();toast('Task deleted',true)},180)}else{r.style.transform='';delete r.dataset.sw;r.classList.remove('swarm');if(s.card)s.card.style.overflow=''}});
document.addEventListener('click',e=>{if(Date.now()-SWT<450){e.stopPropagation();e.preventDefault()}},true);
A.toastundo=async()=>{if(!LASTDEL)return;const t=LASTDEL;LASTDEL=null;await put('tasks',t);TOAST=null;draw()};
/* ---------- pick up new versions of this file automatically ---------- */
async function chkX(){try{const t=await(await fetch('/extras.js',{cache:'no-store'})).text(),m=t.match(/XV='([^']+)'/);if(m&&m[1]!==XV)location.reload()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chkX()});
if(USER)draw();else if(document.getElementById('app')&&document.getElementById('app').querySelector('.splash')===null&&!USER)try{drawAuth()}catch(e){}
})();
