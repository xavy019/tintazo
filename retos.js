/* ================= Motivos para volver ================= */
/* Maestrías por carta, comodines, cartas de prueba, racha de días, camino de temporada, talentos y mazos de rivales.
   Todo se gana jugando: nada de esto se vende. Los talentos y los niveles solo cuentan contra la máquina. */
const hoyN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);

/* ---- Comodines: copias de la carta que tú elijas. Una prismática pide tres ---- */
const COMV={c:[1,10],r:[1,4],e:[1,2],l:[1,1],p:[3,1]},comodin='<span class="cmd" role="img" aria-label="comodines"></span>';
function usaCom(k){const[c,n]=COMV[CARDS[k].z];if(P.com<c||lvOf(k)>=MAXL||!P.own.includes(k))return false;P.com-=c;P.cp[k]=(P.cp[k]||0)+n;snd('put');save();return true}

/* ---- Cartas de prueba: tres por semana, las mismas para todos. Se pueden llevar aunque no sean tuyas ---- */
let prC=null;
function prueba(){const w=week();if(prC?.w===w)return prC.l;let s=w%2147483647;const r=()=>(s=(s*16807+11)%2147483647)/2147483647;r();r();const L=[],de=z=>KEYS.filter(k=>z.includes(CARDS[k].z)&&!L.includes(k)&&!START.includes(k));for(const z of['p','l','lr']){const o=de(z);L.push(o[r()*o.length|0])}prC={w,l:L};return L}
const NPR=6,tengo=k=>P.own.includes(k)||prueba().includes(k),soloPrueba=k=>!P.own.includes(k)&&prueba().includes(k);
/* niveles con los que juegas contra la máquina: las de prueba van al 6 como poco */
const misNiv=()=>{const n={...P.lv};for(const k of prueba())n[k]=Math.max(NPR,lvOf(k));return n};
/* al cambiar la semana, las que ya no están de prueba salen de los mazos y entra una tuya */
function limpiaMazos(){let c=0;P.decks=P.decks.map(d=>d.map(k=>{if(tengo(k))return k;c=1;return[...START,...P.own].find(z=>P.own.includes(z)&&!d.includes(z))}).filter((k,i,a)=>k&&a.indexOf(k)===i));if(c)save()}

/* ---- Maestrías ---- P.ma[k] = [veces jugada, veces brava, pasos cobrados]. Las victorias salen de P.use, así que lo ya jugado cuenta */
const MA=[{t:n=>`Juégala ${n} veces`,n:8,v:k=>P.ma[k]?.[0]||0,mon:60},{t:n=>`Gana ${n} partidas con ella`,n:4,v:k=>P.use[k]?.[1]||0,com:1},{t:n=>`Sácala brava ${n} veces`,n:5,v:k=>P.ma[k]?.[1]||0,mon:120,gem:5},{t:n=>`Gana ${n} partidas con ella`,n:15,v:k=>P.use[k]?.[1]||0,com:2},{t:n=>`Juégala ${n} veces`,n:100,v:k=>P.ma[k]?.[0]||0,com:3,gem:15}];
const maC=k=>P.ma[k]?.[2]||0,maOk=k=>P.own.includes(k)&&maC(k)<MA.length&&MA[maC(k)].v(k)>=MA[maC(k)].n,maN=()=>P.own.filter(maOk).length;
const premioM=m=>[m.mon&&coin+m.mon,m.com&&comodin+m.com,m.gem&&gem+m.gem].filter(Boolean).join(' ');
const daP=m=>{P.coins+=m.mon||0;P.com+=m.com||0;P.gem+=m.gem||0};
const maH=k=>{if(!P.own.includes(k))return'';const n=maC(k),m=MA[n];return`<div class="mae ${m?'':'full'}"><b>Maestría ${MA.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</b>${m?`<div class="li"><span>${m.t(m.n)}<div class="bar"><b style="width:${Math.min(1,m.v(k)/m.n)*100}%"></b><em>${Math.min(m.n,m.v(k))}/${m.n}</em></div></span><button class="gold" id="mab" ${maOk(k)?'':'disabled'}>${premioM(m)}</button></div>`:'<small>Eres maestro de esta carta: lleva el sello dorado.</small>'}</div>`};
function maCobra(k){if(!maOk(k))return false;const a=P.ma[k]=P.ma[k]||[0,0,0];daP(MA[a[2]]);a[2]++;snd('level');save();return true}

