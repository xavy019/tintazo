/* ================= Torneo de tres vidas =================
   Una entrada gratis al día. Cada victoria sube la dificultad y mejora el premio; a la tercera derrota, o a la séptima victoria, se cobra.
   Las cartas de los dos van al mismo nivel: aquí no cuenta lo que tengas mejorado. */
const TOPE_TO=7,NIV_TO=4,PREM_TO=[{mon:40},{mon:80},{mon:140},{mon:60,cofre:1},{mon:150,cofre:1},{mon:100,cofre:2},{mon:250,cofre:2,gem:10},{mon:400,cofre:3,gem:20}],
 DUR_TO=[.03,.12,.24,.36,.5,.68,.88],CAM_TO=['patio','geiseres','cruce','fabrica','polvorin','torbellino','muralla'];
function toP(){if(!P.to||typeof P.to!=='object'||P.to.d!==day()&&(P.to.cob||!P.to.v&&P.to.vi===3&&!P.to.pl))P.to={d:day(),vi:3,v:0,fin:0,cob:0,pl:0};return P.to}
/* quien cierra a media partida pierde esa vida */
function toPend(){const t=toP();if(t.pl&&!(ctx?.type==='to'&&mode==='play')){t.pl=0;toRes(1);save()}return t}
function toRes(w){const t=toP();t.pl=0;if(w===0)t.v++;else if(w===1)t.vi--;if(t.v>=TOPE_TO||t.vi<=0)t.fin=1;return t}
const toHay=()=>{const t=toP();return!t.fin||!t.cob};
const premTo=p=>`${coin}${p.mon}${p.gem?` ${gem}${p.gem}`:''}${p.cofre!=null?`<span class="pcf">${avc('cofre'+p.cofre,0,'',110,88)}${COFRES[p.cofre].n}</span>`:''}`;
const vidas=n=>`<div class="vds" role="img" aria-label="${n} ${n===1?'vida':'vidas'}">${[0,1,2].map(i=>`<i class="${i<n?'':'no'}"></i>`).join('')}</div>`;
function torneo(){const t=toPend(),f=t.fin,rk=RK[(t.d+t.v)%RK.length],r=RV[rk];
 modal(`<h2>Tres vidas</h2><p class="don">${f?t.v>=TOPE_TO?'¡Siete de siete! No ha podido contigo nadie.':`Se acabó: ${t.v} ${t.v===1?'victoria':'victorias'}.`:'Gana todo lo que puedas antes de perder tres veces.'}</p>${vidas(t.vi)}
 <div class="esca">${PREM_TO.map((p,i)=>i?`<span class="${i<=t.v?'ok':i===t.v+1&&!f?'sig':''}">${p.cofre!=null?avc('cofre'+p.cofre,0,'',110,88):coin}<b>${i}</b></span>`:'').join('')}</div>
 <div class="prm"><small>${f?'Tu premio':'Llevas ganado'}</small>${premTo(PREM_TO[t.v])}</div>
 ${f?t.cob?'<p>Mañana tienes otra entrada gratis.</p>':`<button class="gold go" id="tco">Cobrar</button>${t.vi<=0&&!t.ex&&vidOk('vida')?`<button class="vd" id="tvi">${avc('video',0,'',110)}Una vida más con un anuncio</button>`:''}`:`<div class="riv uno"><span>${avc(caR(Object.keys(RV).find(k=>RV[k]===r)),1,'',220,190)}<b>${r.n}</b></span></div><p class="difl">Rival ${t.v+1} de ${TOPE_TO} · Máquina ${meter(DUR_TO[t.v]*.75)}</p><button class="gold go" id="tju">¡A pintar!</button><small class="pw">Los dos jugáis con las cartas al nivel ${NIV_TO}. Si sales a media partida, pierdes una vida.</small>`}`);
 if($('tju'))$('tju').onclick=()=>{if(deckOk())begin({type:'to',rv:rk})};
 if($('tvi'))$('tvi').onclick=async()=>{const q=toP();if(q.ex||!await vidPide('vida'))return;q.ex=1;q.vi=1;q.fin=0;save();torneo()};
 if($('tco'))$('tco').onclick=()=>{const q=toP();if(q.cob||!q.fin)return;q.cob=1;const p=PREM_TO[q.v];P.coins+=p.mon;P.gem+=p.gem||0;save();snd('buy');if(p.cofre!=null)abrir(p.cofre,arenaDe(P.tro),()=>{tab(cur);torneo()});else{tab(cur);torneo()}}}
/* ================= La portada se abre poco a poco =================
   Quien empieza ve solo lo que le hace falta. A quien ya jugaba no se le esconde nada. */
/* La portada y los modos se abren poco a poco: al principio solo Jugar, cartas y cofre. El número son partidas jugadas */
const ABRE={reg:1,mis:3,ami:3,mod:4,lig:5,cao:4,coo:5,dia:5,evt:6,duo:7,tor:8,ult:9,car:10},ABN={mis:'Misiones',evt:'Eventos',dia:'Reto del día',tor:'La torre',cao:'Caos',coo:'Cooperativo',duo:'2 contra 2',ult:'El último en pie',car:'Carrera relámpago'},DEMODO=[['m4','cao'],['m10','cao'],['m11','cao'],['m2','coo'],['m9','dia'],['m5','evt'],['m3','duo'],['m6','tor'],['m8','ult'],['m7','car']],jugadas=()=>P.wins+P.loss,abierto=k=>!!window.TINTAZO_TODO||jugadas()>=ABRE[k];
const nuevo=k=>abierto(k)&&jugadas()<ABRE[k]+3&&!(P.vis||[]).includes(k);
const visto=k=>{P.vis=P.vis||[];if(!P.vis.includes(k)){P.vis.push(k);save()}};
