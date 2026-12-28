/* ================= Rivales =================
   Nombre antes de jugar en línea, marcador con cada amigo, serie a tres victorias y reto directo a quien tenga el juego abierto.
   P.uid = clave al azar de este aparato (no dice quién eres) · P.rv = [{u clave, n nombre, av cara, v ganadas, d perdidas, e empates, s series, t última vez}]
   Todo se queda en cada móvil: el servidor solo lo pasa de uno a otro mientras juegan. */
const RVM=30,SER=3,uidOk=u=>typeof u==='string'&&/^[a-z0-9]{8,16}$/.test(u);
function uidDe(){if(!uidOk(P.uid)){P.uid=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>(x%36).toString(36)).join('');save()}return P.uid}
const rvL=()=>Array.isArray(P.rv)?P.rv:(P.rv=[]),sinNom=()=>!P.name||P.name==='Jugador';
/* pide el nombre una sola vez y sigue */
function rvNombre(seguir,t='Así te verá tu rival.'){if(!sinNom())return seguir();modal(`<h2>¿Cómo te llamas?</h2><p>${t}</p><input type="text" id="rvn" maxlength="14" autocomplete="nickname" placeholder="Tu nombre" aria-label="Tu nombre"><button class="gold go" id="ok" disabled>Seguir</button>`);const i=$('rvn'),v=()=>i.value.replace(/\s+/g,' ').trim().slice(0,14),ya=()=>{if(!v())return;P.name=v();save();uidDe();rvPresenta();head();snd('ui');close();seguir()};i.oninput=()=>$('ok').disabled=!v();i.onkeydown=e=>{if(e.key==='Enter')ya()};$('ok').onclick=ya;setTimeout(()=>i.isConnected&&i.focus(),80)}
/* serie de esta sesión con la misma persona */
let serie=null;
function rvSuma(f,w){if(!uidOk(f?.u)||f.u===P.uid)return'';const L=rvL();let z=L.find(q=>q.u===f.u);if(!z){z={u:f.u,v:0,d:0,e:0,s:0};L.push(z)}z.n=f.nm;z.av=f.av;z.t=Date.now();if(w===0)z.v++;else if(w===1)z.d++;else z.e++;
 L.sort((a,b)=>b.t-a.t);L.length=Math.min(RVM,L.length);if(!serie||serie.u!==f.u||serie.fin)serie={u:f.u,a:0,b:0,fin:0};if(w===0)serie.a++;else if(w===1)serie.b++;if(serie.a>=SER||serie.b>=SER){serie.fin=serie.a>=SER?1:2;if(serie.fin===1)z.s=(z.s||0)+1}
 const bol=(n,c)=>`<i class="sbo" aria-hidden="true">${Array.from({length:SER},(_,i)=>`<u class="${i<n?c:''}"></u>`).join('')}</i>`,t=serie.fin?serie.fin===1?'¡Serie para ti!':`Serie para ${esc(z.n)}`:'Serie a 3 victorias';
 return`<div class="ser ${serie.fin?serie.fin===1?'mia':'suya':''}" role="group" aria-label="${t}. Tú ${serie.a}, ${esc(z.n)} ${serie.b}"><b>${t}</b><div><span>${avc(P.av,0,'',90)}${bol(serie.a,'a')}</span><em class="num">${serie.a} - ${serie.b}</em><span>${bol(serie.b,'b')}${avc(f.av,1,'',90)}</span></div><small>En total: ${z.v} ${z.v===1?'ganada':'ganadas'}, ${z.d} ${z.d===1?'perdida':'perdidas'}${z.s?`, ${z.s} ${z.s===1?'serie':'series'}`:''}</small></div>`}
/* ---- quién está ahora ---- */
function rvPresenta(){if(!sinNom())net.central({yo:{u:uidDe(),n:P.name}})}
const rvCon=()=>{const S=new Map();try{for(const p of net.room?.peers()||[]){const y=p.presence?.yo;if(!p.sameTab&&y&&uidOk(y.u)&&y.u!==P.uid)S.set(y.u,p)}}catch{}return S};
function rvLista(){const L=rvL();if(!L.length)return'';const S=rvCon();return`<section class="am"><h3>Tus rivales</h3><div class="rvl">${L.slice(0,8).map(z=>{const o=S.has(z.u);return`<div><span class="${o?'on':''}">${avc(z.av,1,'',90)}</span><b>${esc(String(z.n))}<small>${o?'Conectado':rvHace(z.t)}</small>${rvMote(z)}</b><em class="num" aria-label="${z.v} ganadas, ${z.d} perdidas">${z.v}-${z.d}</em><button class="${o?'gold':''}" data-rv="${z.u}">${o?'Retar':'Invitar'}</button></div>`}).join('')}</div></section>`}
/* con cinco duelos o más: quién manda en ese duelo */
const rvMote=z=>{const n=z.v+z.d;return n<5?'':z.v/n>=.7?'<i class="mo cl">Tu cliente</i>':z.v/n<=.3?'<i class="mo pe">Tu pesadilla</i>':'<i class="mo">Igualados</i>'};
const rvHace=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<1?'Jugasteis hoy':d===1?'Jugasteis ayer':`Hace ${d} días`};
function rvPon(){$('modal').querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>rvReta(b.dataset.rv))}
/* reto: se crea la partida y el aviso va por la sala central, solo lo atiende su destinatario */
function rvReta(u){const z=rvL().find(q=>q.u===u),o=rvCon().has(u);if(!z)return;snd('ui');rvNombre(async()=>{await net.create('duelo');if(!net.cod||net.role!=='h')return;if(o){net.central({reta:{u,n:P.name,a:P.av,c:net.cod,k:Date.now()%1e6}});const p=$('modal').querySelector('p');if(p)p.textContent=`Avisando a ${z.n}. Si no lo ve, mándale el enlace.`}})}
let rvVisto='';
function rvOye(){const q=$('reto');let hay=null;if(mode==='menu'&&!ctx&&!net.r&&!(typeof duos!=='undefined'&&duos.r))try{for(const p of net.room?.peers()||[]){const r=p.presence?.reta;if(!p.sameTab&&r&&r.u===P.uid&&typeof r.c==='string'&&/^[A-Z]{4}$/.test(r.c)&&rvVisto!==r.c)hay=r}}catch{}
 if(!hay){q?.remove();return}if(q?.dataset.c===hay.c)return;q?.remove();const d=document.createElement('div');d.id='reto';d.dataset.c=hay.c;d.setAttribute('role','alertdialog');d.setAttribute('aria-label','Reto');const n=String(hay.n||'Alguien').slice(0,14);
 d.innerHTML=`${avc(tiene(CARDS,hay.a)?hay.a:'canon',1,'',110)}<span><b>${esc(n)} te reta</b><small>1 contra 1, ahora</small></span><button class="gold" id="rtsi">Jugar</button><button id="rtno">Ahora no</button>`;document.body.append(d);paint(d);snd('go');if(P.set.vib)try{navigator.vibrate?.([60,60,60])}catch{}
 $('rtsi').onclick=()=>{audio();rvVisto=hay.c;d.remove();net.modo='duelo';net.enter(hay.c)};$('rtno').onclick=()=>{rvVisto=hay.c;snd('ui');d.remove()}}
