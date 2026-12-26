const fs = require('fs');
const env = process.env.VERCEL_ENV;
if (!['production', 'preview', 'development'].includes(env)) throw new Error('VERCEL_ENV missing: ' + env);
const out = '.vercel/output', web = out + '/static', fn = out + '/functions/api/affirm.func';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(fn, { recursive: true });
fs.cpSync('app', web, { recursive: true });
const inject = (src) => {
  for (const name of ['index.html', 'app.html']) {
    const file = web + '/' + name, html = fs.readFileSync(file, 'utf8');
    if (!/<head[^>]*>/.test(html)) throw new Error('No <head> in ' + name);
    fs.copyFileSync('scripts/' + src, web + '/' + src);
    fs.writeFileSync(file, html.replace(/<head[^>]*>/, (h) => h + '<script src="/' + src + '"></script>'));
  }
};
if (env !== 'production') inject('readonly.js');
inject('offline.js');
// app features added after recovery
fs.writeFileSync(web + '/index.html', fs.readFileSync(web + '/index.html', 'utf8').replace('</body>', () => '<script src="/boost.js"></script><script src="/countdown.js"></script><script src="/i18n.js"></script></body>'));
const list = fs.readFileSync('app/affirm.js', 'utf8').split('\n').slice(3, 6);
if (!list[0].startsWith('const LINES=') || !list[2].startsWith('const pickLine=')) throw new Error('affirm.js layout changed');
const handler = `
module.exports=(req,res)=>{const q=new URL(req.url,'http://x').searchParams;
const day=z=>new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let d;try{d=day(q.get('tz')||'Asia/Jakarta')}catch(e){d=day('Asia/Jakarta')}
const[y,m,x]=d.split('-').map(Number),line=pickLine(Math.floor(Date.UTC(y,m-1,x)/864e5));
res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Cache-Control','no-store');
const j=q.get('format')==='json';res.setHeader('Content-Type',j?'application/json':'text/plain; charset=utf-8');
res.end(j?JSON.stringify({date:d,line}):line)};
`;
fs.writeFileSync(fn + '/index.js', list.join('\n') + handler);
fs.writeFileSync(fn + '/.vc-config.json', JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.js', launcherType: 'Nodejs', shouldAddHelpers: false }));
fs.writeFileSync(out + '/config.json', '{"version":3}');
console.log('Built for ' + env);
