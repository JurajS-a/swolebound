// node serve.js [port]: builds the game from everybody's folders into /tmp/swolebound, serves it and rebuilds when index.html is loaded
const {execFileSync}=require('child_process'),http=require('http'),fs=require('fs'),path=require('path'),OUT='/tmp/swolebound',PORT=+process.argv[2]||4170;
const build=()=>{try{return execFileSync('python3',[path.join(__dirname,'build.py'),OUT]).toString();}catch(e){return'BUILD FAILED '+(e.stderr||e);}};
fs.mkdirSync(OUT,{recursive:true});console.log(build());
const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/'){p='/index.html';if(!process.env.ONCE)build();}
  const f=path.join(OUT,path.normalize(p));if(!f.startsWith(OUT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r);}).listen(PORT,()=>console.log('http://localhost:'+PORT+'/'));
