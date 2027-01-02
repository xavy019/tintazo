/* Utilidades, partida guardada, rivales, niveles y misiones */
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=n=>Math.round(n).toLocaleString('es-ES'),coin='<span class="coin" role="img" aria-label="monedas"></span>',gem='<span class="gem" role="img" aria-label="gemas"></span>',copa='<span class="tro" role="img" aria-label="copas"></span>';
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};

/* ================= Progreso guardado ================= */
/* Nivel de jugador que abre cada carta. Al llegar, la carta es tuya: no se compra ni sale al azar. */
const REQ={rodillo:2,refresco:4,remolino:8,portal:3,mina:3,hielo:4,globo:5,arquera:5,surtidor:6,laser:7,halcon:8,lluvia:9,tesla:10,sierra:12,colmena:14,gigante:16,traca:11,maga:13,mortero:18,caracol:20,huesos:3,pulpo:15};
const UPC=[0,80,120,180,260,370,520,700,920,1200],MAXL=10,PMAX=40;
const need=l=>50+25*(l-1);                       // experiencia para pasar del nivel l al siguiente
const plv=x=>{let l=1;while(l<PMAX&&x>=need(l)){x-=need(l);l++}return{l,x,n:l<PMAX?need(l):0}};
/* Fiestas del año: cambian el ambiente de los mundos y traen un gorro que solo se vende esos dias */
const FI={navidad:{n:'Navidad',h:'hasta el 6 de enero'},fallas:{n:'Fallas',h:'hasta el 20 de marzo'},halloween:{n:'Noche de brujas',h:'hasta el 2 de noviembre'}};
const fiesta=(d=new Date())=>{const m=d.getMonth()+1,x=d.getDate();return m===12&&x>=10||m===1&&x<=6?'navidad':m===3&&x<=20?'fallas':m===10&&x>=20||m===11&&x<=2?'halloween':null};
const GOR={duende:{n:'Duende',p:200,q:1,f:'navidad'},petardo:{n:'Petardo',p:200,q:1,f:'fallas'},bruja:{n:'Bruja',p:200,q:1,f:'halloween'},corona:{n:'Corona',p:900,q:10},chistera:{n:'Chistera',p:500,q:6},fiesta:{n:'Fiesta',p:300,q:4},chef:{n:'Cocinero',p:400,q:5},vikingo:{n:'Vikingo',p:650,q:8}};
const def=()=>({v:2,rev:0,name:'Jugador',av:'canon',coins:200,own:['brochas','canon','bomba','muro','peonza','ballesta','rociador'],lv:{},spent:{},decks:[0,1,2].map(()=>['brochas','canon','bomba','muro','peonza','ballesta']),di:0,ink:'mandarina',inks:['mandarina'],stars:{},tro:0,top:0,wins:0,loss:0,streak:0,bestS:0,tiles:0,log:[],gift:0,md:0,ms:[],first:true,xp:0,th:'clasico',ths:['clasico'],up:0,upd:[],wd:0,wk:[],sea:0,evd:0,use:{},gor:'',gors:[],lg:[],tw:1,twb:0,fa:{},gs:0,gem:30,cp:{},spc:{},cof:[null,null,null,null],cyc:0,gar:0,cam:[],of:{d:0,l:[]},ad:{d:0,n:0},cv:{d:0},coC:null,coA:0,coV:{},coD:0,coN:0,ma:{},com:1,tal:{},ra:{d:0,n:0,e:1,m:0},te:{s:0,x:0,c:[]},js:{w:0,b:0,m:0},asp:[],asu:{},map:'',mar:'',est:'',set:{sfx:true,mus:true,bat:false,vib:true,forma:false,num:true,sit:true}});
const grant=p=>{const l=plv(p.xp).l,n=[];for(const k in REQ)if(REQ[k]<=l&&!p.own.includes(k)){p.own.push(k);n.push(k)}return n};
function addXP(n){const a=plv(P.xp).l;P.xp+=n;const b=plv(P.xp).l,cards=grant(P);let c=0;for(let l=a+1;l<=b;l++)c+=50+l*10;P.coins+=c;const g=(b-a)*5;P.gem+=g;return{n,a,b,cards,c,g}}
let P=def();
/* Edición de prueba: todo abierto desde el principio. Se guarda aparte y no toca la partida normal */
const TODO=!!window.TINTAZO_TODO,CLAVE=TODO?'tintazo-todo':'tintazo2';
let todoListo=false;
const abreTodo=p=>{if(!TODO||!todoListo)return p;p.own=[...KEYS];for(const k of KEYS)p.lv[k]=MAXL;let x=0;for(let l=1;l<PMAX;l++)x+=need(l);p.xp=Math.max(p.xp,x);p.first=false;p.coins=Math.max(p.coins,99999);p.gem=Math.max(p.gem,9999);p.com=Math.max(p.com,99);p.coA=ASALTOS.length;for(const l of LV)p.stars[l.i]=p.stars[l.i]||1;p.inks=Object.keys(INKS);p.ths=Object.keys(TILES);p.gors=Object.keys(GOR);p.asp=ASPECTOS.map(a=>a.id);return p};
const sane=d=>{const b=def();if(!d||d.v!==2)return null;const p={...b,...d,set:{...b.set,...(d.set||{})}};p.own=p.own.filter(k=>CARDS[k]);p.asp=Array.isArray(p.asp)?p.asp.filter(id=>ASPECTOS.some(a=>a.id===id)):[];p.asu=p.asu&&typeof p.asu==='object'?p.asu:{};p.decks=p.decks.map(k=>k.filter(z=>CARDS[z]).slice(0,DECK));if(!INKS[p.ink])p.ink='mandarina';if(d.xp===undefined)p.xp=Object.values(p.stars).reduce((a,b)=>a+b,0)*12+p.wins*25;if(!TILES[p.th])p.th='clasico';if(!Array.isArray(p.cof)||p.cof.length!==4)p.cof=[null,null,null,null];if(d.cp===undefined&&p.wins>0)p.cof[0]={t:2,a:arenaDe(p.tro),s:1};if(!p.coV||typeof p.coV!=='object')p.coV={};p.coA=clamp(p.coA|0,0,ASALTOS.length);for(const k of['ma','tal'])if(!p[k]||typeof p[k]!=='object')p[k]={};p.com=Math.max(0,p.com|0);p.ra={...b.ra,...(p.ra||{})};p.te=p.te&&Array.isArray(p.te.c)?p.te:b.te;grant(p);return abreTodo(p)};
try{const s=sane(JSON.parse(localStorage.getItem(CLAVE)||'null'));if(s)P=s;else{const o=JSON.parse(localStorage.getItem('tintazo')||'null');if(o?.wins){P.wins=o.wins;P.coins+=o.wins*40}}}catch{}
let cloud=null,cT=0;
function save(){P.rev++;try{localStorage.setItem(CLAVE,JSON.stringify(P))}catch{}if(cloud){clearTimeout(cT);cT=setTimeout(()=>cloud.set(JSON.parse(JSON.stringify(P))).catch(()=>{}),2500)}}
async function initCloud(){try{const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;const d=db.doc('data/users/'+id+'/partida'),s=await d.get();if(s.metadata?.fromCache)return;const c=s.exists?sane(JSON.parse(JSON.stringify(s.data()))):null;if(c&&c.rev>P.rev){P=c;try{localStorage.setItem(CLAVE,JSON.stringify(P))}catch{}COL[0]=INKS[P.ink];skin();if(mode==='menu')tab(cur)}cloud=d;if(!c||c.rev<P.rev)save();NUBE={db,id};Clubes.empieza();if(mode==='menu'&&cur==='perfil'&&$('modal').hidden)tab(cur)}catch{}}
/* Temporada de liga: una por mes. Al acabar cobras según tu rango y bajas a medio camino. */
const month=()=>{const d=new Date();return d.getFullYear()*100+d.getMonth()+1};
function season(){const m=month();if(P.sea===m)return;const old=P.sea;P.sea=m;if(old&&P.tro>0){const t=P.tro,c=50+arenaDe(t)*75,T=ARENAS[7].c;P.coins+=c;P.tro=t<=T?t:T+Math.round((t-T)/2);save();tab(cur);modal(`${avc('trofeo',0,'big pop',340,300)}<h2>Fin de temporada</h2><p>Acabaste como <b>${rank(t)}</b></p><div class="prize">${coin}${c}</div><p>Empiezas la nueva con ${fmt(P.tro)} copas.</p><button class="gold" id="ok">¡Vamos!</button>`);$('ok').onclick=close}else save()}
const daysLeft=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()-d.getDate()+1};
const lvOf=k=>P.lv[k]||1,deck=()=>P.decks[P.di],estDe=(d=deck())=>d.includes(P.est)?P.est:d[0],allStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0);