/* ---- Talentos: desde el nivel 4 eliges uno de dos por carta, y lo cambias cuando quieras. Solo contra la máquina ---- */
const SINCAD=['muro','mina','portal','traca'],TALN=4;
const TALS=k=>{const t=CARDS[k].t,ah=['Ahorro','Una de cada dos veces te devuelve 1 de maná'];return t==='h'?[['Potente','20 % más de daño'],ah]:t==='u'?[['Duro','20 % más de vida'],['Fiero','15 % más de daño']]:[['Duro','20 % más de vida'],SINCAD.includes(k)?ah:['Rápido','Trabaja un 12 % más deprisa']]};
const misTal=()=>{const o={};for(const k of deck())if(P.tal[k]&&lvOf(k)>=TALN)o[k]=P.tal[k];return o};
const talH=k=>!P.own.includes(k)?'':lvOf(k)<TALN?`<small class="pw">Al nivel ${TALN} eliges un talento para esta carta.</small>`:`<div class="tal" role="group" aria-label="Talento">${TALS(k).map((t,i)=>`<button data-tal="${i+1}" aria-pressed="${P.tal[k]===i+1}"><b>${t[0]}</b><small>${t[1]}</small></button>`).join('')}</div><small class="pw">Los talentos solo cuentan contra la máquina.</small>`;

/* ---- Racha de días: basta una partida al día. Los escudos cubren los días que faltes ---- */
function racha(){const h=hoyN(),r=P.ra;if(r.d===h)return null;const f=h-r.d-1;let sal=0;if(!r.d||f<0)r.n=1;else if(f<=r.e){r.e-=f;sal=f;r.n++}else r.n=1;r.d=h;r.m=Math.max(r.m,r.n);const p={mon:20+5*Math.min(10,r.n),com:r.n%3===0?1:0,gem:r.n%7===0?10:0};if(r.n%7===0)r.e=Math.min(2,r.e+1);P.com+=p.com;P.gem+=p.gem;return{...p,sal}}
/* días seguidos que llevas ahora mismo, contando los escudos */
const rachaV=()=>{const r=P.ra,f=hoyN()-r.d-1;return!r.d||f>r.e?0:r.n};
const rachaH=()=>{const n=rachaV(),hoy=P.ra.d===hoyN(),s=n?(hoy?n:n):0,b=Math.floor(Math.max(0,s-(hoy?1:0))/7)*7;return`<div class="rac"><b class="num">${n}</b><span><b>${n===1?'día seguido':'días seguidos'}</b><small>${hoy?'Hoy ya cuenta. Mañana, más.':n?'Juega una partida hoy para seguirla.':'Juega una partida y empieza una racha.'} ${P.ra.e?`Tienes ${P.ra.e} ${P.ra.e===1?'escudo: perdona un día':'escudos: perdonan dos días'}.`:'Sin escudos: ganas uno cada 7 días.'}</small></span><div class="dias">${Array.from({length:7},(_,i)=>`<i class="${b+i<s?'on':''} ${(b+i+1)%7===0?'g':(b+i+1)%3===0?'c':''}">${b+i+1}</i>`).join('')}</div></div>`};

