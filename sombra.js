/* ================= Duelo contra la sombra =================
   Una sombra son las cartas que alguien jugó en una partida de verdad: cuál, dónde y en qué momento. Viaja entera en el enlace, sin servidor.
   Quien lo abre juega contra ella en el mismo campo, aunque su amigo no esté. La sombra repite sus jugadas; si su sitio ya no es suyo, busca el más cercano.
   P.so = {m: mi última sombra, r: [{c código, v 0 sin jugar 1 ganada 2 perdida, b mejor %}], d día, n premios de hoy} */
const SOT=120,SOMAX=12,SOPR=3,SOMON=60,SONIV=5;
/* orden fijo de cartas y campos: lo nuevo se añade al final para que los enlaces viejos sigan valiendo */
const SOC='brochas canon rociador dragon rodillo bomba muro ballesta peonza laser globo lluvia halcon mina hielo gigante surtidor tesla sierra colmena mortero caracol portal traca arquera maga ola prisma fenix huesos tiburon pulpo gelatina'.split(' ');
const soCar=()=>[...SOC,...KEYS.filter(k=>!SOC.includes(k))],soP=()=>{let s=P.so;if(!s||typeof s!=='object'||Array.isArray(s))s=P.so={};if(!Array.isArray(s.r))s.r=[];if(s.d!==hoyN()){s.d=hoyN();s.n=0}return s};
/* un nombre que pueda ir en un enlace sin romperlo */
const enNom=n=>encodeURIComponent(n).replace(/[.!'()*~_-]/g,z=>'%'+z.charCodeAt(0).toString(16));
/* media casilla de precisión: de sobra para repetir una jugada */
function soCod(s){const K=soCar(),j=s.j.map(([t,k,x,y])=>c2(t*10)+c1(K.indexOf(k))+c1(Math.min(C*2-1,Math.floor(x*2)))+c1(Math.min(R*2-1,Math.floor(y*2)))).join('');
 return['1',s.map,s.a,c2(s.fin*10),c1(K.indexOf(s.av)),s.dk.map(k=>c1(K.indexOf(k))).join(''),c1(K.indexOf(s.est)),s.u||'0',enNom(s.nm),j].join('.')}
/* el código viene de fuera: se comprueba todo, y si algo no cuadra no hay sombra */
function soLee(t){try{const m=/1\.[a-z]+\.\d{1,3}\.[\w-]{2}\.[\w-]\.[\w-]{6}\.[\w-]\.[a-z0-9]{1,16}\.(?:%[0-9a-f]{2}|\w){1,140}\.[\w-]{40,700}/i.exec(String(t).slice(0,4000));if(!m)return null;const[,map,a,fin,av,dk,est,u,nm,j]=m[0].split('.'),K=soCar(),de=c=>K[n1(c,0)],s={map,a:+a,fin:n2(fin,0)/10,av:de(av),dk:[...dk].map(de),est:de(est),u,nm:decodeURIComponent(nm).replace(/\s+/g,' ').trim().slice(0,14),j:[]};
  if(!tiene(MAPS,map)||s.a>100||!s.nm||!tiene(CARDS,s.av)||!s.dk.includes(s.est)||new Set(s.dk).size!==DECK||s.dk.some(k=>!k||!tiene(CARDS,k))||j.length%5)return null;
  let t0=0;for(let i=0;i<j.length;i+=5){const q=n2(j,i)/10,k=de(j[i+2]),x=(n1(j,i+3)+.5)/2,y=(n1(j,i+4)+.5)/2;if(q<t0||q>SOT+EXTRA+1||!s.dk.includes(k)||x>C||y>R)return null;t0=q;s.j.push([q,k,x,y])}
  s.c=m[0];return s}catch{return null}}
/* ---- grabar ---- solo partidas uno contra uno, a dos minutos y con las cartas igualadas */
const soVale=c=>c?.type==='liga'||c?.type==='net'||c?.type==='so';
function soApunta(k,x,y){if(!soVale(ctx)||!G)return;(ctx.jg=ctx.jg||[]).push([+G.ck.toFixed(1),k,x,y])}
function soGuarda(c,a){const s=soP();c.som=null;if(!soVale(c)||!G||(c.jg?.length||0)<8||G.ck<30||!tiene(MAPS,c.map))return;const dk=G.pl[0].mazo||deck();if(dk.length!==DECK||c.jg.some(z=>!dk.includes(z[1])))return;const q=soCod({map:c.map,a,fin:Math.min(G.ck,400),av:P.av,dk,est:dk.includes(G.pl[0].est)?G.pl[0].est:dk[0],u:uidOk(P.uid)?P.uid:'0',nm:sinNom()?'Jugador':P.name,j:c.jg.slice(0,130)});if(soLee(q)){s.m=q;c.som=q}}
/* ---- repetir ---- la sombra va al revés, porque juega desde arriba */
function soMira(k,x,y,q){if(okAt(k,x,y,q))return[x,y];let b=null,d=1e9;for(let j=.5;j<R;j++)for(let i=.5;i<C;i++){const e=(i-x)**2+((j-y)*1.2)**2;if(e<d&&okAt(k,i,j,q)){d=e;b=[i,j]}}return b}
/* los hechizos se corrigen hacia lo que haya cerca: repetirlos a ciegas sería tirarlos */
function soTiro(x,y){let b=[x,y],d=4;for(const e of G.en){const q=Math.hypot(e.x-x,e.y-y);if(!e.o&&!e.dead&&q<d&&!hondo(e)){d=q;b=[e.x,e.y]}}return b}
function soPaso(){const s=G.so,p=G.pl[1];if(!s||G.over!==null||G.pre>0)return;
 while(s.i<s.j.length&&s.j[s.i][0]<=G.ck){const[t,k,x,y]=s.j[s.i],c=CARDS[k];if(G.ck-t>4){s.i++;continue}/* el maná ya lo pagó en su partida: aquí solo se le deja un margen pequeño */
  if(p.m<c.c-1.5)return;let h=p.hand.indexOf(k);if(h<0){const z=p.q.indexOf(k);if(z<0){s.i++;continue}h=0;[p.hand[0],p.q[z]]=[p.q[z],p.hand[0]]}
  const v=c.t==='h'?soTiro(C-x,R-y):soMira(k,C-x,R-y,1);if(!v)return;p.m=Math.max(p.m,c.c);play(1,h,v[0],v[1]);s.i++}
 /* se le acabaron las jugadas porque su partida fue más corta: sigue la máquina */
 if(s.i>=s.j.length&&G.ck>s.fin&&!p.ai)p.ai={...BRAIN(.45),st:{}}}
function soPartida(c){const s=c.s;c.map=s.map;c.name=`La sombra de ${s.nm}`;return{decks:[deck(),s.dk],lv:[{},{all:SONIV}],map:s.map,time:SOT}}
const soMia=s=>s.u!=='0'&&s.u===P.uid;
/* ---- mandar y recibir ---- */
const soWeb=()=>/^https:/.test(location.href)&&/github\.io$/.test(location.hostname)||ENL,soDir=q=>soWeb()?WEB+'#sombra='+q:q;
/* la hoja de compartir del móvil; si no hay, se copia; si tampoco, se enseña el texto en lugar del botón */
async function compart(t,b){snd('ui');try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t);if(b?.isConnected)b.textContent='Copiado. Pégalo en el chat'}catch{if(b?.isConnected){const a=document.createElement('textarea');a.className='rdt';a.readOnly=true;a.rows=3;a.value=t;a.setAttribute('aria-label','Texto para tu amigo');b.replaceWith(a);a.focus();a.select()}}}
async function soManda(q,b,antes=''){const s=soLee(q);if(s)return compart(`${antes||`He grabado mi sombra en Tintazo (${s.a} % del campo).`} ¿Le ganas? ${soDir(q)}`,b)}
/* con el nombre puesto, la sombra lo lleva */
function soMandaMia(b,antes){rvNombre(()=>{const s=soP(),z=soLee(s.m);if(!z)return;if(z.nm!==P.name){z.nm=P.name;z.u=uidDe();s.m=soCod(z);save()}soManda(s.m,b?.isConnected?b:null,antes)},'Así firmará tu sombra.')}
function soMete(q){const s=soP(),z=soLee(q);if(!z)return null;if(!soMia(z)&&!s.r.some(r=>r.c===z.c)){s.r.unshift({c:z.c,v:0,b:0});s.r.length=Math.min(SOMAX,s.r.length);save()}return z}
let soEspera='';function soHash(){try{const m=/^#(?:sombra|cromos)=(.+)$/.exec(location.hash);if(!m)return false;history.replaceState(null,'',location.pathname+location.search);soEspera=m[1];return true}catch{return false}}
soHash();addEventListener('hashchange',()=>{if(soHash()&&mode==='menu'){close();soEntra()}});
function soEntra(){if(!soEspera)return false;const cr=crLee(soEspera);if(cr){soEspera='';crAbre(cr);return true}const z=soMete(soEspera);soEspera='';if(!z){modal('<h2>Enlace incompleto</h2><p>No se puede leer. Pide que te lo manden otra vez, entero.</p><button class="gold go" id="ok">Vale</button>');$('ok').onclick=close;return true}soFicha(z);return true}
/* ---- pantallas ---- */
const soCara=(av,w)=>`<span class="soc">${avc(av,1,'',w||150)}</span>`,soEst=r=>r.v===1?'<i class="mo cl">Ganada</i>':r.v===2?'<i class="mo pe">Pendiente</i>':'<i class="mo">Sin jugar</i>';
function soFicha(z){const r=soP().r.find(q=>q.c===z.c),mia=soMia(z);snd('ui');modal(`<div class="sof">${soCara(z.av,300)}</div><h2>${mia?'Tu propia sombra':`La sombra de ${esc(z.nm)}`}</h2><p>Repite las ${z.j.length} jugadas de su partida, en el mismo sitio y en el mismo momento. Sacó un <b>${z.a} %</b>.</p><div class="grid g3 evg">${z.dk.map(k=>cardH(k,'tabindex="-1" style="pointer-events:none"')).join('')}</div><p class="sod">${MAPS[z.map].n}. 2 minutos${r?.b?`. Tu mejor marca: ${r.b} %`:''}</p><button class="gold go" id="sog">Jugar con mi mazo</button><small class="pw">No juega nadie en directo: como la sombra no reacciona, sus cartas van a nivel ${SONIV} y las tuyas a nivel 1. ${mia?'Para practicar: sin premio.':`Ganarle por primera vez da ${SOMON} monedas, hasta ${SOPR} al día. No da ni quita copas.`}</small>`,{cl:'rdi soi'});
 $('sog').onclick=()=>{if(!deckOk())return;close();empezar({type:'so',s:z})}}
function soSheet(t=''){const s=soP(),m=soLee(s.m);snd('ui');modal(`<h2>Duelo de sombras</h2><p>Juega contra las jugadas de un amigo cuando no está. Él puede jugar contra las tuyas.</p><section class="am"><h3>Tu sombra</h3>${m?`<div class="rvl"><div>${soCara(m.av,90)}<b>Última partida<small>${m.a} % del campo, ${MAPS[m.map].n}</small></b><em></em><button id="som">Probar</button></div></div><button class="gold go" id="soe">Mandar a un amigo</button>`:'<p>Todavía no tienes. Se graba sola al jugar un 1 contra 1.</p>'}</section><section class="am"><h3>Las de tus amigos</h3>${s.r.length?`<div class="rvl">${s.r.map((r,i)=>{const z=soLee(r.c);return z?`<div>${soCara(z.av,90)}<b>${esc(z.nm)}<small>Sacó un ${z.a} %${r.b?`, tú un ${r.b} %`:''}</small>${soEst(r)}</b><em></em><button class="${r.v===1?'':'gold'}" data-so="${i}">${r.v?'Otra vez':'Jugar'}</button></div>`:''}).join('')}</div>`:'<p>Cuando abras el enlace de un amigo, su sombra se guarda aquí.</p>'}<div class="row cod"><input type="text" id="sop" autocomplete="off" spellcheck="false" placeholder="Pega aquí su enlace" aria-label="Enlace de la sombra"><button id="sov">Abrir</button></div><p id="sot" role="status">${t}</p></section>`,{cl:'soi'});
 const Q=$('modal');if($('som'))$('som').onclick=()=>soFicha(m);if($('soe'))$('soe').onclick=()=>soMandaMia($('soe'));Q.querySelectorAll('[data-so]').forEach(b=>b.onclick=()=>soFicha(soLee(s.r[+b.dataset.so].c)));$('sov').onclick=()=>{const z=soMete($('sop').value);if(z)soFicha(z);else{$('sot').textContent='Ese texto no lleva una sombra. Cópialo entero.';snd('no')}};$('sop').onkeydown=e=>{if(e.key==='Enter')$('sov').click()}}
const soBoton=c=>c.som?'<button id="sob" class="sretar">Retar a un amigo con esta partida</button>':'';
function soFin(c,w,a){const s=soP(),z=c.s,r=s.r.find(q=>q.c===z.c),gana=w===0;let mon=0;soGuarda(c,a);if(r){if(gana&&r.v!==1&&s.n<SOPR){mon=SOMON;s.n++}if(gana)r.v=1;else if(r.v!==1)r.v=2;r.b=Math.max(r.b||0,a)}P.coins+=mon;prog('play',1);prog('tiles',G.pl[0].bl);prog('cards',G.pl[0].used);P.tiles+=G.pl[0].bl;maSuma(c,gana);rlFin(c);addXP(gana?30:15);save();snd(gana?'win':'lose');const n=esc(z.nm),mia=soMia(z);
 modal(`<h2 class="${gana?'win':'los'}">${gana?'¡Sombra vencida!':w===2?'Empate':'Gana la sombra'}</h2><div class="sof ${gana?'caida':''}">${soCara(z.av,300)}</div><div id="res" class="num"><span style="color:${COL[0].m}">${a}%</span><span style="color:${COL[1].m}">${100-a}%</span></div><p>${gana?a>z.a?`En su partida sacó un ${z.a} %. Tú, un ${a} %.`:`Le has ganado. En su partida sacó un ${z.a} %: aún puedes superarlo.`:mia?'Hoy tu yo de antes ha podido más.':`${n} te ha ganado sin estar.`}</p>${mon?`<div class="prize">${coin}+${mon}</div>`:gana&&r&&s.n>=SOPR?'<p>Ya has cobrado las sombras de hoy.</p>':''}${mejorCarta()}${c.som&&!mia?`<button class="gold go" id="sob">Devolver el reto<small>Le mandas tu sombra de esta partida</small></button>`:''}<div class="row"><button id="ok" class="${c.som&&!mia?'':'gold'}">Otra vez</button><button id="qt">Inicio</button></div>`,{fix:1,cl:'rdi soi'});
 countUp(a);if(gana)confeti(60);if($('sob'))$('sob').onclick=()=>soMandaMia($('sob'),gana?`He ganado a tu sombra en Tintazo, ${a} a ${100-a}. Ahora te toca con la mía.`:`Tu sombra me ha ganado en Tintazo, ${100-a} a ${a}. A ver si puedes con la mía.`);$('ok').onclick=()=>{close();empezar({type:'so',s:z})};$('qt').onclick=()=>{close();menu('inicio')}}