/* ================= Rivales, liga y niveles ================= */
const RV={
 pepa:{n:'Pepa Brocha',av:'brochas',s:'Va a pie y en grupo',st:{brochas:3,peonza:1.5},dk:['brochas','peonza','muro','rociador','bomba','canon']},
 tuerca:{n:'Don Tuerca',av:'canon',s:'Se atrinchera y dispara',st:{canon:3,rociador:2,laser:2},dk:['canon','rociador','laser','muro','tesla','bomba']},
 nube:{n:'Nube Loca',av:'globo',s:'Ataca siempre por el aire',st:{globo:3,dragon:3,halcon:1},dk:['globo','dragon','halcon','lluvia','rociador','hielo']},
 apisona:{n:'La Apisonadora',av:'rodillo',s:'Embiste por la columna que dejes sola',st:{rodillo:3,gigante:3},dk:['rodillo','gigante','ballesta','bomba','canon','sierra']},
 bum:{n:'Maestro Bum',av:'bomba',s:'Guarda los hechizos para tus edificios',st:{bomba:2,lluvia:2,mina:2},dk:['bomba','lluvia','ballesta','hielo','canon','peonza']},
 titi:{n:'Doña Hilos',av:'colmena',s:'Mueve los hilos y te quita unidades',st:{colmena:2,tesla:2},dk:['colmena','tesla','surtidor','sierra','bomba','muro']},
 gran:{n:'Gran Tintero',av:'gigante',s:'De todo un poco, y bien pensado',st:{},dk:['dragon','canon','gigante','arquera','bomba','colmena']}};
