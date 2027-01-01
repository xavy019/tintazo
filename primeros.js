/* ================= Los tres primeros minutos =================
   Quien entra por primera vez empieza jugando, sin pasar por el menú, contra un rival torpe y en 50 segundos. Al ganar, cofre con carta nueva.
   Después, cinco primeros pasos con premio. P.pa = {d día en que empezó, c pasos cobrados}. A quien ya jugaba no le sale nada de esto. */
const PRI=[{t:'Gana tu primera batalla',ok:()=>P.wins>0,pr:'Cofre y carta nueva'},{t:'Mejora una carta al nivel 2',ok:()=>Object.values(P.lv).some(l=>l>1),mon:100,com:1},{t:'Juega dos batallas de 1 contra 1',ok:()=>(P.du1||0)>1,gem:20,v:()=>Math.min(2,P.du1||0),n:2},{t:'Evoluciona una carta',ok:()=>(P.ev||[]).length>0,cofre:1},{t:'Vuelve otro día',ok:()=>P.pa&&day()>P.pa.d,pr:'Maga, legendaria',av:'maga'}];
const priV=()=>P.pa&&P.pa.c.length<PRI.length,priOk=i=>!P.pa.c.includes(i)&&PRI[i].ok(),priN=()=>priV()?PRI.filter((_,i)=>priOk(i)).length:0;
const nuevoJ=()=>P.first&&!P.pa&&!P.wins&&!P.loss&&!TODO;
function priEmpieza(){if(!nuevoJ())return false;P.pa={d:day(),c:[]};save();begin({type:'lv',l:1,ini:1});return true}
/* reparto propio de la primera partida: corta y con un rival que se despista */
function priAjusta(c,o){Guia.ajusta(c,o);
 /* las primeras partidas contra la máquina son de rodaje: el rival piensa poco y va corto de maná, y cada una aprieta un poco más */
 if(c.type==='liga'&&jugadas()<10){const j=jugadas();o.ai[1]={...BRAIN(Math.min(c.d,.02+j*.022)),st:o.ai[1].st};o.mr=[1.1,Math.min(1,.55+j*.05)]}
 /* con racha, la máquina piensa mejor: desde la segunda victoria seguida, un poco más cada vez y con tope. Al perder, la racha vuelve a 0 y ella a lo normal */
 if(c.type==='liga'){const s=Math.min(6,Math.max(0,P.streak-1));if(s){const b=jugadas()<10?Math.min(c.d,.02+jugadas()*.022):c.d;o.ai[1]={...BRAIN(Math.max(b,Math.min(.92,b+s*.055))),st:o.ai[1].st}}}}
let coN=0;
/* en las tres primeras partidas de 1 contra 1, un consejo corto cuando viene a cuento; cada uno sale una vez y sin pisarse */
const CONS=[['color',()=>true,'Las tropas se sueltan sobre tu color'],
 ['lleno',()=>G.pl[0].m>=9.8,'Maná lleno: ¡suelta una carta!'],
 ['ataca',()=>G.en.some(e=>e.o===1&&!e.b)&&G.pl[0].hand.some(k=>k==='canon'||k==='ballesta'||k==='muro'),'Te atacan: pon una defensa delante'],
 ['torre',()=>G.en.some(e=>e.o===1&&e.b&&e.k!=='mina')&&G.pl[0].hand.includes('bomba'),'Tiene una defensa: tírale la Bomba'],
 ['doble',()=>G.left<=30,'¡Maná doble! Saca todo lo que puedas'],
 ['detras',()=>G.left<=18&&pct()[0]<48,'Vas por detrás: ataca por los lados']];
function consejos(){if(ctx?.type!=='liga'||ctx.role||jugadas()>=3||G.pre>0||G.over!==null||Guia.activa())return;const c=G.cj||(G.cj={v:{},t:1e9});if(c.t-G.left<7)return;const z=CONS.find(([k,si])=>!c.v[k]&&si());if(!z)return;c.v[z[0]]=1;c.t=G.left;say(z[2],3.2)}
function priGuia(){consejos();if(ctx?.type!=='lv'||ctx.l!==1||ctx.ini||!P.first||!P.pa||G.pre>0)return;const u=G.pl[0].used,n=u===0?0:u===1?1:u===2?2:G.left<16?4:3;if(n===coN&&n!==0)return;if(n!==coN){coN=n;const t=['','¡Eso es! Lo que pintas es tuyo','Pon otra en cuanto te llegue el maná','Más de la mitad del campo y ganas','¡Aguanta, ya casi está!'][n];if(t)say(t,3)}}
/* carta nueva del primer cofre: una que aún no tenga */
const priCofre=()=>{const k=['dragon','peonza','huesos','mina','globo'].find(z=>!P.own.includes(z)),o={mon:80,gem:5,cartas:[...(k?[{k,n:1}]:[]),{k:'canon',n:5},{k:'brochas',n:3}],nueva:k||null};return o};
function priCobra(i,luego){if(!priV()||!priOk(i))return;P.pa.c.push(i);const z=PRI[i];if(i===0){const o=priCofre();recibe(o);mostrar(o,2,luego)}
 else if(z.av){const ya=P.own.includes('maga'),o={mon:150,gem:10,cartas:[{k:'maga',n:ya?3:1}],nueva:ya?null:'maga'};recibe(o);mostrar(o,2,luego)}
 else{P.coins+=z.mon||0;P.com+=z.com||0;P.gem+=z.gem||0;save();snd('buy');if(z.cofre!=null)abrir(z.cofre,arenaDe(P.tro),luego);else luego()}}
