/* ================= Ofertas, pase de temporada y vídeos con premio =================
   Reglas de la casa: las cuentas atrás son de verdad (lo que se acaba, se acaba), se ve todo lo que trae antes de pagar,
   y nada de lo que se vende cuenta en liga ni en línea: ahí las cartas de los dos van igualadas. */
const HORAO=36e5,BVH=72;
/* da: lo que entrega. Se entrega entero y al momento, con daLote() */
const LOTES=[
 {id:'pack_bienvenida',num:1.99,n:'Pack de bienvenida',da:{asp:'ballesta_neon',gem:300,com:5,cofre:2}},
 {id:'pack_arena',num:4.99,n:'Pack de arena nueva',da:{gem:700,com:10,cofre:3}},
 {id:'pase_temporada',num:5.99,n:'Pase de temporada',da:{pase:1}}];
for(const l of LOTES){l.eur=euros(l.num);l.mon='EUR';l.t='l'}
const loteDe=id=>LOTES.find(l=>l.id===id);
function daLote(l){const d=l.da;P.gem+=d.gem||0;P.com+=d.com||0;if(d.asp&&!P.asp.includes(d.asp)){P.asp.push(d.asp);const a=aspDe(d.asp);P.asu[a.k]=a.id}if(d.pase){temporada();P.te.pa=1}
 if(l.id==='pack_bienvenida')P.bv={...(P.bv||{t:Date.now()}),ya:1};if(l.id==='pack_arena'&&P.oa)P.oa.ya=1;save()}
/* precio de lo mismo por separado, al cambio de las gemas del paquete pequeño */
const sueltoDe=d=>{const g=(d.gem||0)+(d.cofre!=null?COFRES[d.cofre].precio:0),p=PACKS[0];return Math.round(g/p.g*p.num*100)/100};
const premioL=d=>`<div class="bot">${d.asp?`<div class="bt gr2"><canvas width="240" height="200" data-sk="${d.asp}"></canvas><b>${aspDe(d.asp).n}</b></div>`:''}${d.gem?`<div class="bt">${avc(gemK(d.gem),0,'',230,190)}<b>${fmt(d.gem)}</b></div>`:''}${d.cofre!=null?`<div class="bt">${avc('cofre'+d.cofre,0,'',170,140)}<b>${COFRES[d.cofre].n}</b></div>`:''}${d.com?`<div class="bt"><span class="cmd gr"></span><b>×${d.com}</b></div>`:''}</div>`;
/* ---- cuándo salen ---- El de bienvenida, tras la tercera victoria y durante 72 horas. El de arena, al llegar a una nueva, 48 horas */
function ofertaV(){if(Pagos.sinEuros)return null;const h=Date.now();
 if(!P.bv&&P.wins>=5){P.bv={t:h,ya:0,v:0};save()}
 if(P.bv&&!P.bv.ya&&h-P.bv.t<BVH*HORAO)return{l:loteDe('pack_bienvenida'),r:P.bv,f:P.bv.t+BVH*HORAO,ti:'Solo una vez por jugador'};
 const a=arenaDe(P.top);if(!P.oa)P.oa={a,t:0,ya:1,v:1};if(a>P.oa.a){P.oa={a,t:h,ya:0,v:0};save()}
 if(!P.oa.ya&&h-P.oa.t<48*HORAO)return{l:loteDe('pack_arena'),r:P.oa,f:P.oa.t+48*HORAO,ti:`Has llegado a ${ARENAS[a].n}`};return null}
const ofBoton=()=>{const o=jugadas()>=6?ofertaV():null;return o?`<button class="fl ofb" id="ofb">${avc('regalo',1,'ii')}<span>Oferta</span><b class="dot nuv">${Math.max(1,Math.ceil((o.f-Date.now())/HORAO))} h</b></button>`:''};
const ofBanner=()=>{const o=ofertaV();return o?`<button class="banner ofbn" id="ofbn"><canvas width="240" height="200" ${o.l.da.asp?`data-sk="${o.l.da.asp}"`:'data-k="cofre3" data-o="0"'} class="bn"></canvas><span><b>${o.l.n}</b><small>${o.ti}. Quedan ${Math.max(1,Math.ceil((o.f-Date.now())/HORAO))} horas</small></span><em>${o.l.eur}</em></button>`:''};
function ofertaSheet(){const o=ofertaV();if(!o)return;const l=o.l,s=sueltoDe(l.da);o.r.v=1;save();snd('ui');
 modal(`<h2>${l.n}</h2><p class="don">${o.ti}</p>${premioL(l.da)}<div class="ofp">${s>l.num?`<s>${euros(s)}</s>`:''}<b class="num">${l.eur}</b></div><button class="gold go" id="ocp">Lo quiero</button><small class="pw">Quedan ${dur(o.f-Date.now())}. ${s>l.num?'El precio tachado es lo que cuestan solo las gemas y el cofre comprados sueltos. ':''}${Pagos.prueba?'Versión de prueba: no se cobra nada.':''}</small>`,{cl:'aspm ofm'});pintaAsp($('modal'));
 $('ocp').onclick=()=>compraLote(l)}