/* retrato de cada rival; si falta el dibujo, la carta que lo representa */
const caR=k=>Arte.ext('rival_'+k)?'rival_'+k:RV[k].av;
/* Gorro con el que salen las unidades de cada jefe */
const GJ={pepa:'chistera',tuerca:'chef',nube:'fiesta',apisona:'vikingo',bum:'petardo',gran:'corona',titi:'bruja'};
const RK=['pepa','tuerca','nube','apisona','bum','gran','titi'];
const rank=t=>ARENAS[arenaDe(t)].n;
const leagueD=t=>Math.min(1,.2+t/2100);
const dword=d=>d<.2?'muy fácil':d<.38?'fácil':d<.55?'normal':d<.75?'difícil':'muy difícil';
const MP=['llano','columnas','plazas','pasillos','patio', 'fuentes','nidos','cruce','escalera','cuevas', 'zigzag','caracola','islas','pasillos','muralla', 'diagonal','puentes','embudo','cruce','nidos', 'patio','fabrica','fortin','escalera','pasillos', 'caracola','geiseres','patio','nucleo','pasillos', 'torbellino','escalera','fabrica','caracola','cruce'];
/* Listeza del rival en cada nivel. A mano, con pruebas/niveles.js: un jugador normal gana 8 de cada 10 al principio y 4 al final */
const DIF=[.03,.03,.05,.14,.13,.03,.2,.18,.45,.26,.08,.3,.15,.1,.12,.46,.1,.38,.2,.95,.33,0.25,.7,.95,.5,0.5,.52,0.18,.57,.3,.8,0.42,.28,0.43,0.35];
const LV=Array.from({length:35},(_,i)=>{const w=i/5|0,b=i%5===4;return{i:i+1,w,boss:b,map:MP[i],rv:i===1?'tuerca':b?RK[w]:RK[(i*2+w+(i%5===3?1:0))%6],d:DIF[i],clv:[1,1,2,3,4,5,6][w]+(i===19||i===23||i===30?2:0)-(i===14?1:0),time:i<2?70:i<5?85:b?110:95,rw:100+w*30+(b?80:0)}});
/* Uno de cada cinco niveles cambia la segunda estrella por una meta propia. v: cuánto llevas · n: cuánto hace falta · no: se pierde si pasa */
const META={4:{t:'Coloca 4 defensas',n:4,v:G=>G.pl[0].def||0},9:{t:'No bajes del 40 % del campo',no:G=>(G.min??1)<.4},14:{t:'Juega 17 cartas',n:17,v:G=>G.pl[0].used},19:{t:'Gana sin usar hechizos',no:G=>Object.keys(G.pl[0].cnt||{}).some(k=>CARDS[k].t==='h')},24:{t:'Rompe 3 defensas rivales',n:3,v:G=>G.bd||0},29:{t:'Derriba 9 que vuelen',n:9,v:G=>G.vd||0},34:{t:'Acaba con 3 defensas tuyas en pie',n:3,v:G=>G.en.filter(e=>e.b&&!e.dead&&e.o===0&&CARDS[e.k]).length}};
const metaOk=(m,G)=>m.no?!m.no(G):m.v(G)>=m.n,metaDe=c=>c?.type==='lv'?META[c.l]:null;
/* Evento del día: una regla rara, el mismo mazo al azar para los dos */
const EV=[{k:'mana',n:'Maná a chorros',t:'Maná doble desde el primer segundo'},{k:'duros',n:'Pellejo duro',t:'Todo aguanta un 70 % más'},{k:'prisa',n:'Con prisa',t:'Las unidades van mucho más rápido'},{k:'tormenta',n:'Tormenta',t:'Llueve pintura de los dos colores'},{k:'corta',n:'Visto y no visto',t:'Partidas de 45 segundos'},{k:'fiera',n:'Todo a lo bestia',t:'Todas las cartas salen bravas'},{k:'oleada',n:'Refuerzos',t:'Cada 9 segundos salen dos soldados gratis por bando'},{k:'bolas',n:'Bolas gordas',t:'Las bolas de pintura manchan mucho más'},{k:'marea',n:'Marea',t:'Cada 11 segundos le llueve pintura a favor a quien va perdiendo'}];
const evToday=()=>{const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),e=EV[n%EV.length];let s=n*7919%2147483647;const r=()=>(s=(s*16807+11)%2147483647)/2147483647,ks=[...KEYS],d=[];while(d.length<DECK)d.push(ks.splice(r()*ks.length|0,1)[0]);if(!d.some(k=>CARDS[k].t==='u'))d[0]='brochas';if(!d.some(k=>CARDS[k].t==='d'))d[1]='canon';return{...e,deck:d}};
const open=i=>i===1||P.stars[i-1]>0||P.stars[i]>0,nextLv=()=>{for(const l of LV)if(!P.stars[l.i])return l;return null};

