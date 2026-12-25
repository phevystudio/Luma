(()=>{'use strict';
LX.hooks.push(({p})=>{if(p!=='me'||SH)return;const app=document.getElementById('app');if(!app||app.querySelector('.lx-legal'))return;
app.appendChild(LX.el('<div class="lx-legal" style="text-align:center;padding:14px 0 90px;font-size:13px;font-weight:700"><a href="/privacy" target="_blank" rel="noopener" style="color:#5E52C9;margin:0 10px">Privacy</a><a href="/terms" target="_blank" rel="noopener" style="color:#5E52C9;margin:0 10px">Terms</a><div style="color:#4A4560;font-weight:600;margin-top:6px">LUMA by Phevy Studio</div></div>'))});
})();
