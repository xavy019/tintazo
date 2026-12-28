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
 if(c.type==='liga'&&jugadas()<10){const j=jugadas();o.ai[1]={...BRAIN(Math.min(c.d,.02+j*.022)),st:o.ai[1].st};o.mr=[1.1,Math.min(1,.55+j*.05)]}}
let coN=0;
function priGuia(){if(ctx?.type!=='lv'||ctx.l!==1||ctx.ini||!P.first||!P.pa||G.pre>0)return;const u=G.pl[0].used,n=u===0?0:u===1?1:u===2?2:G.left<16?4:3;if(n===coN&&n!==0)return;if(n!==coN){coN=n;const t=['','¡Eso es! Lo que pintas es tuyo','Pon otra en cuanto te llegue el maná','Más de la mitad del campo y ganas','¡Aguanta, ya casi está!'][n];if(t)say(t,3)}}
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