/* Cuánto ayuda cada carta contra cada rival, en puntos de victoria: 10.000 partidas simuladas el 2 ene 2027 (75 % de peso, 25 % la medida anterior) */
const VS={pepa:{halcon:28,globo:17,dragon:16,fenix:12,mina:9,tiburon:7,rociador:5,huesos:4,colmena:3,canon:3,caracol:2,brochas:2,gigante:2,tesla:2,gelatina:2,ola:1,pulpo:1,surtidor:0,sierra:-1,peonza:-2,rodillo:-4,prisma:-4,refresco:-4,laser:-5,mortero:-5,remolino:-5,muro:-6,maga:-7,hielo:-8,portal:-8,lluvia:-9,bomba:-9,traca:-10,arquera:-13,ballesta:-14},
 tuerca:{dragon:9,rociador:9,globo:8,colmena:8,canon:7,caracol:7,tiburon:7,huesos:6,hielo:5,mortero:5,surtidor:4,halcon:3,fenix:3,gigante:3,pulpo:3,sierra:1,brochas:1,lluvia:0,bomba:0,portal:0,gelatina:0,ola:-1,refresco:-1,peonza:-2,traca:-2,maga:-4,laser:-5,muro:-5,rodillo:-5,remolino:-6,arquera:-7,prisma:-8,mina:-10,tesla:-12,ballesta:-18},
 nube:{arquera:36,ballesta:30,traca:10,fenix:5,lluvia:4,rociador:4,laser:3,bomba:1,halcon:1,prisma:1,refresco:1,dragon:0,surtidor:0,gigante:-1,ola:-1,caracol:-1,peonza:-2,muro:-2,maga:-2,globo:-3,portal:-3,huesos:-3,pulpo:-3,hielo:-4,sierra:-4,tesla:-4,mortero:-5,colmena:-5,remolino:-5,gelatina:-5,rodillo:-6,canon:-8,tiburon:-8,brochas:-11,mina:-12},
 apisona:{caracol:16,tiburon:12,peonza:10,gelatina:9,bomba:8,pulpo:7,sierra:6,lluvia:6,huesos:6,brochas:5,mortero:4,colmena:3,mina:2,gigante:2,fenix:2,rociador:1,hielo:0,muro:0,globo:-1,canon:-2,ola:-2,dragon:-2,surtidor:-3,rodillo:-3,portal:-3,traca:-4,refresco:-4,laser:-5,arquera:-5,maga:-6,remolino:-6,halcon:-7,prisma:-8,tesla:-12,ballesta:-16},
 bum:{gelatina:16,huesos:14,peonza:13,lluvia:11,tiburon:9,rociador:8,caracol:8,pulpo:7,bomba:4,canon:4,muro:3,globo:3,hielo:2,ola:2,sierra:1,rodillo:1,brochas:1,mina:1,gigante:0,surtidor:0,mortero:0,colmena:-1,refresco:-1,traca:-2,fenix:-2,portal:-5,prisma:-6,maga:-6,dragon:-6,laser:-8,tesla:-11,remolino:-11,halcon:-13,arquera:-14,ballesta:-16},
 titi:{dragon:10,rociador:7,tiburon:7,canon:6,lluvia:5,colmena:4,bomba:4,gigante:4,mortero:4,huesos:4,halcon:3,mina:2,surtidor:2,globo:2,hielo:1,sierra:1,caracol:0,ola:0,fenix:0,remolino:0,brochas:-1,refresco:-1,rodillo:-2,pulpo:-2,peonza:-3,prisma:-3,maga:-4,traca:-4,muro:-5,portal:-5,gelatina:-5,laser:-6,arquera:-7,tesla:-8,ballesta:-11},
 gran:{gelatina:13,hielo:10,lluvia:10,caracol:9,arquera:7,brochas:7,tiburon:7,huesos:6,traca:4,bomba:3,mina:3,muro:3,refresco:3,peonza:2,portal:2,pulpo:2,gigante:0,mortero:0,remolino:0,ola:-1,surtidor:-1,rociador:-1,canon:-1,globo:-1,laser:-2,sierra:-2,ballesta:-3,fenix:-4,colmena:-4,rodillo:-6,maga:-7,prisma:-10,dragon:-12,halcon:-13,tesla:-13}};
