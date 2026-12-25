(()=>{'use strict';
/* LUMA first run: a 2-minute setup that ends with a real goal, one tiny daily action and one must-do. Only for brand-new, empty accounts. */
const{el}=LX;
const LS='luma_onb';
const AREAS=[
{k:'study',e:'📚',n:'Study or exams',g:'Pass my exam',a:[['Focused study block',20],['Review my notes',15],['Practice questions',25]]},
{k:'skill',e:'🌱',n:'Learn a skill or language',g:'Learn something new',a:[['Practice session',20],['Vocabulary or theory review',10],['Watch or read in the new language',15]]},
{k:'fit',e:'💪',n:'Health and fitness',g:'Get fitter and stronger',a:[['Walk or workout',20],['Stretching',10],['Prepare a healthy meal',30]]},
{k:'work',e:'🚀',n:'Money and career',g:'Build my career',a:[['One career task',25],['Learn about money',15],['Update my CV or portfolio',20]]},
{k:'calm',e:'🌿',n:'Calm and self-care',g:'Feel calmer every day',a:[['Journal',10],['Quiet walk',20],['Skincare or self-care',15]]},
{k:'make',e:'🎨',n:'Create something',g:'Finish my creative project',a:[['Create for a little while',25],['Plan the next step',10],['Share a small piece',15]]}];
const MUST=['Gratitude','Drink enough water','Check my screen time','Stretch for 2 minutes'];
const DAYS={all:[0,1,2,3,4,5,6],wk:[0,1,2,3,4],mwf:[0,2,4]};
const TIMES={none:'',am:'08:00',pm:'15:00',eve:'19:00'};
let st=null;
const isNew=()=>{try{if(localStorage.getItem(LS))return false}catch(e){}
return USER&&S.ready===USER.id&&!S.set.onboarded&&!S.goals.length&&!S.routines.length&&!S.tasks.length&&!(S.habits||[]).length};
const done=async(skip)=>{try{localStorage.setItem(LS,'1')}catch(e){}S.set.onboarded=true;try{await saveSet()}catch(e){}
const o=document.querySelector('.lx-onb');if(o)o.remove();document.body.style.overflow='';st=null;location.hash='#/today';draw()};
const CSS='.lx-onb{position:fixed;inset:0;z-index:9999;background:#F7F1E8;overflow:auto;-webkit-overflow-scrolling:touch;padding:max(22px,env(safe-area-inset-top)) 20px max(22px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center}.lx-onb .in{width:100%;max-width:440px;display:flex;flex-direction:column;gap:14px;margin:auto 0}.lx-onb h1{font-family:Bricolage Grotesque,system-ui,sans-serif;font-size:27px;line-height:1.15;letter-spacing:-.02em;margin:0;color:#1E1A33}.lx-onb p{margin:0;color:#4A4560;font-size:15px;line-height:1.5}.lx-onb .dots{display:flex;gap:6px;justify-content:center}.lx-onb .dots i{width:7px;height:7px;border-radius:9px;background:rgba(28,26,38,.15)}.lx-onb .dots i.on{background:#5E52C9;width:20px}.lx-onb .opt{display:flex;align-items:center;gap:12px;text-align:left;width:100%;background:#fff;border:1.5px solid rgba(28,26,38,.12);border-radius:16px;padding:14px;font-size:15px;font-weight:800;color:#1E1A33;cursor:pointer;min-height:54px}.lx-onb .opt.on{border-color:#5E52C9;background:#EFEDFB}.lx-onb .opt b{font-size:22px}.lx-onb input{width:100%;box-sizing:border-box;min-height:48px;border-radius:14px;border:1.5px solid rgba(28,26,38,.2);padding:0 14px;font-size:16px;background:#fff}.lx-onb label{font-size:12px;font-weight:800;color:#4A4560;text-transform:uppercase;letter-spacing:.06em}.lx-onb .skip{background:none;border:0;color:#4A4560;font-weight:700;font-size:13px;padding:10px;cursor:pointer;text-decoration:underline}.lx-onb .row2{display:flex;gap:10px}.lx-onb .row2>*{flex:1}.lx-onb .btn.w{position:sticky;bottom:10px;box-shadow:0 8px 20px rgba(28,26,38,.18)}.lx-onb .back{background:none;border:0;color:#4A4560;font-weight:800;font-size:14px;padding:8px 0;align-self:flex-start;cursor:pointer}';
const sty=document.createElement('style');sty.textContent=CSS;document.head.appendChild(sty);
const chip=(on,act,v,t)=>`<button type="button" class="chip ${on?'on':''}" data-o="${act}" data-v="${v}" style="${on?'background:#5E52C9;color:#fff;border-color:#5E52C9':''}">${t}</button>`;
function view(){const a=AREAS.find(x=>x.k===st.area)||AREAS[0],n=6,s=st.step;
const dots=`<div class="dots">${Array.from({length:n},(_,i)=>`<i class="${i===s?'on':''}"></i>`).join('')}</div>`;
const back=s>0&&s<5?'<button class="back" data-o="back">‹ Back</button>':'';
const skip=s<5?'<button class="skip" data-o="skip">Skip for now</button>':'';
let b='';
if(s===0)b=`<div style="font-size:42px">✨</div><h1>Big goals get done in small, kind days.</h1><p>LUMA turns one goal into a tiny daily system. No guilt, no streak pressure. Let us set up yours in about two minutes.</p><div><label>What should I call you? (optional)</label><input data-o="name" value="${esc(st.name)}" placeholder="Your name" maxlength="30" autocomplete="given-name"></div><button class="btn w" data-o="next">Let's begin</button>`;
if(s===1)b=`<h1>What do you want to make progress on?</h1><p>Pick the one that matters most right now. You can add more later.</p>${AREAS.map(x=>`<button class="opt ${st.area===x.k?'on':''}" data-o="area" data-v="${x.k}"><b>${x.e}</b>${x.n}</button>`).join('')}`;
if(s===2)b=`<h1>Name your goal.</h1><p>Short and honest is enough. You can change it any time.</p><div><label>My goal</label><input data-o="goal" value="${esc(st.goal)}" maxlength="80"></div><button class="btn w" data-o="next">Next</button>`;
if(s===3)b=`<h1>Choose one tiny daily action.</h1><p>Small enough that you can do it on a tired day. Even a shorter version still counts.</p>${a.a.map((x,i)=>`<button class="opt ${st.act===x[0]?'on':''}" data-o="act" data-v="${i}">${esc(x[0])}</button>`).join('')}<div><label>Or write your own</label><input data-o="actname" value="${esc(st.act)}" maxlength="60"></div><div><label>How long</label><div class="chips">${[10,20,30].map(m=>chip(st.min===m,'min',m,m+' min')).join('')}</div></div><div><label>Which days</label><div class="chips">${chip(st.days==='all','days','all','Every day')}${chip(st.days==='wk','days','wk','Weekdays')}${chip(st.days==='mwf','days','mwf','Mon, Wed, Fri')}</div></div><div><label>Time of day</label><div class="chips">${chip(st.time==='none','time','none','Anytime')}${chip(st.time==='am','time','am','Morning')}${chip(st.time==='pm','time','pm','Afternoon')}${chip(st.time==='eve','time','eve','Evening')}</div></div><button class="btn w" data-o="next">Next</button>`;
if(s===4)b=`<h1>One small thing, every day.</h1><p>A must-do has no time and no routine. It just waits for you, and gets crossed out when done.</p><div class="chips">${MUST.map(m=>chip(st.must.includes(m),'must',esc(m),esc(m))).join('')}</div><div><label>Or add your own</label><input data-o="mustcustom" value="${esc(st.mc)}" maxlength="50"></div><button class="btn w" data-o="finish">Finish setup</button>`;
if(s===5)b=`<div style="font-size:42px">🌤️</div><h1>${st.name?esc(st.name)+', you':'You'} are set.</h1><p>Your goal is saved, and your first tiny action is already on your Today page. If a day goes badly, use <b>Take a rest day</b> or <b>Let go of all</b>. Nothing here will ever make you feel behind.</p><p>Tip: open <b>Me</b> and turn on reminders to get one kind line each morning.</p><button class="btn w" data-o="go">Open my Today</button>`;
return `<div class="in">${back}${dots}${b}${skip}</div>`}
function mount(){let o=document.querySelector('.lx-onb');if(!o){o=document.createElement('div');o.className='lx-onb';o.setAttribute('role','dialog');o.setAttribute('aria-label','Welcome to LUMA');document.body.appendChild(o);document.body.style.overflow='hidden';
o.addEventListener('input',e=>{const k=e.target.dataset.o;if(!k)return;if(k==='name')st.name=e.target.value;if(k==='goal')st.goal=e.target.value;if(k==='actname'){st.act=e.target.value;o.querySelectorAll('.opt[data-o=act]').forEach(x=>x.classList.remove('on'))}if(k==='mustcustom')st.mc=e.target.value});
o.addEventListener('click',async e=>{const t=e.target.closest('[data-o]');if(!t||t.tagName==='INPUT')return;const k=t.dataset.o,v=t.dataset.v;
if(k==='skip'){return done(true)}
if(k==='back'){st.step--;return render()}
if(k==='next'){if(st.step===1&&!st.area)return;if(st.step===2&&!st.goal.trim()){return}if(st.step===3&&!st.act.trim())return;st.step++;return render()}
if(k==='area'){const a=AREAS.find(x=>x.k===v);const was=AREAS.find(x=>x.k===st.area);st.area=v;if(!st.goal.trim()||(was&&st.goal===was.g))st.goal=a.g;st.act=a.a[0][0];st.min=a.a[0][1];st.step=2;return render()}
if(k==='act'){const a=AREAS.find(x=>x.k===st.area).a[+v];st.act=a[0];st.min=a[1];return render()}
if(k==='min'){st.min=+v;return render()}if(k==='days'){st.days=v;return render()}if(k==='time'){st.time=v;return render()}
if(k==='must'){const i=st.must.indexOf(v);i<0?st.must.push(v):st.must.splice(i,1);return render()}
if(k==='go'){return done()}
if(k==='finish'){t.disabled=true;await create();st.step=5;return render()}})}
const sc=o.scrollTop;o.innerHTML=view();const f=o.querySelector('input:not([data-o=name])');o.scrollTop=0}
const render=mount;
async function create(){const a=AREAS.find(x=>x.k===st.area)||AREAS[0],t0=T0();
if(st.name.trim()){S.set.name=st.name.trim().slice(0,30)}
const gid=uid(),rid=uid();
await put('goals',{id:gid,title:st.goal.trim().slice(0,80),notes:'',target:'',archived:false,milestones:[{id:uid(),title:'Complete my first week',done:false,due:ad(t0,7)}]});
const r={id:rid,name:({study:'Study',skill:'Learning',fit:'Fitness',work:'Career',calm:'Self-care',make:'Creating'})[a.k],status:'active',color:COL[0],goalId:gid,templates:[{id:uid(),name:st.act.trim().slice(0,60),minutes:st.min,time:TIMES[st.time],days:DAYS[st.days],notes:''}]};
await put('routines',r);await gen(r);
const ms=[...st.must,...(st.mc.trim()?[st.mc.trim().slice(0,50)]:[])];
for(const m of ms)await put('habits',{id:uid(),title:m,at:Date.now()+ms.indexOf(m)});
S.set.onboarded=true;await saveSet();try{localStorage.setItem(LS,'1')}catch(e){}}
LX.hooks.push(()=>{if(st||!isNew())return;st={step:0,name:S.set.name||'',area:'',goal:'',act:'',min:20,days:'all',time:'none',must:['Gratitude'],mc:''};mount()});
})();
