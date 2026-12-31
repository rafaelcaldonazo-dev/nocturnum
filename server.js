// Servidor do Nocturnum: entrega o jogo e compartilha a posição dos jogadores.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const PORTA=process.env.PORT||3000,MAXIMO=50,pagina=path.join(__dirname,'index.html');
const web=http.createServer((q,r)=>{if(q.url.split('?')[0]!='/'){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':'text/html; charset=utf-8'});fs.createReadStream(pagina).pipe(r)});
const wss=new WebSocketServer({server:web,path:'/ws',maxPayload:512});let proximo=1;
const texto=v=>typeof v=='string'?v.replace(/[\u0000-\u001f]/g,'').slice(0,16):'';
const inteiro=v=>Number.isInteger(v)&&v>=0&&v<200;
wss.on('connection',ws=>{if(wss.clients.size>MAXIMO)return ws.close(1013,'Servidor cheio');
 ws.id=proximo++;ws.vivo=true;let ultimo=0;ws.on('pong',()=>ws.vivo=true);ws.on('error',()=>{});
 ws.on('message',d=>{if(Date.now()-ultimo<80)return;ultimo=Date.now();let m;try{m=JSON.parse(d)}catch(e){return}
  if(m===null||m.sair){ws.j=null;return}
  if(![m.a,m.x,m.y].every(inteiro)||!texto(m.n))return;ws.j={id:ws.id,n:texto(m.n),c:texto(m.c),r:texto(m.r),a:m.a,x:m.x,y:m.y}})});
setInterval(()=>{const todos=[...wss.clients].filter(c=>c.j);
 for(const c of todos)if(c.readyState==1)c.send(JSON.stringify(todos.filter(o=>o!=c&&o.j.a==c.j.a).map(o=>o.j)))},200);
setInterval(()=>{for(const c of wss.clients){if(!c.vivo){c.terminate();continue}c.vivo=false;c.ping()}},15000);
web.listen(PORTA,()=>console.log('Nocturnum em http://localhost:'+PORTA));