const contra=(r,own)=>own.map(x=>[x,(VS[r][x]||0)+(lvOf(x)-1)*1.5]).sort((a,b)=>b[1]-a[1]);
function mazoContra(r){const l=contra(r,P.own).map(z=>z[0]),m=[],n=z=>m.filter(k=>CARDS[k].t===z).length;const u=l.filter(k=>CARDS[k].t==='u').slice(0,2),d=l.filter(k=>CARDS[k].t==='d').slice(0,1);m.push(...u,...d);for(const k of l)if(m.length<DECK&&!m.includes(k)&&(CARDS[k].t!=='h'||n('h')<2))m.push(k);return m}

/* ================= Misiones ================= */
const MS=[{k:'win',n:3,t:'Gana 3 partidas'},{k:'win',n:1,t:'Gana una partida'},{k:'tiles',n:500,t:'Pinta 500 casillas'},{k:'def',n:12,t:'Coloca 12 defensas'},{k:'cards',n:40,t:'Juega 40 cartas'},{k:'star',n:3,t:'Consigue 3 estrellas en niveles'},{k:'play',n:4,t:'Termina 4 partidas'},{k:'ev',n:1,t:'Gana el evento de hoy'},{k:'cerco',n:5,t:'Cerca 5 manchas del rival'},{k:'emo',n:3,t:'Dile 3 frases a tu rival'},{k:'moment',n:1,t:'Gana un 15 % de campo en 4 segundos'},{k:'three',n:1,t:'Gana con el 80 % del campo'},{k:'zona',n:1,t:'Gana en la Zona dorada'},{k:'repa',n:1,t:'Gana en el Reparto'},{k:'hech',n:6,t:'Lanza 6 hechizos'},{k:'tiles',n:1500,t:'Pinta 1.500 casillas'},{k:'cards',n:80,t:'Juega 80 cartas'}];
/* Retos de la semana: empiezan cada lunes */
const WK=[{k:'win',n:12,t:'Gana 12 partidas'},{k:'tiles',n:4000,t:'Pinta 4.000 casillas'},{k:'boss',n:1,t:'Gana a un jefe'},{k:'cards',n:250,t:'Juega 250 cartas'},{k:'star',n:9,t:'Consigue 9 estrellas'},{k:'def',n:60,t:'Coloca 60 defensas'},{k:'zona',n:5,t:'Gana 5 veces en la Zona dorada'},{k:'repa',n:5,t:'Gana 5 veces en el Reparto'},{k:'hech',n:40,t:'Lanza 40 hechizos'}];
const week=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function daily(){temporada();limpiaMazos();if(P.wd!==week()){P.wd=week();P.wk=shuf(WK).slice(0,4).map(m=>({...m,p:0,c:0}));save()}
 /* y un reto de equipo, aparte de los tres */
 if(!P.wk.some(m=>m.k.startsWith('eq'))){P.wk.push({...pick(RETOS_EQ),p:0,c:0});save()}if(P.md!==day()){P.md=day();P.ms=shuf(MS).filter((m,i,a)=>a.findIndex(z=>z.k===m.k)===i).slice(0,4).map(m=>({...m,p:0,c:0}));save()}}
