/* LUMA notifications only. No caching, so updates are never held back. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
e.waitUntil(self.registration.showNotification(d.title||'LUMA',{body:d.body||'',icon:'/icon-192.png',data:{url:d.url||'/#/today'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=e.notification.data&&e.notification.data.url||'/';
e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l[0];if(c){c.focus();return c.navigate?c.navigate(url).catch(()=>{}):null}return self.clients.openWindow(url)}))});