async function compraLote(l,luego){if(!await Pagos.comprar(l.id,()=>compraPrueba(l)))return;daLote(l);snd('level');marcoPon();V.aspectos(misAsp());const c=l.da.cofre,y=()=>{tab(cur);luego?.()};
 modal(`<h2>¡Todo tuyo!</h2>${l.da.pase?'<p>El camino dorado ya está abierto. Puedes cobrar también los pasos que ya tenías.</p>':premioL(l.da)}<button class="gold go" id="ok">${c!=null?'Abrir el cofre':'¡Bien!'}</button>`,{fix:1});pintaAsp($('modal'));$('ok').onclick=()=>{close();if(c!=null)abrir(c,arenaDe(P.tro),y);else y()}}
/* se enseña sola una vez; después queda el botón */
/* nunca al abrir el juego: solo al volver a la portada después de ganar */
let ofGana=false;
function ofertaAsoma(){const g=ofGana;ofGana=false;const o=g&&jugadas()>=6?ofertaV():null;if(o&&!o.r.v&&!evoG())setTimeout(()=>{if(mode==='menu'&&cur==='inicio'&&$('modal').hidden&&!$('abre'))ofertaSheet()},900)}

/* ---- Pase de temporada: un segundo premio en cada paso. Todo es para presumir o para ir más rápido, nada pega más fuerte ---- */
const TP=Array.from({length:TEN},(_,i)=>{const n=i+1;return n===1?{asp:'gigante_aurora'}:n===30?{asp:'dragon_aurora'}:n===15?{asp:'marco_aurora'}:n%10===0?{cofre:3}:n%5===0?{cofre:2}:n%3===0?{com:2}:n%2===0?{gem:25}:{mon:200+n*15}});
const REPE_PA=150;             // gemas si ya tenías ese aspecto de otra temporada
const tpN=()=>{if(!P.te.pa)return 0;let c=0;for(let i=0;i<tePaso();i++)if(!(P.te.cp||[]).includes(i))c++;return c};
function daTP(z){if(z.asp){if(P.asp.includes(z.asp))P.gem+=REPE_PA;else{P.asp.push(z.asp);const a=aspDe(z.asp);if(a.t==='m')P.asu[a.k]=a.id;else P.mar=a.id}}else daP(z)}
const tpIc=z=>z.asp?`${aspDe(z.asp).t==='c'?'<span class="cmd gr mar"></span>':`<canvas width="170" height="140" data-sk="${z.asp}"></canvas>`}<b>${aspDe(z.asp).n}</b>`:teIc(z);

/* ---- Vídeos con premio: siempre voluntarios, cada uno con su tope al día ---- */
const VID={cofre:3,temp:3,mision:2,vida:1,esc:2,cara:1,prueba:2,racha:1,carr:1};
const vidN=k=>{if(P.vi?.d!==day())P.vi={d:day()};return VID[k]-(P.vi[k]||0)},vidOk=k=>adOk()&&vidN(k)>0;
async function vidPide(k){if(!vidOk(k)||!await verAnuncio(k))return false;P.vi[k]=(P.vi[k]||0)+1;save();return true}
async function vidCofre(){const h=P.cof.indexOf(null);if(h<0||!await vidPide('cofre'))return;P.cof[h]={t:vidN('cofre')?0:1,a:arenaDe(P.tro),s:1};snd('put');save();tab('inicio')}
/* cofres por ganar en liga: se abren al momento, sin esperas; a partir del octavo del día dan monedas */
const COFD=8;const cofHoy=()=>{if(P.cd?.d!==day())P.cd={d:day(),n:0};return P.cd.n};