const prog=(k,n)=>{if(k==='win')Clubes.gana();for(const m of[...P.ms,...P.wk])if(m.k===k)m.p=Math.min(m.n,m.p+n)};

/* ================= Cooperativo ================= */
/* Compañeros máquina, para cuando no hay nadie. Siempre se dice que lo son. */
const COMPI=[{nm:'Pincelín',av:'brochas'},{nm:'Gota',av:'globo'},{nm:'Flecha',av:'arquera'},{nm:'Ceniza',av:'maga'}];
/* Mazo del compañero: tus cartas, mejor las que no llevas tú, y siempre algo contra lo que vuela */
function mazoAliado(mio,own=P.own){const m=[],o=shuf(own.filter(k=>k!=='portal')),L=[...o.filter(k=>!mio.includes(k)),...o.filter(k=>mio.includes(k))],mete=(f,n)=>{for(const k of L)if(n>0&&m.length<DECK&&!m.includes(k)&&f(CARDS[k])){m.push(k);n--}};
 mete(c=>c.air,1);mete(c=>c.t==='u',2);mete(c=>c.t==='h',1);mete(c=>c.c<=3,1);mete(c=>c.t!=='h',DECK);return m.length===DECK?m:[...START]}
const cerebroAli=a=>({...BRAIN(Math.max(.25,asalto(a).d)),st:{}});
/* Jefe de la semana: el mismo para todos, cambia los lunes. Es el asalto que va detrás del último, y no abre ni cierra nada */
const JSEM=ASALTOS.length,JSM=['patio','nidos','fuentes','cruce','caracola','plazas','muralla'],JSR=[null,'oleada','bolas','duros','marea','prisa'];
/* listeza y nivel de más o de menos: medido con pruebas/jefe_sim.js para que gane en torno al 60 % una pareja normal */
const JSD={pepa:[.36,2,2.1],tuerca:[.3,0,2.15],nube:[.14,-1,2.1],apisona:[.3,0,2],bum:[.38,2,2.3],gran:[.12,-1,1.55],titi:[.36,2,2.25]};
function jefeSem(){const n=Math.floor((Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)+3)/7),k=RK[n%RK.length];return{i:JSEM,n:RV[k].n,t:'Cuanto antes lleguéis al 90 % del campo, más puntos.',rv:[k,null],map:JSM[n*3%JSM.length],w:n%7,d:JSD[k][0],mr:JSD[k][2],clv:clamp(2+(P.coA>>1)+JSD[k][1],1,9),time:140,boss:k,mod:JSR[n*5%JSR.length]}}
const asalto=i=>i>=JSEM?jefeSem():ASALTOS[i]||ASALTOS[0],tituloA=s=>s.i>=JSEM?'Jefe de la semana: '+s.n:`Asalto ${s.i+1}: ${s.n}`;
/* Puntos: 10 por cada 1 % de campo y, si llegáis al 90 %, 10 más por cada segundo que sobre */
const JSP=[{t:'Gana',mon:150,com:1},{t:'Acaba con el 75 % del campo',gem:10,com:1},{t:'Llega al 90 %',cofre:2,com:1}];
const jsP=()=>P.js?.w===week()?P.js:P.js={w:week(),b:0,m:0};
function jefePremio(w,a){const j=jsP(),fin=w===0&&a>=90,p=a*10+(fin&&!G.ext?Math.ceil(G.left)*10:0),rec=w===0&&p>j.b,o={p,rec,mon:0,gem:0,com:0,cofre:null};if(rec)j.b=p;
 [w===0,w===0&&a>=75,fin].forEach((ok,i)=>{if(!ok||j.m>>i&1)return;j.m|=1<<i;const z=JSP[i];o.mon+=z.mon||0;o.gem+=z.gem||0;o.com+=z.com||0;if(z.cofre!=null)o.cofre=z.cofre});P.com+=o.com;return o}
/* Datos del asalto a para newG. mio y ali: {deck,lv}; ali.maq = lo lleva la máquina. Un rival solo lleva maná doble y piensa más a menudo. */
function partidaCoop(a,mio,ali){const A=asalto(a),R=A.rv.filter(Boolean).map(k=>RV[k]),solo=R.length<2,ce=r=>{const b=BRAIN(A.d);if(solo)b.w*=.7;return{...b,st:r.st}};
 return{coop:1,decks:[mio.deck,R[0].dk,ali.deck,R[1]?.dk],lv:[mio.lv||{},{all:A.clv},ali.lv||{},{all:A.clv}],ai:[null,ce(R[0]),ali.maq?cerebroAli(a):null,R[1]?ce(R[1]):null],mr:[1,solo?A.mr||2:1,1,1],map:A.map,mod:A.mod||null,time:A.time,boss:A.boss||null}}

if(TODO){todoListo=true;abreTodo(P)}
