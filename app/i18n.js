// New: interface language. English text is matched exactly; anything people typed (.t, inputs) is left alone.
(()=>{const L={id:'Indonesia',zh:'中文',es:'Español'},lang=localStorage.getItem('luma_lang')||'en';
const W=`Sign in|Masuk|登录|Iniciar sesión
Email|Email|邮箱|Correo
Password|Kata sandi|密码|Contraseña
Create a new account|Buat akun baru|注册新账号|Crear cuenta
Forgot password?|Lupa kata sandi?|忘记密码？|¿Olvidaste la contraseña?
Turn one big goal into a tiny daily action. Plan your day, focus, and start again without guilt.|Ubah satu tujuan besar jadi aksi kecil harian. Rencanakan hari, fokus, dan mulai lagi tanpa rasa bersalah.|把大目标变成每天的小行动。规划一天、专注，并毫无负担地重新开始。|Convierte una gran meta en una pequeña acción diaria. Planifica, concéntrate y vuelve a empezar sin culpa.
Today|Hari ini|今天|Hoy
Planner|Jadwal|日程|Agenda
Routines|Rutinitas|习惯计划|Rutinas
Progress|Progres|进度|Progreso
Me|Saya|我的|Yo
Good morning|Selamat pagi|早上好|Buenos días
Good afternoon|Selamat siang|下午好|Buenas tardes
Good evening|Selamat malam|晚上好|Buenas noches
To-do|Daftar tugas|待办|Tareas
To-do list ›|Daftar tugas ›|待办清单 ›|Lista de tareas ›
Goals|Tujuan|目标|Metas
Mon|Sen|周一|Lun
Tue|Sel|周二|Mar
Wed|Rab|周三|Mié
Thu|Kam|周四|Jue
Fri|Jum|周五|Vie
Sat|Sab|周六|Sáb
Sun|Min|周日|Dom
Day|Hari|日|Día
Week|Minggu|周|Semana
Month|Bulan|月|Mes
done today|selesai hari ini|今日已完成|hechas hoy
Next up|Berikutnya|下一项|Siguiente
Sessions|Sesi|时段|Sesiones
Tasks|Tugas|任务|Tareas
Every day|Setiap hari|每天|Cada día
Mark done|Tandai selesai|完成|Marcar hecho
Focus timer|Timer fokus|专注计时|Temporizador
No tasks for today.|Tidak ada tugas hari ini.|今天没有任务。|No hay tareas para hoy.
Nothing planned yet|Belum ada rencana|暂无安排|Nada planeado aún
+ Add a task|+ Tambah tugas|+ 添加任务|+ Añadir tarea
Create a routine|Buat rutinitas|创建计划|Crear rutina
Create routine|Buat rutinitas|创建计划|Crear rutina
Create your first routine|Buat rutinitas pertamamu|创建第一个计划|Crea tu primera rutina
Add goal|Tambah tujuan|添加目标|Añadir meta
+ Add|+ Tambah|+ 添加|+ Añadir
Add|Tambah|添加|Añadir
Add a task…|Tambah tugas…|添加任务…|Añadir tarea…
Add to schedule|Tambah ke jadwal|添加到日程|Añadir a la agenda
Add event or busy time|Tambah acara / waktu sibuk|添加事件或忙碌时间|Añadir evento
Your schedule is clear|Jadwalmu kosong|日程空闲|Agenda libre
Open|Belum|未完成|Pendientes
Done|Selesai|已完成|Hechas
All|Semua|全部|Todas
+ New list|+ Daftar baru|+ 新清单|+ Nueva lista
Nothing here|Kosong|暂无内容|Nada aquí
Your name (optional)|Namamu (opsional)|你的名字（选填）|Tu nombre (opcional)
Week starts on|Minggu dimulai hari|每周起始日|La semana empieza
Sign out|Keluar|退出登录|Cerrar sesión
Change email|Ganti email|更换邮箱|Cambiar correo
Change password|Ganti kata sandi|修改密码|Cambiar contraseña
Turn on reminders|Nyalakan pengingat|开启提醒|Activar recordatorios
Export or import|Ekspor atau impor|导出或导入|Exportar o importar
Delete all data|Hapus semua data|删除所有数据|Borrar todos los datos
Privacy|Privasi|隐私|Privacidad
Terms|Ketentuan|条款|Términos
Save|Simpan|保存|Guardar
Cancel|Batal|取消|Cancelar
Delete|Hapus|删除|Eliminar
DEADLINE PLANS|RENCANA DEADLINE|截止日期计划|PLANES CON FECHA
+ Plan a deadline|+ Buat rencana deadline|+ 制定计划|+ Planear fecha límite
Plan a deadline|Buat rencana deadline|制定计划|Planear fecha límite
Adjust|Atur ulang|重新分配|Ajustar
Save plan|Simpan rencana|保存计划|Guardar plan
What are you working toward?|Apa targetmu?|你的目标是什么？|¿Qué quieres lograr?
Deadline|Tenggat|截止日期|Fecha límite
Time (optional)|Jam (opsional)|时间（选填）|Hora (opcional)
How much work?|Seberapa banyak?|总量是多少？|¿Cuánto trabajo?
Counted in|Satuan|单位|Unidad
Days you can work|Hari yang tersedia|可用日期|Días disponibles`;
const map=new Map();const k={id:1,zh:2,es:3}[lang];
if(k)for(const r of W.split('\n')){const c=r.split('|');map.set(c[0].toLowerCase(),c[k])}
const swap=s=>{const t=map.get(s.trim().toLowerCase());return t&&s.trim()!==t?s.replace(s.trim(),()=>t):null};
function paint(){
 if(map.size){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){if(n.parentElement.closest('script,style,textarea,select,.t'))continue;const v=swap(n.nodeValue);if(v)n.nodeValue=v}
  for(const e of document.querySelectorAll('input[placeholder]')){const v=swap(e.placeholder);if(v)e.placeholder=v}
  document.documentElement.lang=lang}
 const host=document.getElementById('em')?.closest('.card')||(location.hash==='#/me'&&document.querySelector('#app .card'));
 if(host&&!document.getElementById('lang-pick')){const s=document.createElement('select');s.id='lang-pick';s.setAttribute('aria-label','Language');
  s.style.cssText='display:block;width:100%;margin:0 0 12px;padding:11px;border-radius:12px;border:1px solid #0002;background:#fff;color:#1d1a2b;font-size:16px';
  for(const [v,name] of Object.entries({en:'English',...L}))s.add(new Option('🌐 '+name,v,false,v===lang));
  s.onchange=()=>{localStorage.setItem('luma_lang',s.value);location.reload()};host.before(s)}}
let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(paint,150)}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('hashchange',()=>setTimeout(paint,150))})();
