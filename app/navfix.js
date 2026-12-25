/* floating nav: stay glued to the bottom of the screen on iOS (no transform centring, own layer, self-heal) */
(()=>{const st=document.createElement('style');
st.textContent='nav{left:0!important;right:0!important;margin:0 auto!important;transform:translate3d(0,var(--navfix,0px),0)!important;-webkit-transform:translate3d(0,var(--navfix,0px),0)!important;will-change:transform;-webkit-backface-visibility:hidden}.fab{will-change:transform}';
document.head.appendChild(st);
const vv=window.visualViewport;let raf=0;
const fix=()=>{raf=0;const n=document.querySelector('nav');if(!n)return;
document.documentElement.style.setProperty('--navfix','0px');
if(!vv)return;const r=n.getBoundingClientRect(),want=vv.offsetTop+vv.height-(innerHeight-r.bottom);
const d=Math.round(want-r.bottom);if(Math.abs(d)>3&&Math.abs(d)<400)document.documentElement.style.setProperty('--navfix',d+'px')};
const q=()=>{if(!raf)raf=requestAnimationFrame(fix)};
window.addEventListener('scroll',q,{passive:true});window.addEventListener('resize',q);if(vv){vv.addEventListener('scroll',q);vv.addEventListener('resize',q)}
})();
