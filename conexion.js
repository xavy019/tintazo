/* ================= Puerta única a la red =================
   Conexion.abrir() da una "sala central" con peers(), onPeers(fn,alCerrar), presence(parche), join(nombre) y leave().
   Con window.TINTAZO_SERVIDOR usa el servidor propio (carpeta servidor/); si no, la sala de Claude; si no hay nada, null.
   Sin TINTAZO_SERVIDOR aquí no se abre ninguna conexión: dentro de Claude están bloqueadas. */
const Conexion=(()=>{
/* --- cambios: copia exacta en servidor/cambios.js (prueba.mjs comprueba que son iguales) ---
   dif(a,b) dice cómo pasar de a hasta b; pon(a,o) lo aplica. [v] = valor nuevo; {k:o} = cambia por dentro (0 borra, n recorta una lista); [i,"xx",...] = trozos de un texto igual de largo. */
const tiene=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function dif(a,b){if(a===b)return;const L=Array.isArray(b);
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===L){const o={};let n=0;
  for(const k in b){const d=tiene(a,k)?dif(a[k],b[k]):[b[k]];if(d!==undefined){o[k]=d;n++}}
  if(L){if(b.length<a.length){o.n=b.length;n++}}else for(const k in a)if(!tiene(b,k)){o[k]=0;n++}
  if(!n)return;return JSON.stringify(o).length<JSON.stringify(b).length+2?o:[b]}
 if(typeof a==='string'&&typeof b==='string'&&a.length===b.length&&b.length>40){const r=[];
  for(let i=0;i<b.length;i++){if(a[i]===b[i])continue;let u=i;for(let j=i+1;j<b.length&&j-u<6;j++)if(a[j]!==b[j])u=j;r.push(i,b.slice(i,u+1));i=u}
  if(JSON.stringify(r).length<b.length)return r}
 return[b]}
function pon(a,o){if(Array.isArray(o)){if(o.length===1)return o[0];if(typeof a!=='string'||!o.length||o.length%2)throw Error('cambio');
  for(let i=0;i<o.length;i+=2){const k=o[i],t=o[i+1];if(!Number.isInteger(k)||k<0||typeof t!=='string'||k+t.length>a.length)throw Error('cambio');a=a.slice(0,k)+t+a.slice(k+t.length)}return a}
 if(!o||typeof o!=='object'||!a||typeof a!=='object')throw Error('cambio');
 if(Array.isArray(a)){const r=tiene(o,'n')?a.slice(0,o.n):a.slice();for(const k in o){if(k==='n')continue;const i=+k;if(!Number.isInteger(i)||i<0||i>r.length)throw Error('cambio');r[i]=pon(r[i],o[k])}return r}
 const r={...a};for(const k in o){if(k==='__proto__')throw Error('cambio');if(o[k]===0)delete r[k];else r[k]=pon(r[k],o[k])}return r}
/* --- fin de cambios --- */

/* Enlace con el servidor propio. Imita a la sala de Claude: la presencia se aplica aquí al momento, sale junta (30 veces por segundo como mucho) y se vuelve a entregar entera al reconectar. */
function enlace(dir){let ws=null,yo='',vivo=false,desde=0,oido=0,pide=0,fallos=0,reint=0,envio=0,sig=0,fin=null,abierta,nula;
 const S=new Map(),ahora=()=>performance.now(),err=(code,m)=>Object.assign(new Error(m),{code}),jugando=()=>S.size>1,bytes=v=>new TextEncoder().encode(JSON.stringify(v)).length,
  // la clave no sale de esta pestaña; el servidor saca de ella el nombre público, y así al reconectar sigues siendo el mismo para tu rival
  clave=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''),
  gente=(peer,presence)=>Object.freeze({peer,sameTab:peer===yo,presence:Object.freeze(presence)}),
  manda=m=>{if(vivo)ws.send(JSON.stringify(m))};

 function nueva(n){const s={n,mio:{},env:{},otros:new Map(),oyen:new Set(),foto:null,cola:false,dentro:false,vence:0,fin:null};
  s.toca=()=>{s.foto=null;if(s.cola)return;s.cola=true;queueMicrotask(()=>{s.cola=false;for(const o of[...s.oyen])o.da()})};
  s.ver=()=>{if(s.foto)return s.foto;if(s.yo?.presence!==s.mio||s.yo.peer!==yo)s.yo=gente(yo,s.mio);return s.foto=Object.freeze([s.yo,...s.otros.values()])};
  s.pub={name:n,peers:s.ver,connected:()=>vivo&&s.dentro,
   onPeers(fn,mal){const o={mal,vio:new Map(),da(){if(!s.oyen.has(o))return;const peers=s.ver(),y=new Map(peers.map(p=>[p.peer,p])),v=o.vio;o.vio=y;try{fn({peers,joined:peers.filter(p=>!v.has(p.peer)),updated:peers.filter(p=>v.has(p.peer)&&v.get(p.peer)!==p),left:[...v.values()].filter(p=>!y.has(p.peer))})}catch(e){setTimeout(()=>{throw e})}}};
    if(s.fin){mal&&queueMicrotask(()=>mal({code:s.fin.code,message:s.fin.message}));return()=>{}}s.oyen.add(o);queueMicrotask(o.da);return()=>{s.oyen.delete(o)}},
   async presence(x){if(s.fin)throw s.fin;const m={...s.mio},c=JSON.parse(JSON.stringify(x));for(const k in c)if(c[k]===null)delete m[k];else m[k]=c[k];if(bytes(m)>(n?4096:1024))throw err('invalid_argument','Presencia demasiado grande');s.mio=m;s.toca();vacia()},
   async leave(){if(s.fin)return;if(!n)return acaba(err('invalid_argument','Conexión cerrada'),1);if(s.dentro)vacia(s);S.delete(n);clearTimeout(s.vence);s.fin=err('invalid_argument','Ya has salido de la sala');s.falla?.(s.fin);s.oyen.clear();s.otros.clear();s.toca();if(s.dentro)manda(['s',n])}};
  if(!n)s.pub.join=join;S.set(n,s);return s}

 function join(n){if(fin)return Promise.reject(fin);if(!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n))return Promise.reject(err('invalid_argument','Nombre de sala no válido'));const y=S.get(n);if(y)return y.entra;
  const s=nueva(n);s.entra=new Promise((si,no)=>{const t=setTimeout(()=>mata(s,err('upstream_error','El servidor no contesta')),8000);s.listo=()=>{clearTimeout(t);si(s.pub)};s.falla=e=>{clearTimeout(t);no(e)}});
  if(vivo)entrar(s);else if(reint)conecta();return s.entra}
 const entrar=s=>{s.env=s.mio;s.dentro=true;manda(['e',s.n,s.mio])};
 function mata(s,e,callada){if(s.fin)return;S.delete(s.n);clearTimeout(s.vence);if(s.dentro)manda(['s',s.n]);s.fin=e;s.otros.clear();s.foto=null;s.falla?.(e);const L=[...s.oyen];s.oyen.clear();if(!callada)for(const o of L)o.mal&&queueMicrotask(()=>o.mal({code:e.code,message:e.message}))}
 function acaba(e,callada){fin=e;clearInterval(reloj);clearTimeout(reint);clearTimeout(envio);if(typeof removeEventListener==='function'){removeEventListener('online',ya);document.removeEventListener('visibilitychange',ya)}for(const s of[...S.values()])mata(s,e,callada);vivo=false;const w=ws;ws=null;try{w?.close(1000)}catch{}nula(null)}

 // con la red lenta (bufferedAmount) no se amontonan fotos viejas: se espera y sale solo la última
 function vacia(ya){if(!vivo||!ya&&envio)return;const luego=t=>{envio=setTimeout(()=>{envio=0;vacia()},t)};if(!ya){const t=sig-ahora();if(t>0)return luego(t);if(ws.bufferedAmount>6000)return luego(60)}
  let n=0;for(const s of ya?[ya]:S.values()){if(!s.dentro||s.mio===s.env)continue;const o=dif(s.env,s.mio);s.env=s.mio;if(o){manda(['p',s.n,o]);n++}}sig=ahora()+33*n}

 function conecta(){clearTimeout(reint);reint=0;if(fin||ws)return;let w;try{w=new WebSocket(dir)}catch{return otra()}ws=w;const t=setTimeout(()=>{if(w===ws)cae()},jugando()?4000:9000);
  w.onopen=()=>w.send(JSON.stringify(['h',1,clave]));w.onerror=()=>{};w.onclose=e=>{clearTimeout(t);if(w===ws)cae(e.code)};
  w.onmessage=e=>{if(w!==ws)return;oido=ahora();pide=0;try{const m=JSON.parse(e.data);if(m[0]==='h'){clearTimeout(t);yo=m[1];vivo=true;desde=oido;sig=0;for(const s of S.values())entrar(s)}else recibe(m)}catch{cae()}}}
 function recibe(m){const[q,n,id,v]=m,s=S.get(q==='c'?'':n);if(!s||q==='l')return;
  if(q==='e'){clearTimeout(s.vence);s.vence=0;s.otros=new Map(id.filter(p=>p[0]!==yo).map(p=>[p[0],gente(p[0],p[1])]));s.listo?.();if(!n)abierta(s.pub)}
  else if(q==='n'){s.dentro=false;return mata(s,err(id,'El servidor no deja entrar en la sala'))}
  else if(q==='t')s.otros.set(id,gente(id,v));
  else if(q==='p')s.otros.set(id,gente(id,pon(s.otros.get(id).presence,v)));
  else if(q==='b')s.otros.delete(id);
  else if(q==='c')for(const p of n)if(p[0]!==yo)p[1]?s.otros.set(p[0],gente(p[0],p[1])):s.otros.delete(p[0]);
  s.toca()}
 function cae(c){const w=ws,antes=vivo,t=ahora();ws=null;vivo=false;pide=0;clearTimeout(envio);envio=0;try{w?.close()}catch{}
  if(c===4010)return acaba(err('capability_removed','Hay que actualizar el juego'));
  if(antes){if(t-desde>5000)fallos=0;for(const s of S.values()){s.dentro=false;if(!s.n){s.otros.clear();s.toca()}
   // la partida se da por perdida antes que en el móvil del rival (8 s sin ti, 12 s sin noticias): así no ganáis los dos
   else if(!s.vence)s.vence=setTimeout(()=>mata(s,err('upstream_error','Se ha perdido la conexión')),Math.max(0,Math.min(7500,oido+11000-t)))}}
  otra(c)}
 function otra(c){const e=(jugando()?Math.min(1600,250*2**fallos):Math.min(desde?30000:5000,1000*2**fallos))*(.6+Math.random()*.8);fallos++;reint=setTimeout(conecta,c===4008?e+8000:e)}
 // al volver a la app o recuperar la red: probar ya, sin esperar turno
 const ya=()=>{if(fin||typeof document!=='undefined'&&document.hidden)return;if(vivo){pide=ahora();manda(['l'])}else if(reint){fallos=0;conecta()}};
 const reloj=setInterval(()=>{if(!vivo)return;const t=ahora(),p=jugando();if(pide){if(t-pide>(p?2500:12000))cae()}else if(t-oido>(p?2000:25000)){pide=t;manda(['l'])}},1000);
 if(typeof addEventListener==='function'&&typeof document!=='undefined'){addEventListener('online',ya);document.addEventListener('visibilitychange',ya)}
 nueva('');const p=new Promise(r=>{abierta=nula=r});conecta();return p}

return{tipo:null,dif,pon,_p:null,
 /* Con servidor propio la promesa se cumple al conectar (si está caído, cuando vuelva); mientras, el juego sigue sin red. */
 abrir(){return this._p||(this._p=this._abre().then(r=>{if(!r)this._p=null;return r}))},
 async _abre(){const d=typeof window!=='undefined'&&window.TINTAZO_SERVIDOR;
  // sin cifrar solo en casa: en internet tiene que ser wss://
  if(d){if(!/^(wss:\/\/[^\s/]+|ws:\/\/(localhost|127\.0\.0\.1|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+)(:\d+)?)(\/\S*)?$/.test(d)||typeof WebSocket==='undefined'){console.warn('TINTAZO_SERVIDOR no es una dirección wss:// válida');return null}
   const s=await enlace(d);if(s)this.tipo='servidor';return s}
  try{const r=await window.claude?.use?.('room');if(r)this.tipo='claude';return r||null}catch{return null}}}})();
if(typeof module!=='undefined')module.exports={Conexion};