/* ---- Camino de temporada: 30 pasos al mes, gratis ---- */
const TEP=4,TEN=30,TINTAT='aurora';
const TE=Array.from({length:TEN},(_,i)=>{const n=i+1;return n===TEN?{ink:1}:n%10===0?{cofre:2}:n%5===0?{gem:15}:n%3===0?{com:1}:n%4===0?{cofre:n<16?0:1}:{mon:60+n*8}});
const tePaso=()=>Math.min(TEN,Math.floor(P.te.x/TEP)),teN=()=>{let c=0;for(let i=0;i<tePaso();i++)if(!P.te.c.includes(i))c++;return c};
/* al cambiar de mes se entrega lo que quedara sin cobrar, menos los cofres, que se dan en monedas */
function temporada(){const m=month();if(P.te.s===m)return;if(P.te.s)for(let i=0;i<tePaso();i++)if(!P.te.c.includes(i)){const z=TE[i];if(z.ink)daTinta();else if(z.cofre!=null)P.coins+=[80,200,400][z.cofre];else daP(z)}if(P.te.s&&P.te.pa)for(let i=0;i<tePaso();i++)if(!(P.te.cp||[]).includes(i)){const z=TP[i];if(z.cofre!=null)P.gem+=COFRES[z.cofre].precio;else daTP(z)}P.te={s:m,x:0,c:[]};save()}
const daTinta=()=>{if(!P.inks.includes(TINTAT))P.inks.push(TINTAT);else P.gem+=40};
const teIc=z=>z.ink?`<span class="tin" style="--k:${INKS[TINTAT].m};--kl:${INKS[TINTAT].l}"></span><b>Tinta ${INKS[TINTAT].n}</b>`:z.com?`<span class="cmd gr"></span><b>${z.com} ${z.com===1?'comodín':'comodines'}</b>`:premioH(z);
const paseBn=()=>`<button class="banner psb" id="psb"><canvas width="240" height="200" data-sk="dragon_aurora" class="bn"></canvas><span><b>Pase de temporada</b><small>${P.te.pa?'Tuyo este mes. ¡A por el dragón!':'Dragón aurora y 29 premios más'}</small></span><em>${P.te.pa?'Ver':loteDe('pase_temporada').eur}</em></button>`;
function camTemp(){temporada();const x=P.te.x,p=tePaso(),q=x>=TEP*TEN?0:TEP-x%TEP,cer=Pagos.sinEuros&&!P.te.pa,L=loteDe('pase_temporada'),cel=(z,i,pa)=>{const ok=i<p&&(!pa||P.te.pa),h=(pa?P.te.cp||[]:P.te.c).includes(i);return`<div class="tc ${pa?'pa':''} ${ok?'ok':''} ${z.ink||z.asp?'pri':''}">${pa?tpIc(z):teIc(z)}${h?'<span class="tag p">Cobrado</span>':ok?`<button class="gold" data-te="${i}" data-pa="${pa?1:0}">Cobrar</button>`:pa&&!P.te.pa?'<i class="cnd" aria-label="con el pase"></i>':''}</div>`};
 modal(`<h2>Camino de temporada</h2><p class="don">Quedan ${daysLeft()} días</p><div class="xpb tem"><i style="width:${p/TEN*100}%"></i></div><small class="pw">${q?`Te ${q===1?'falta 1 punto':`faltan ${q} puntos`} para el paso ${p+1}.`:'Lo has completado: cada 8 puntos, 100 monedas más.'} Ganar da 3 puntos, jugar da 1 y cada misión da 2.</small>${vidOk('temp')?`<button class="vd" id="tvd">${avc('video',0,'',110)}+3 puntos con un anuncio (${vidN('temp')} hoy)</button>`:''}${cer?'':P.te.pa?'':`<button class="gold go" id="tpa">Abrir el camino dorado ${L.eur}</button><small class="pw">Vale para este mes. Incluye también los pasos que ya llevas. Los aspectos no dan ventaja.${Pagos.prueba?' Versión de prueba: no se cobra nada.':''}</small>`}<div class="tcs"><b>Gratis</b><i></i><b>${cer?'':'Pase'}</b></div><div class="tmp2">${TE.map((z,i)=>`<div class="tr ${i===p?'sig':''} ${i<p?'ok':''}">${cel(z,i,0)}<i class="num">${i+1}</i>${cer?'<span></span>':cel(TP[i],i,1)}</div>`).join('')}</div>`,{cl:'lar cms'});pintaAsp($('modal'));
 const S=$('modal').querySelector('.tmp2');if(p>2)(S.querySelector('.tr:has(.gold)')||S.querySelector('.sig')||S.lastElementChild).scrollIntoView({block:'center'});
 if($('tpa'))$('tpa').onclick=()=>compraLote(L,camTemp);if($('tvd'))$('tvd').onclick=async()=>{if(await vidPide('temp')){P.te.x+=3;snd('mana');save()}camTemp()};
 S.querySelectorAll('[data-te]').forEach(b=>b.onclick=()=>{const i=+b.dataset.te,pa=b.dataset.pa==='1',z=(pa?TP:TE)[i],H=pa?P.te.cp=P.te.cp||[]:P.te.c;if(i>=tePaso()||pa&&!P.te.pa||H.includes(i))return;H.push(i);if(z.cofre!=null){save();abrir(z.cofre,arenaDe(P.top),()=>{tab(cur);camTemp()});return}if(z.ink)daTinta();else if(pa)daTP(z);else daP(z);marcoPon();V.aspectos(misAsp());snd(z.ink||z.asp?'level':'buy');save();tab(cur);camTemp()})}
const retosCab=()=>`${rachaH()}<button class="banner tmb" id="tmb">${avc('bandera',0,'bn',220)}<span><b>Temporada</b><small>Paso ${tePaso()} de ${TEN}</small></span><em>${teN()+tpN()?`Cobrar ${teN()+tpN()}`:'Ver'}</em></button>`;

