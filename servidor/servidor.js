/* ================= Servidor de salas de Tintazo =================
   Solo reparte presencia entre quienes están conectados: una sala central y salas de partida de dos personas.
   No guarda nada en disco, no escribe en el registro quién entra ni qué se manda, y al apagarse no queda nada.
   La partida la calcula el móvil del anfitrión: esto es un cartero, no un árbitro. */
'use strict';
const http=require('http'),{createHash}=require('crypto'),{WebSocketServer}=require('ws'),{pon}=require('./cambios');

/* Mensajes (listas JSON). Del móvil: h saludo, e entrar, s salir, p cambios, l latido.
   Del servidor: h tu nombre público, e has entrado (con los que hay), n no puedes entrar, t persona entera, p cambios de una persona, b se va, c novedades de la sala central, l latido. */
function crear(o={}){
 const E=process.env,num=(k,d)=>{const v=Number(o[k]??E[k]);return(o[k]??E[k]??'')!==''&&Number.isFinite(v)&&v>=0?v:d},
  PUERTO=num('PUERTO',num('PORT',8787)),MAX_PERSONAS=num('MAX_PERSONAS',500),MAX_SALAS=num('MAX_SALAS',250),MAX_POR_SALA=num('MAX_POR_SALA',4),MAX_MENSAJE=num('MAX_MENSAJE',8192),
  POR_SEGUNDO=num('MENSAJES_POR_SEGUNDO',40),COMPRIMIR=num('COMPRIMIR',1),RESERVA=num('RESERVA_MS',12000),
  // por defecto, la app (Capacitor en Android y iPhone) y las pruebas en el propio ordenador
  ORIGENES=String(o.ORIGENES??E.ORIGENES??'https://localhost,capacitor://localhost,http://localhost:*,http://127.0.0.1:*').split(',').map(s=>s.trim().replace(/\/$/,'')).filter(Boolean),
  MAX_CENTRAL=1024,ahora=()=>performance.now(),nace=Date.now();
 const vivas=new Map(),salas=new Map([['',{n:'',gente:new Map(),hueco:new Map()}]]),central=salas.get(''),cambios=new Map();let entra=0,sale=0,tC=0;
 const origenOk=h=>ORIGENES.includes('*')||!!h&&ORIGENES.some(p=>p===h||p.endsWith(':*')&&(h===p.slice(0,-2)||h.startsWith(p.slice(0,-1))&&/^\d+$/.test(h.slice(p.length-1))));

 const web=http.createServer((q,r)=>{if(o.web&&o.web(q,r))return;const ok=q.method==='GET'&&q.url==='/salud';
  r.writeHead(ok?200:404,{'content-type':'application/json','cache-control':'no-store'});r.end(ok?JSON.stringify(datos()):'{}')});
 const datos=()=>{let a=entra,b=sale;for(const w of wss.clients)if(w._c){a+=w._c.zoc.bytesRead;b+=w._c.zoc.bytesWritten}return{ok:true,personas:vivas.size,partidas:salas.size-1,minutos:Math.floor((Date.now()-nace)/60000),entradaKB:Math.round(a/1024),salidaKB:Math.round(b/1024)}};
 const wss=new WebSocketServer({noServer:true,maxPayload:MAX_MENSAJE,clientTracking:true,
  // comprime recordando los mensajes anteriores: casi todo se repite. Ventana pequeña para gastar poca memoria por persona
  perMessageDeflate:COMPRIMIR?{threshold:60,serverMaxWindowBits:13,clientMaxWindowBits:13,zlibDeflateOptions:{level:5,memLevel:6}}:false});
 web.on('upgrade',(q,s,h)=>{const no=t=>{s.on('error',()=>{});s.end(`HTTP/1.1 ${t}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`)};
  if(!origenOk(q.headers.origin))return no('403 Forbidden');if(wss.clients.size>=MAX_PERSONAS)return no('503 Service Unavailable');
  wss.handleUpgrade(q,s,h,w=>nueva(w,s))});

 function nueva(w,zoc){const c={w,zoc,id:'',salas:new Set(),oido:ahora(),nace:ahora(),fichas:POR_SEGUNDO*2,tF:ahora(),deuda:0,atras:null,falta:0};
  zoc.setNoDelay(true);
  w.on('pong',()=>{c.oido=ahora()});w.on('error',()=>{});
  w.on('close',cod=>{entra+=zoc.bytesRead;sale+=zoc.bytesWritten;fuera(c,cod!==1000&&cod!==1001)}); // 1000 y 1001: ha cerrado la página, no va a volver
  w.on('message',(d,bin)=>{const t=ahora();c.oido=t;
   /* Cupo de mensajes: quien se pasa un poco va más lento (se deja de leer su conexión y su móvil junta cambios); quien insiste, fuera. */
   c.fichas=Math.min(POR_SEGUNDO*2,c.fichas+(t-c.tF)*POR_SEGUNDO/1000)-1;c.tF=t;
   if(c.fichas<0){if(++c.deuda>POR_SEGUNDO*4)return echa(c,4008);if(!w.isPaused){w.pause();espera(c)}}else if(c.fichas>POR_SEGUNDO)c.deuda=0;
   if(bin)return echa(c,4002);try{atiende(c,JSON.parse(d))}catch{echa(c,4002)}});
  w._c=c}
 const espera=c=>{const f=-c.fichas-(ahora()-c.tF)*POR_SEGUNDO/1000;if(f>0)setTimeout(espera,f*1000/POR_SEGUNDO+10,c);else c.w.resume()};
 const echa=(c,cod)=>{if(c.fin)return;c.fin=1;c.w.close(cod);const t=setTimeout(()=>c.w.terminate(),1500);t.unref()};
 const di=(c,m)=>{if(c.w.readyState===1)c.w.send(typeof m==='string'?m:JSON.stringify(m))};

 function atiende(c,m){if(c.fin||!Array.isArray(m))return c.fin||echa(c,4002);const[q,n,x]=m;
  if(q==='h'){if(c.id)return;if(n!==1)return echa(c,4010);if(typeof x!=='string'||!/^[0-9a-f]{32}$/.test(x))return echa(c,4002);
   const id=createHash('sha256').update(x).digest('base64url').slice(0,10),v=vivas.get(id);
   if(v){fuera(v,1);v.fin=1;v.w.terminate()} // la misma persona vuelve antes de que se note que se cayó: vale la conexión nueva
   c.id=id;vivas.set(id,c);return di(c,['h',id])}
  if(!c.id)return echa(c,4002);
  if(q==='l')return di(c,'["l"]');
  if(q==='e')return entrar(c,n,x);
  const s=salas.get(n);if(!s||!c.salas.has(s))return; // mensajes que iban de camino al salir
  if(q==='s'){sacar(c,s);return oye(c)}
  if(q!=='p')return echa(c,4002);
  const p=s.gente.get(c.id);p.v=vale(pon(p.v,x),s);if(s===central){avisaC(c.id);return oye(c)}
  const t=JSON.stringify(['p',n,c.id,x]);for(const[id,z]of s.gente)if(id!==c.id)reparte(z.c,s,c.id,t)}
 const lista=s=>[...s.gente].filter(([,z])=>s!==central||Object.keys(z.v).length).map(([id,z])=>[id,z.v]);
 const vale=(v,s)=>{if(!v||typeof v!=='object'||Array.isArray(v)||Buffer.byteLength(JSON.stringify(v))>(s===central?MAX_CENTRAL:MAX_MENSAJE))throw Error('presencia');return v};

 function entrar(c,n,v){if(typeof n!=='string'||n&&!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n))return echa(c,4002);let s=salas.get(n);
  if(s&&c.salas.has(s))sacar(c,s),s=salas.get(n);
  if(!s){if(salas.size>MAX_SALAS)return di(c,['n',n,'limit_reached']);salas.set(n,s={n,gente:new Map(),hueco:new Map()})}
  if(s!==central){const t=ahora();s.hueco.delete(c.id);for(const[id,f]of s.hueco)if(f<t)s.hueco.delete(id);if(s.gente.size+s.hueco.size>=MAX_POR_SALA||c.salas.size>=4){limpia(s);return di(c,['n',n,'limit_reached'])}}
  vale(v,s);const p={c,v};
  // en la central solo se cuenta quien ha puesto algo (busca partida o espera a un amigo): los que miran menús no gastan tráfico
  di(c,['e',n,lista(s)]);
  s.gente.set(c.id,p);c.salas.add(s);if(s===central)return Object.keys(v).length&&avisaC(c.id);
  const t=JSON.stringify(['t',n,c.id,v]);for(const[id,z]of s.gente)if(id!==c.id)reparte(z.c,s,c.id,t)}
 function sacar(c,s,vuelve){const p=s.gente.get(c.id);if(!p||p.c!==c)return;s.gente.delete(c.id);c.salas.delete(s);if(s===central)return Object.keys(p.v).length&&avisaC(c.id);
  if(vuelve)s.hueco.set(c.id,ahora()+RESERVA); // si se le ha cortado, nadie le quita el sitio mientras vuelve
  const t=JSON.stringify(['b',s.n,c.id]);for(const z of s.gente.values()){z.c.atras?.delete(s.n+' '+c.id);di(z.c,t)}limpia(s)}
 const limpia=s=>{if(s!==central&&!s.gente.size&&!s.hueco.size)salas.delete(s.n)};
 function fuera(c,vuelve){for(const s of[...c.salas])sacar(c,s,vuelve);if(vivas.get(c.id)===c)vivas.delete(c.id)}

 /* Si alguien recibe despacio no se le amontonan mensajes: se apunta de quién le faltan cambios y, cuando su conexión se vacía, se le manda esa persona entera. */
 function reparte(c,s,id,t){if(c.atras||c.w.bufferedAmount>32768){if(!c.atras){c.atras=new Map();setTimeout(()=>ponAlDia(c),100)}c.atras.set(s.n+' '+id,[s,id]);return}di(c,t)}
 function ponAlDia(c){if(c.w.readyState!==1)return;if(c.w.bufferedAmount>4096){setTimeout(()=>ponAlDia(c),100);return}const A=c.atras;c.atras=null;for(const[s,id]of A.values()){const z=s.gente.get(id);if(z&&c.salas.has(s))di(c,['t',s.n,id,z.v])}}
 /* Sala central: las novedades salen juntas cada 150 ms, la misma lista para todos. */
 function avisaC(id){cambios.set(id,1);if(!tC)tC=setTimeout(()=>{tC=0;const L=[...cambios.keys()].map(i=>{const v=central.gente.get(i)?.v;return v&&Object.keys(v).length?[i,v]:[i]});cambios.clear();const t=JSON.stringify(['c',L]);for(const z of central.gente.values())if(sorda(z.c))z.c.falta=1;else if(z.c.w.bufferedAmount<262144)di(z.c,t);else z.c.w.terminate()},150)}
 // quien está jugando no necesita saber quién espera en la central: se le pone al día al terminar
 const sorda=c=>c.salas.size>1&&!Object.keys(central.gente.get(c.id)?.v||{}).length;
 const oye=c=>{if(c.falta&&!sorda(c)&&c.salas.has(central)){c.falta=0;di(c,['e','',lista(central)])}};

 /* Latidos: en partida se nota una conexión muerta en unos 7 s; en los menús, en menos de un minuto. */
 const reloj=setInterval(()=>{const t=ahora();for(const w of wss.clients){const c=w._c;if(!c)continue;const h=t-c.oido,j=c.salas.size>1;
   if(!c.id&&t-c.nace>5000||h>(j?7000:50000)&&!w.isPaused)w.terminate();else if(h>(j?2500:25000)&&w.readyState===1)w.ping()}
  for(const s of salas.values())if(s!==central&&s.hueco.size){for(const[id,f]of s.hueco)if(f<t)s.hueco.delete(id);limpia(s)}},1000);

 return{datos,salas,abre:()=>new Promise((si,no)=>{web.once('error',no);web.listen(PUERTO,o.HOST??E.HOST??'0.0.0.0',()=>si(web.address().port))}),
  // 1012 = "reinicio": los móviles vuelven solos y, si es rápido, la partida sigue
  cierra:()=>new Promise(r=>{clearInterval(reloj);clearTimeout(tC);for(const w of wss.clients)w.close(1012);setTimeout(()=>{for(const w of wss.clients)w.terminate();web.close(()=>r());web.closeAllConnections?.()},300)})}}

module.exports={crear};
if(require.main===module){const s=crear();s.abre().then(p=>console.log('Servidor de Tintazo en el puerto '+p),e=>{console.error('No se puede abrir el puerto: '+e.code);process.exit(1)});
 for(const q of['SIGTERM','SIGINT'])process.on(q,()=>s.cierra().then(()=>process.exit(0)))}