function priSheet(){if(!priV())return;const L=PRI.map((z,i)=>{const h=P.pa.c.includes(i),ok=priOk(i),pr=z.pr||[z.mon&&coin+z.mon,z.gem&&gem+z.gem,z.com&&comodin+z.com,z.cofre!=null&&COFRES[z.cofre].n].filter(Boolean).join(' ');return`<div class="clf ${h?'':ok?'yo':''}"><em>${i+1}</em>${z.av?avc(z.av,0,'',110):i===0?avc('cofre2',0,'',110,88):''}<span><b>${z.t}</b><small>${pr}${z.n&&!h?` · ${z.v()}/${z.n}`:''}</small></span>${h?'<span class="tag p">Hecho</span>':`<button data-pp="${i}" class="${ok?'gold':''}" ${ok?'':'disabled'}>${ok?'Cobrar':z.av?'Mañana':'Falta'}</button>`}</div>`}).join('');
 modal(`<h2>Primeros pasos</h2><div class="clb pri"><i style="width:${P.pa.c.length*20}%"></i></div><div class="rkl">${L}</div>`);$('modal').querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>priCobra(+b.dataset.pp,()=>{tab('inicio');if(priV())priSheet()}))}
const priBoton=()=>priV()?`<button class="fl prb" id="prb">${avc('estrella',0,'ii')}<span>${P.pa.c.length} de ${PRI.length}</span>${priN()?`<b class="dot">${priN()}</b>`:''}</button>`:'';
/* al volver a la portada tras ganar la primera, el cofre se abre solo */
function priAsoma(){if(Guia.estado().b===1&&(!P.pa||P.pa.c.includes(0))){setTimeout(()=>{if(mode==='menu'&&$('modal').hidden&&!$('abre')&&!Guia.activa())Guia.paseo()},400);return true}
 if(!priV())return false;if(!P.pa.c.includes(0)&&PRI[0].ok()){setTimeout(()=>{if(mode==='menu'&&cur==='inicio'&&$('modal').hidden&&!$('abre'))priCobra(0,()=>{tab('inicio');Guia.paseo()||priSheet()})},500);return true}
 if(Guia.estado().b===3){P.tu.b=4;save();setTimeout(()=>{if(mode==='menu'&&cur==='inicio'&&$('modal').hidden&&!$('abre'))priSheet()},500);return true}return false}

/* Novedades: una hoja que sale una sola vez a quien ya había jugado, al volver después de una versión con cosas que se notan. P.nov = última que ha visto.
   A quien empieza se le da por vista. También está en Ajustes */
const NOVN=125,nvS=d=>`<svg viewBox="0 0 96 76" aria-hidden="true"><rect x="2" y="2" width="92" height="72" rx="13" fill="#2f7fe8" stroke="#1c2036" stroke-width="4"/>${d}</svg>`,
 NOVD=[[()=>nvS('<path d="M4 15A11 11 0 0 1 15 4H81A11 11 0 0 1 92 15V34C82 29 77 42 66 37C55 31 50 45 38 40C27 35 18 46 4 38Z" fill="#ff4a4a"/><path d="M4 38C18 46 27 35 38 40C50 45 55 31 66 37C77 42 82 29 92 34" fill="none" stroke="#fff" stroke-width="4"/>'),'Pintura líquida','Adiós a la cuadrícula: ahora el campo son manchas de verdad.'],
 [()=>nvS('<clipPath id="nvc"><path d="M26 26C36 12 62 14 70 28C78 44 64 60 46 60C28 60 17 42 26 26Z"/></clipPath><g clip-path="url(#nvc)"><rect width="96" height="76" fill="#ff4a4a"/><path d="M10 60L50 10M26 70L66 20M44 74L84 24" stroke="#fff" stroke-width="7" opacity=".85"/></g><path d="M26 26C36 12 62 14 70 28C78 44 64 60 46 60C28 60 17 42 26 26Z" fill="none" stroke="#fff" stroke-width="4"/>'),'Cercar','Rodea una mancha rival sin dejarle salida y se vuelve tuya.'],
 [()=>nvS('<path d="M30 18H66C74 30 74 48 66 60H30C22 48 22 30 30 18Z" fill="#dfe5f7" stroke="#1c2036" stroke-width="4"/><path d="M26 28H70M26 50H70" stroke="#ffb92e" stroke-width="7"/><circle cx="48" cy="39" r="6" fill="#ff4a4a" stroke="#1c2036" stroke-width="3"/>'),'Barril final','A falta de 30 segundos cae uno en el centro. Rodéalo tú.'],
 [()=>avc('dragon',0,'',190,150),'Cartas que cambian al subir','De taller, cobre, oro y maestro: cada nivel se nota.'],
 [()=>suIns(3,70),'El último en pie','Elige ayudante y gana insignias cada mes.']];
function novedades(){modal(`<h2>Novedades</h2><div class="novl">${NOVD.map(([d,t,x],i)=>`<div style="--i:${i}">${d()}<span><b>${t}</b><small>${x}</small></span></div>`).join('')}</div><button class="gold go" id="ok">¡A probarlo!</button>`);$('ok').onclick=()=>{snd('ui');close()}}
function novAsoma(){if((P.nov|0)>=NOVN)return false;const ve=!P.first&&jugadas()>2;P.nov=NOVN;save();if(!ve)return false;setTimeout(()=>{if(mode==='menu'&&cur==='inicio'&&$('modal').hidden&&!$('abre')&&!Guia.activa())novedades()},700);return true}