/* La maestría sube en todos los modos. Con mazo prestado (evento, último en pie) solo cuentan las cartas que ya tienes. maU: lo jugado en la última partida, para enseñarlo al final */
let maU={};
function maSuma(c,gana){const pr=c.type==='ev'||c.type==='su'||c.type==='rd'||c.type==='so';maU=jugP;jugP={};for(const k in maU){if(pr&&!P.own.includes(k))continue;const a=P.ma[k]=P.ma[k]||[0,0,0];a[0]+=maU[k];if(!pr&&k===estDe())a[1]+=Math.floor(maU[k]/CADA);if(pr&&gana){const u=P.use[k]=P.use[k]||[0,0];u[0]++;u[1]++}}}
/* la carta jugada a la que menos le falta para su siguiente paso */
function maFinH(){let m=null;for(const k in maU){const n=maC(k),q=MA[n];if(!q||!P.own.includes(k))continue;const v=Math.min(q.n,q.v(k)),r=v/q.n;if(!m||r>m.r)m={k,r,v,q}}if(!m)return'';const ya=m.r>=1;return`<div class="maf ${ya?'ya':''}">${avc(m.k,0,'',90)}<span><b>Maestría de ${CARDS[m.k].n}</b>${ya?'<small>¡Paso listo! Cóbralo en su ficha</small>':`<small>${m.q.t(m.q.n)}</small>`}<i><u style="width:${m.r*100}%"></u></i></span><em>${m.v}/${m.q.n}</em></div>`}
/* ---- Al acabar una partida ---- */
let jugP={};
const apuntaJ=k=>{if(P.set.vib)try{navigator.vibrate?.(k==="bomba"||k==="traca"||k==="dragon"?22:10)}catch{}jugP[k]=(jugP[k]||0)+1};
function retosFin(c,w,nada){const r={mon:0,lines:[],h:''};if(nada||c.type==='2p')return r;temporada();
 maSuma(c,w===0);
 const p0=tePaso(),x0=P.te.x;P.te.x+=w===0?3:1;
 /* terminado el camino, cada 8 puntos siguen dando monedas */
 {const F=TEP*TEN,n=Math.floor(Math.max(0,P.te.x-F)/8)-Math.floor(Math.max(0,x0-F)/8);if(n>0){r.mon+=100*n;r.lines.push(['Premio extra de temporada',100*n])}}
 if(tePaso()>p0)r.h=`Temporada: ya estás en el paso ${tePaso()}`;
 const q=racha();if(q){r.mon+=q.mon;r.lines.push([P.ra.n===1?'Primera partida del día':`${P.ra.n} días seguidos`,q.mon]);const ex=[q.com&&'un comodín',q.gem&&q.gem+' gemas'].filter(Boolean).join(' y ');if(ex)r.h=`¡${P.ra.n} días seguidos! Ganas ${ex}`;else if(q.sal)r.h=`Un escudo ha salvado tu racha de ${P.ra.n} días`}
 return r}

/* ---- Mazos de rivales, desde tus últimas partidas ---- */
function verMazo(g){const L=g.dk.filter(k=>CARDS[k]),f=L.filter(k=>!tengo(k));modal(`<h2>Mazo de ${esc(g.r)}</h2><div class="grid g3">${L.map(k=>cardH(k,'tabindex="-1" style="pointer-events:none"')).join('')}</div>${f.length?`<p>${f.length===1?'Te falta':'Te faltan'} ${f.map(k=>CARDS[k].n).join(', ')}. Se ${f.length===1?'cambia':'cambian'} por ${f.length===1?'una tuya':'tuyas'}.</p>`:''}<h3>¿En qué mazo lo copias?</h3><div class="cpm">${P.decks.map((d,i)=>`<button data-cm="${i}" class="${i===P.di?'uso':''}"><b>Mazo ${i+1}</b><span>${d.map(k=>avc(k,0,'',64)).join('')}</span>${i===P.di?'<small>El que usas</small>':''}</button>`).join('')}</div><small class="pw">Se borra lo que haya en ese mazo.</small>`);
 $('modal').querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{const m=+b.dataset.cm;const d=L.filter(tengo);for(const k of shuf(P.own).sort((a,b)=>lvOf(b)-lvOf(a)))if(d.length<DECK&&!d.includes(k))d.push(k);P.decks[m]=d;P.di=m;snd('put');save();close();tab('cartas')})}
