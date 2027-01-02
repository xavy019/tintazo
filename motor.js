/* Motor de Tintazo: reglas, unidades, rival automático y formato de red. Sin dibujo ni sonido. */
/* El campo mide C x R; cada unidad son S x S casillas pequeñas, que es lo que se pinta */
const C=12,R=20,S=2,CW=C*S,RH=R*S,NC=CW*RH,SS=S*S,HAND=4,DECK=6,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* Asientos: 0 jugador (o anfitrión), 1 rival, 2 aliado, 3 segundo rival. Los pares pintan abajo y los impares arriba. */
const lado=s=>s&1;
/* perm: se queda hasta que lo destruyen · life: segundos que dura si nadie lo rompe
   t: tipo (d defensa, u unidad, h hechizo) · c: coste · s: radio del hechizo */
const CARDS={
 brochas:{n:'Brochas',t:'u',c:3,d:'Cuatro soldados que pintan a pie y pelean.',g:'Catapulta, prisma y rociador',m:'Globo, mina, bomba y caracol'},
 canon:{n:'Cañón',t:'d',c:4,hp:78,perm:1,d:'Un chorro de bolas que rebotan hasta dar con una casilla rival. Tócalo y gira.',g:'Campo abierto, y mejor con un portal',m:'Brochas, halcón y rodillo'},
 rociador:{n:'Rociador',t:'d',c:4,hp:68,life:18,air:1,d:'Gira sin parar y llena el campo de bolas que rebotan.',g:'Peonza y campo abierto',m:'Brochas, rodillo y gigante'},
 dragon:{n:'Dragón',t:'u',c:5,fly:1,d:'Vuela y lanza bolas de fuego a unidades y defensas, en el suelo o en el aire. Cada bola mancha 3 x 3 casillas. Solo cae si lo derriban.',g:'Gigante, brochas y globo',m:'Arqueras, ballesta y halcón'},
 rodillo:{n:'Rodillo',t:'u',c:5,d:'Avanza recto y pinta tres columnas a la vez.',g:'Rociador, catapulta y cañón',m:'Sierra'},
 bomba:{n:'Bomba',t:'h',c:3,s:2,d:'Explota donde quieras: pinta y hace mucho daño.',g:'Brochas, dragón y ballesta',m:'Zonas vacías'},
 muro:{n:'Muro',t:'d',c:2,hp:232,life:32,d:'Cinco bloques que paran disparos y unidades de tierra. Al caer pintan dos filas por delante.',g:'Gigante y caracol',m:'Lo que vuela por encima'},
 ballesta:{n:'Ballesta',t:'d',c:3,hp:55,perm:1,air:1,d:'Apunta sola. Tócala para que vaya solo a por el aire o el suelo.',g:'Dragón, globo y fénix',m:'Bomba y rodillo'},
 peonza:{n:'Peonza',t:'u',c:3,d:'Rebota por el campo y pinta todo lo que pisa.',g:'Sierra y surtidor',m:'Mina, hielo y prisma'},
 laser:{n:'Láser',t:'d',c:5,hp:78,life:22,air:1,d:'Rayo que atraviesa la línea entera. Tócalo y gira.',g:'Globo, catapulta y rociador',m:'Sierra'},
 globo:{n:'Globo',t:'u',c:4,fly:1,d:'Avanza despacio soltando bombas.',g:'Brochas y cuartel',m:'Arqueras, halcón, láser y ballesta'},
 lluvia:{n:'Lluvia',t:'h',c:3,s:3.6,d:'Gotas de pintura al azar en una zona grande.',g:'Recuperar terreno de golpe',m:'Unidades con mucha vida'},
 halcon:{n:'Halcón',t:'u',c:3,fly:1,air:1,d:'Cazador rápido. Persigue a lo que vuela y no para hasta que lo derriban.',g:'Globo, dragón y catapulta',m:'Maga, fénix, bomba y arqueras'},
 mina:{n:'Mina',t:'d',c:2,hp:30,perm:1,d:'Dos minas casi invisibles. Estallan si pisan cerca.',g:'Peonza, brochas y sierra',m:'Lo que vuela'},
 hielo:{n:'Hielo',t:'h',c:2,s:2.8,d:'Daña un poco y congela 5 segundos.',g:'Peonza, halcón y dragón',m:'Zonas sin enemigos'},
 gigante:{n:'Gigante',t:'u',c:6,d:'Lento y durísimo. Pinta ancho y aplasta edificios.',g:'Brochas, rociador y ballesta',m:'Muro, halcón y dragón'},
 surtidor:{n:'Surtidor',t:'d',c:3,hp:52,life:22,d:'Te da 1 de maná cada 4,5 segundos. Protégelo.',g:'Partidas largas y rivales lentos',m:'Cuartel, brochas y dragón'},
 tesla:{n:'Tesla',t:'d',c:5,hp:70,perm:1,air:1,d:'Descarga a tres enemigos cercanos y pinta a su alrededor.',g:'Globo, rociador y dragón',m:'Rodillo'},
 sierra:{n:'Sierra',t:'u',c:3,d:'Sale disparada en línea recta y corta todo lo que toca.',g:'Rociador, rodillo y prisma',m:'Mina y peonza'},
 colmena:{n:'Cuartel',t:'d',c:4,hp:80,perm:1,d:'Saca un soldado cada 6 segundos.',g:'Catapulta y surtidor',m:'Brochas, halcón y rodillo'},
 mortero:{n:'Catapulta',t:'d',c:5,hp:84,life:30,d:'Lanza bombas por encima de todo contra las defensas. Tócala para marcarle una.',g:'Defensas del rival, desde lejos',m:'Brochas, halcón y cuartel'},
 caracol:{n:'Caracol',t:'u',c:3,d:'Va sin prisa y deja un rastro ancho. Aguanta mucho y no pelea.',g:'Brochas',m:'Sierra y halcón'},
 portal:{n:'Portal doble',t:'d',c:2,hp:245,life:65,d:'Cada bola tuya que lo cruza sale convertida en dos. Tócalo y gira.',g:'Cañón y rociador propios',m:'Brochas, peonza y dragón'},
 traca:{n:'Traca',t:'d',c:3,hp:300,life:7,d:'Petardos con cuenta atrás. Si nadie los rompe en 7 segundos, pintan una zona enorme.',g:'Rivales que no atacan de cerca',m:'Brochas'},
 arquera:{n:'Arqueras',t:'u',c:4,air:1,d:'Dos tiradoras a pie. Apuntan primero a lo que vuela y pintan al pasar.',g:'Dragón, globo y fénix',m:'Bomba, mina y gigante'},
 maga:{n:'Maga',t:'u',c:5,air:1,d:'Lanza abanicos de bolas que rebotan. Mejor detrás de otra tropa.',g:'Halcón y campo abierto',m:'Caracol, gigante y brochas'},
 ola:{n:'Gran Ola',t:'h',c:6,s:2.9,d:'Una ola de pintura barre cinco columnas y arrastra lo que va por tierra.',g:'Brochas y grupos en tierra',m:'Rodillo y muro'},
 prisma:{n:'Prisma',t:'d',c:5,hp:101,perm:1,air:1,d:'Lanza tres rayos de colores a la vez y va girando sin parar.',g:'Globo, peonza y dragón',m:'Brochas, sierra y láser'},
 fenix:{n:'Fénix',t:'u',c:6,fly:1,d:'Pinta lo que sobrevuela hasta que lo derriban. Deja un huevo y renace una vez.',g:'Halcón y campo sin defensa aérea',m:'Arqueras y ballesta'},
 huesos:{n:'Huesitos',t:'u',c:2,d:'Tres esqueletos con brocha. La primera vez que caen se vuelven a montar.',g:'Cañón, ballesta y arqueras',m:'Bomba, pulpo y rociador'},
 tiburon:{n:'Tiburón',t:'u',c:5,d:'Bucea por tu pintura, donde nadie puede darle, y salta a morder al borde del rival.',g:'Defensas pegadas a la frontera',m:'Hielo, muro y minas'},
 pulpo:{n:'Pulpo',t:'u',c:5,air:1,d:'Anda despacio y escupe tinta en ocho direcciones a la vez. Al caer deja una mancha enorme.',g:'Brochas, huesitos y grupos',m:'Sierra, ballesta y dragón'},
 remolino:{n:'Remolino',t:'h',c:3,s:3.2,d:'Arrastra al centro a los rivales que van por tierra, les hace daño y pinta donde los junta.',g:'Juntar grupos antes de una bomba o un láser',m:'Unidades voladoras y muro'},
  refresco:{n:'Refresco',t:'h',c:2,s:2.6,d:'Cura a tus tropas y defensas de la zona, las descongela y deja un charco de tu color.',g:'Salvar a tu gigante o a una defensa a punto de caer',m:'Gran Ola y hechizos de daño después'},
  gelatina:{n:'Gelatina',t:'u',c:4,d:'Va a saltos y crece comiendo pintura rival: cada poco suelta una hija que pinta por su cuenta. Si cae, se parte en tres.',g:'Campo rival sin defensas y piezas de un solo tiro',m:'Pulpo, tesla y lluvia'}};
/* Carta estrella: eliges una del mazo y cada tercera vez que la juegas sale brava, con un 25 % más de fuerza y esto además */
const BRAVA={brochas:'Salen seis soldados',canon:'Dispara un tercio más rápido',rociador:'Dispara un tercio más rápido',dragon:'Escupe fuego casi el doble de rápido',rodillo:'Pinta cinco columnas',bomba:'Explota mucho más grande',muro:'Dos filas de muro',ballesta:'Dispara un tercio más rápido',peonza:'Salen dos',laser:'Dispara un tercio más rápido',globo:'Bombas mucho más grandes',lluvia:'Casi el doble de gotas',remolino:'Arrastra desde más lejos',refresco:'Cura una zona más grande',halcon:'Salen dos',mina:'Cuatro minas',hielo:'Congela 9 segundos',gigante:'Aterriza de golpe y mancha a su alrededor',surtidor:'Da maná un tercio más rápido',tesla:'Descarga un tercio más rápido',sierra:'Salen dos',colmena:'Saca soldados un tercio más rápido',mortero:'Dispara un tercio más rápido',caracol:'Rastro mucho más ancho',portal:'Aguanta el doble',traca:'Estalla mucho más grande',arquera:'Salen tres',maga:'Abanicos de cinco bolas',ola:'Llega el doble de lejos',prisma:'Dispara un tercio más rápido',fenix:'Renace dos veces',huesos:'Salen cinco',tiburon:'Muerde mucho más ancho',pulpo:'Escupe en doce direcciones',gelatina:'Suelta hasta siete hijas'},CADA=3;
/* Rareza: c común · r rara · e épica · l legendaria · p prismática. Cambia cómo se consigue y se mejora, no da ventaja por sí sola. */
const RZ={brochas:'c',canon:'c',rodillo:'c',bomba:'c',ballesta:'c',muro:'c',rociador:'c',peonza:'c',mina:'r',hielo:'r',globo:'r',surtidor:'r',halcon:'r',lluvia:'r',caracol:'r',laser:'r',portal:'r',traca:'e',arquera:'r',maga:'l',dragon:'l',tesla:'e',sierra:'e',colmena:'e',gigante:'l',mortero:'e',ola:'p',prisma:'p',fenix:'p',huesos:'c',tiburon:'p',pulpo:'l',gelatina:'p',remolino:'e',refresco:'r'};
for(const k in CARDS)CARDS[k].z=RZ[k];
const KEYS=Object.keys(CARDS),START=['brochas','canon','dragon','rodillo','bomba','ballesta'];
const UN={brocha:{hp:20.5,r:.32},dragon:{hp:71,r:.8,fly:1},rodillo:{hp:194,r:.75},peonza:{hp:64,r:.5},globo:{hp:80,r:.7,fly:1},halcon:{hp:23,r:.45,fly:1},gigante:{hp:250,r:.8},sierra:{hp:112,r:.5},caracol:{hp:125,r:.5},arquera:{hp:36,r:.36},maga:{hp:116,r:.42},fenix:{hp:75,r:.7,fly:1},hueso:{hp:12,r:.32},tiburon:{hp:97,r:.6},pulpo:{hp:116,r:.65},gelatina:{hp:100,r:.62},gelita:{hp:20,r:.34}};
const ART_K=['brocha','canon','rociador','dragon','rodillo','muro','ballesta','peonza','laser','globo','halcon','mina','gigante','surtidor','tesla','sierra','colmena','mortero','caracol','prisma','fenix','huevo','portal','traca','arquera','maga','hueso','tiburon','pulpo','gelatina','gelita','remolino','refresco'];

/* Campos: s = piedra, w = fuentes de maná. Siempre simétricos por giro. */
const sym=l=>{l=l.map(([x,y])=>[x,y+1]);return[...l,...l.map(([x,y])=>[C-1-x,R-1-y])]};
const MAPS={
 llano:{n:'Campo abierto',s:[],w:[]},
 columnas:{n:'Columnas',s:sym([[2,6],[2,7],[9,6],[9,7]]),w:[]},
 fuentes:{n:'Fuentes',s:[],w:sym([[1,7],[10,7]])},
 rio:{n:'Río',s:sym([[0,8],[1,8],[4,8],[7,8],[10,8],[11,8]]),w:[]},
 nucleo:{n:'Núcleo',s:sym([[5,8],[6,8],[5,7],[6,7]]),w:sym([[3,8],[8,8]])},
 zigzag:{n:'Zigzag',s:sym([[0,5],[1,5],[2,5],[9,7],[10,7],[11,7]]),w:sym([[1,7]])},
 islas:{n:'Islas',s:sym([[1,4],[10,4],[5,6],[6,6]]),w:sym([[5,4],[6,4]])},
 embudo:{n:'Embudo',s:sym([[0,6],[1,6],[2,7],[9,7],[10,6],[11,6]]),w:sym([[5,6],[6,6]])},
 fortin:{n:'Fortín',s:sym([[3,3],[4,3],[7,3],[8,3],[3,4],[8,4]]),w:sym([[5,3],[6,3]])},
 diagonal:{n:'Diagonales',s:sym([[2,3],[3,4],[4,5],[8,3],[9,4],[10,5]]),w:[]},
 puentes:{n:'Puentes',s:sym([[2,8],[3,8],[5,8],[6,8],[8,8],[9,8]]),w:sym([[0,6],[11,6]])},
 rombo:{n:'Rombo',s:sym([...[3,4,5,6,7,8].map(x=>[x,8]),...[4,5,6,7].map(x=>[x,7]),[5,6],[6,6]]),w:[]},
 barra:{n:'Barrera',s:sym([3,4,5,6,7,8].map(x=>[x,8])),w:sym([[5,4],[6,4]])},
 plazas:{n:'Cuatro plazas',s:sym([[2,4],[3,4],[2,5],[3,5],[8,4],[9,4],[8,5],[9,5]]),w:[]}};
/* Campos con recovecos: se dibujan las 10 filas de arriba y la otra mitad sale girada. # piedra · o fuente · B bastión · G géiser · < > ^ v cinta */
const FLE={'>':[1,0],'<':[-1,0],'^':[0,-1],v:[0,1]},plano=(n,t)=>{const s=[],w=[],b=[],z=[],g=[];t.trim().split(/\s+/).forEach((f,y)=>[...f].forEach((c,x)=>{const L=c==='#'?s:c==='o'?w:c==='B'?b:c==='G'?g:null;if(L)L.push([x,y],[C-1-x,R-1-y]);const f=FLE[c];if(f)z.push([x,y,...f],[C-1-x,R-1-y,-f[0],-f[1]])}));return{n,s,w,b,z,g,rec:1}};
Object.assign(MAPS,{
 escuela:plano('La escuela','............ ............ ............ ............ ............ ............ .......##... .o......B... ............ ............'),
 fabrica:plano('La fábrica','............ ............ ............ ............ .^........v. .^..#..#..v. .^........v. .^..>>>>..v. .^........v. ............'),
 geiseres:plano('Los géiseres','............ ............ ............ ............ ..G......... ........##.. .....##..... ...........o .##......G.. ............'),
 torbellino:plano('El torbellino','............ ............ ............ ............ ....#..#.... ............ ..>>>>>>>>.. ..^.......v. #.^..G....v# ..^.......v.'),
 pasillos:plano('Tres pasillos','............ ............ ............ ............ ...#....#... ...#....#... ...#....#... .....B...... ...#....#... ...#....#...'),
 patio:plano('El patio','............ ............ ............ ............ ............ ..###..###.. ..#......#.. ..#..o...#.. ....B....... ..#......#..'),
 nidos:plano('Los nidos','............ ............ ............ ............ .###....###. .#.#....#.#. ............ ....#.##.#.. ..B.#....#.. ............'),
 cruce:plano('Cuatro salas','............ ............ ............ .....##..... .....##..... ............ .....##..... .B...##..... .....##...o. ##.######.##'),
 cuevas:plano('Las cuevas','............ ............ ............ ............ ##........## #o........o# ##..#..#..## ....#..#.... .B.......... ###..##..###'),
 escalera:plano('La escalera','............ ............ ............ ............ ..##........ ...#..##.... ......#...## .##....#.... ..#.B....... ......##..#.'),
 muralla:plano('La muralla','............ ............ ............ ............ ............ .....oo..... ............ ##.###.##.## #..#.B.#...# ...#...#....'),
 polvorin:{...plano('El polvorín','............ ............ ............ ............ ............ ..##....##.. ..#......#.. ............ .#........#. ............'),cg:1},
 caracola:plano('La caracola','............ ............ ............ ............ .#######.... .#.......... .#.#####.... .#.#..o..... .#.#.B..###. .#.#....#...')});
/* Bastiones: torres que nadie construye. Disparan para quien pinte dos tercios de las 16 casillas de su recinto; si no, siguen con su dueño. */
const BAST=.62,EXTRA=15;
const deBast=t=>{let a=0,b=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const w=own(t.x-.25+i*.5,t.y-.25+j*.5);if(w===1)b++;else if(w===0)a++}return a+b?b/(a+b):.5};
function bastiones(dt,tira){for(const t of G.b){t.g=(t.g||0)+dt;t.kick=(t.kick||0)-dt;t.a=dirY(t.o)*Math.PI/2+Math.sin(G.ck*.8+t.x)*1.15;
 if((t.m=(t.m||0)-dt)<=0){t.m=.2;const v=deBast(t),o=v>=.66?1:v<=.34?0:t.o;if(o!==t.o){t.o=o;t.g=0;t.cd=1;ev('bastion',o);splat(t.x+.5,t.y+.5,o,22,6);if(!MEN)G.fx.push({ring:1,x:t.x+.5,y:t.y+.5,r:2,l:.4,o})}}
 if((t.cd-=dt)>0)continue;t.cd=BAST;t.kick=.12;if(!tira)continue;const d=DE,k=DK;DE=t.o;DK='bastion';bola({k:'bastion',o:t.o,q:t.o,f:1,x:t.x+.5,y:t.y+.5},t.a,6.2,{d:3,r:.3});DE=d;DK=k}}
/* Cercar: una mancha sin salida (rodeada del otro color, sin tocar el borde del campo y sin nadie de los suyos dentro) se rinde a los CERCO segundos.
   G.ce lleva, por casilla, cuánto tiempo lleva aislada: cualquier gota nueva dentro pone la mancha entera a cero */
const CERCO=3.5,CEMAX=64,CEV=new Uint8Array(NC),CEQ=new Int16Array(NC);
function cercos(dt,tira){if((G.cet=(G.cet||0)-dt)>0)return;G.cet=.25;const ce=G.ce||(G.ce=new Float32Array(NC)),T=G.tl;CEV.fill(0);const oc=[new Set,new Set];for(const e of G.en)if(!e.dead&&!e.fly)oc[e.o]?.add((e.y*S|0)*CW+(e.x*S|0));
 for(let a=0;a<NC;a++){const o=T[a];if(o>1||CEV[a])continue;let n=1,h=0,libre=0,m=1e9;CEQ[0]=a;CEV[a]=1;while(h<n){const i=CEQ[h++],x=i%CW;if(x<1||x>CW-2||i<CW||i>=NC-CW||oc[o].has(i))libre=1;if(ce[i]<m)m=ce[i];
   for(const k of[x?i-1:-1,x<CW-1?i+1:-1,i-CW,i+CW])if(k>=0&&k<NC&&!CEV[k]&&T[k]===o){CEV[k]=1;CEQ[n++]=k}}
  if(libre||n>CEMAX){for(let j=0;j<n;j++)ce[CEQ[j]]=0;continue}
  m+=.25;for(let j=0;j<n;j++)ce[CEQ[j]]=m;if(m<CERCO||!tira)continue;
  let u=0,v=0;for(let j=0;j<n;j++){u+=CEQ[j]%CW;v+=CEQ[j]/CW|0}u=(u/n+.5)/S;v=(v/n+.5)/S;let rm=0;for(let j=0;j<n;j++)rm=Math.max(rm,Math.hypot((CEQ[j]%CW+.5)/S-u,((CEQ[j]/CW|0)+.5)/S-v));const d=DE,k=DK,g=1-o;DE=g;DK='cerco';for(let j=0;j<n;j++){const i=CEQ[j],x=(i%CW+.5)/S,y=((i/CW|0)+.5)/S;if(flip(x,y,g))G.fl[i]=-(rm-Math.hypot(x-u,y-v))*.2;ce[i]=0}DE=d;DK=k;
  if(n>=8&&!MEN){splat(u,v,g,14,5);G.fx.push({ring:1,x:u,y:v,r:Math.sqrt(n/SS/Math.PI)+.7,l:.4,o:g});G.shake=Math.max(G.shake,.14);ev('cerco',g,n)}}}
const mios=o=>G.b.reduce((s,t)=>s+(t.o===o?1:0),0);

let ev=()=>{};                       // la interfaz pone aquí sus sonidos y avisos
let G=null;
/* mr: ritmo al que le llega el maná (1 = normal) */
const mkP=(deck,lv,ai,mr,est)=>{const q=shuf(deck);return{est:deck.includes(est)?est:deck[0],m:7,mazo:deck,hand:q.splice(0,HAND),q,lv,ai,mr,th:rnd(.6,1.6),used:0,bl:0}};
/* decks, lv, ai y mr: listas de 2 a 4, una entrada por asiento */
function newG(o){const mp=MAPS[o.map||'llano'],tl=Array.from({length:NC},(_,i)=>i<NC/2?1:0);for(const[x,y]of mp.s)for(let j=0;j<S;j++)for(let i=0;i<S;i++)tl[(y*S+j)*CW+x*S+i]=2;
 const n=[0,0];for(const t of tl)if(t<2)n[t]++;
 return{id:1,gid:Math.random(),sinB:o.sinB||0,pre:o.pre??3,left:o.time||80,tl,fl:Array(NC).fill(9),w:mp.w,b:(mp.b||[]).map(([x,y])=>({x,y,o:y<R/2?1:0,cd:1,a:y<R/2?Math.PI/2:-Math.PI/2})),en:[],sh:[],fx:[],sp:[],n,N:n[0]+n[1],pl:o.decks.filter(Boolean).slice(0,4).map((d,i)=>mkP(d,o.lv?.[i]||{},o.ai?.[i]||null,o.mr?.[i]||1,o.est?.[i])),cz:mp.z||[],cm:mp.z?.length?Object.fromEntries(mp.z.map(([x,y,a,b])=>[y*C+x,[a,b]])):null,gy:mp.g||[],cg:mp.cg?{o:2,n:0,t:0,f:0,d:0}:null,coop:o.coop?1:0,duos:o.duos?1:0,si:o.si||0,ck:0,dbl:false,boss:o.boss||null,mod:o.mod||null,rt:6,bt:17,rage:0,over:null,shake:0,dirty:1}}
const ix=(x,y)=>(y*S|0)*CW+(x*S|0);
const own=(x,y)=>x<0||y<0||x>=C||y>=R?-1:G.tl[ix(x,y)];
const dirY=o=>o?1:-1;
const bAt=(x,y)=>{for(const e of G.en)if(e.b&&!e.dead&&Math.abs(e.x-x)<.5&&Math.abs(e.y-y)<.5)return e};
/* DE: asiento que está pintando ahora, para saber cuánto ha puesto cada uno */
let DE=0,DK='';                      // DK: pieza o hechizo que pinta, para saber cuál ha sido la mejor carta
const quien=o=>lado(DE)===o&&G.pl[DE]||G.pl[o];
function flip(x,y,o){if(own(x,y)!==1-o)return false;const b=bAt(x,y);if(b&&b.o!==o){if(b.k==='mina')hurt(b,99);return false}const i=ix(x,y);G.tl[i]=o;G.fl[i]=0;G.n[o]++;G.n[1-o]--;G.dirty=1;quien(o).bl+=1/SS;if(!MEN){const T=G.pk||(G.pk=[]),p=T[DE]||(T[DE]={});p[DK]=(p[DK]||0)+1}ev('pop');return true}
/* mancha redonda: devuelve cuánto ha pintado, en unidades de campo */
function blot(x,y,r,o){let n=0;const a=1/S;for(let j=Math.floor((y-r)*S);j<=(y+r)*S;j++)for(let i=Math.floor((x-r)*S);i<=(x+r)*S;i++){const u=(i+.5)*a,v=(j+.5)*a;if(Math.abs(u-x)>r||Math.abs(v-y)>r)continue;const d=Math.hypot(u-x,v-y);if(d<=r&&flip(u,v,o)){n++;if(r>=1.1)G.fl[j*CW+i]=-d*.075}}return n/SS}
/* franja centrada en x, de ancho w y alto h */
function franja(x,y,w,h,o){let n=0;for(let j=0;j<h*S;j++)for(let i=0;i<w*S;i++)if(flip(x-w/2+(i+.5)/S,y-h/2+(j+.5)/S,o))n++;return n/SS}
/* MEN: la máquina está probando una jugada en una copia. No hace falta dibujar nada. */
let MEN=false;
function splat(x,y,o,n=8,v=4){if(MEN)return;if(G.fx.length>220)n=2;for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.3,1)*v;G.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.25,.55),r:rnd(.06,.2),o})}}
/* yo: desgaste propio al pintar, que no cuenta como golpe */
/* cuadrado de 3 x 3 casillas centrado en la que contiene el punto */
const DRG=10.4;
function cuadro(x,y,o){const a=Math.floor(x*S),b=Math.floor(y*S);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)flip((a+i+.5)/S,(b+j+.5)/S,o)}
/* bajo la pintura propia: ni se le ve ni se le da */
const hondo=e=>e.k==='tiburon'&&!(e.sf>0);
/* ---- Reacciones: dos cartas que juntas hacen algo que ninguna hace sola. Las dos partes pueden hacerlas siempre y valen igual a cualquier nivel ----
   e.moj: segundos que le quedan de estar mojada. DK dice qué carta está dando el golpe. */
const REA=[{n:'Añicos',a:['hielo'],b:['bomba','mortero','gigante','traca','mina'],t:'Lo congelado revienta con un golpe fuerte: más daño y mancha de tu color'},{n:'Calambrazo',a:['ola','lluvia','pulpo'],b:['tesla','laser','prisma'],t:'Lo mojado sufre más la electricidad y se la pasa a otros dos mojados'},{n:'Helada',a:['ola','lluvia','pulpo'],b:['hielo'],t:'Lo mojado se queda congelado tres segundos más'},{n:'Vapor',a:['hielo'],b:['dragon','fenix'],t:'El fuego derrite lo congelado de golpe y quema lo que hay alrededor'}];
const MOJA=7,RDK={gota:'lluvia'},moja=k=>REA[1].a.includes(RDK[k]||k),estalla2=(k,i)=>REA[i].b.includes(k);
function reac(e,d){if(G.sinR)return d;const o=1-e.o,di=i=>{if(!MEN){G.rx=G.rx||[0,0];G.rx[o]++;ev('reac',i*2+o)}};
 if(e.frz>0&&estalla2(DK,0)){e.frz=0;e.moj=0;blot(e.x,e.y,e.r>.5&&e.k!=='muro'?1.2:.7,o);splat(e.x,e.y,o,16,6);G.fx.push({ring:1,x:e.x,y:e.y,r:1.7,l:.35,o:2});di(0);return d*RP[0]}
 if(e.frz>0&&estalla2(DK,3)){e.frz=0;e.moj=0;G.fx.push({ring:1,x:e.x,y:e.y,r:2,l:.45,o:2});di(3);area(e.x,e.y,1.9,RP[3],o);return d}
 if(e.moj>0&&DK==='hielo'){e.moj=0;e.frz+=RP[2];di(2);return d}
 if(e.moj>0&&estalla2(DK,1)){e.moj=0;di(1);let n=0;for(const z of G.en)if(n<2&&z!==e&&z.o===e.o&&z.moj>0&&!z.dead&&Math.hypot(z.x-e.x,z.y-e.y)<4){n++;z.moj=0;hurt(z,RP[1]);G.fx.push({zap:1,x:e.x,y:e.y,x2:z.x,y2:z.y,l:.28,o})}return d+RP[1]}
 if(moja(DK)){e.moj=MOJA}return d}
const RP=[1.45,16,3,18];
function hurt(e,d,yo){if(e.dead||!yo&&hondo(e))return;if(!yo)d=reac(e,d);if(e.dead)return;if(e.k==='hueso'&&e.hp-d<=0&&!e.re&&!(e.born>0)){e.re=1;e.hp=e.max*.55;e.born=1.7;e.caido=1;if(!MEN)splat(e.x,e.y,e.o,8,3);ev('die');return}if(e.caido&&e.born>0)return;e.hp-=d;if(!yo){e.rd=(e.rd||0)+d;e.hit=.1}/* gastarse al pintar no es un golpe: no destella */if(e.hp<=0){e.dead=1;if(e.o===1){if(e.fly)G.vd=(G.vd||0)+1;if(e.b&&e.k!=='huevo'&&e.k!=='mina')G.bd=(G.bd||0)+1}splat(e.x,e.y,e.o,14);if(e.k==='pulpo')blot(e.x,e.y,2.7,e.o);if(e.k==='gelatina'){blot(e.x,e.y,1.3,e.o);for(let j=0;j<(e.br?5:3);j++)gelita(e,j*2.1)}if(e.evo&&e.k==='brocha')blot(e.x,e.y,1.25,e.o);if(G.caos&&G.pl[e.q]?.cx?.includes('caidos'))blot(e.x,e.y,e.k==='brocha'||e.k==='muro'||e.k==='hueso'?1.5:2.8,e.o);if(e.k!=='brocha'){for(let i=0;i<9;i++){const a=rnd(0,TAU),v=rnd(1.5,4.5);G.fx.push({chip:1,x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.4,.7),r:rnd(.09,.2),o:e.o,c:i%3})}G.fx.push({ring:1,x:e.x,y:e.y,r:e.r*2.6,l:.3,o:e.o});if(e.r>.5)G.shake=Math.max(G.shake,.1);ev('break')}else ev('die');
 if(e.k==='mina'){boom(e);return}
 if(e.k==='fenix'&&(e.re||0)<(e.br?2:1)){add('huevo',clamp(e.x,.5,C-.5),clamp(e.y,.5,R-.5),e.o,{q:e.q,f:1,r:.5,hp:40*e.f,gf:e.f,gr:(e.re||0)+1,br:e.br,life:4.5,ml:4.5,b:1,aim:0});ev('land')}
 if(e.b)for(const[a,b]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]]){const x=e.x+a,y=e.y+b;if(own(x,y)!==e.o)continue;const i=ix(x,y);G.tl[i]=1-e.o;G.fl[i]=0;G.n[1-e.o]++;G.n[e.o]--;G.dirty=1}}}
/* hija de la gelatina: sale hacia un lado y busca pintura por su cuenta */
function gelita(e,a){const x=clamp(e.x+Math.cos(a)*.7,.4,C-.4),y=clamp(e.y+Math.sin(a)*.7,.4,R-.4);if(own(x,y)!==2)add('gelita',x,y,e.o,{q:e.q,f:1,...UN.gelita,born:.25}).f=e.f}
function boom(e){e.dead=1;const d=DE,k=DK;DE=e.q;DK=e.k;blot(e.x,e.y,2.5,e.o);DE=d;DK=k;area(e.x,e.y,2.3,66*e.f,e.o,0);splat(e.x,e.y,e.o,24,7);G.fx.push({ring:1,x:e.x,y:e.y,r:2.3,l:.35,o:e.o});G.shake=.2;ev('boom')}
function area(x,y,r,d,o,fly=1){for(const e of G.en)if(e.o!==o&&!e.dead&&(fly||!e.fly)&&Math.hypot(e.x-x,e.y-y)<r+e.r)hurt(e,d)}
const enc5=(v,m)=>clamp(Math.round(v*S)/S,.5,m-.5);
const enCinta=(x,y)=>G.cm&&G.cm[Math.floor(y)*C+Math.floor(x)];
const libre=(x,y,o)=>{if(G.cg&&Math.abs(x-CGX)<1.4&&Math.abs(y-CGY)<1.4)return false;if(G.cm&&(enCinta(x-.25,y-.25)||enCinta(x+.25,y+.25))||G.gy.some(g=>Math.abs(g[0]+.5-x)<.95&&Math.abs(g[1]+.5-y)<.95))return false;for(const[a,b]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]])if(own(x+a,y+b)!==o)return false;for(const t of G.b)if(Math.abs(t.x+.5-x)<.9&&Math.abs(t.y+.5-y)<.9)return false;return!G.en.some(e=>e.b&&!e.dead&&Math.abs(e.x-x)<.95&&Math.abs(e.y-y)<.95)};
const okAt=(k,x,y,o)=>{const c=CARDS[k];o=lado(o);if(!(x>=0&&y>=0&&x<C&&y<R))return false;if(c.t==='h')return true;return c.t==='d'?libre(enc5(x,C),enc5(y,R),o):own(x,y)===o};
const add=(k,x,y,o,p)=>{const e={i:G.id++,k,x,y,o,q:o,hit:0,frz:0,born:.45,nac:G.el||0,t:rnd(0,6),cd:.3,f:1,a:o?Math.PI/2:-Math.PI/2,...p};e.hp*=e.f;if(G.mod==='duros')e.hp*=1.7;e.max=e.hp;G.en.push(e);return e};
const lvF=l=>1+.04*((l||1)-1);
/* al cambiar de coste, cada carta ajusta su vida y su daño para valer lo que cuesta */
const AJ={ballesta:.65,halcon:.78,sierra:1.12,traca:.98,laser:1.31,tesla:1.42,gelatina:.72,peonza:.9};
/* ¿Es buen sitio? De 0 a 1. Mira cuánto campo rival tiene delante sin muro que lo tape, si está cerca de la frontera y si no va pegada a otra defensa tuya. */
function sitio(k,x,y,q){const c=CARDS[k],o=lado(q),d=dirY(o);if(k==='refresco'){let v=0;for(const z of G.en)if(z.o===o&&!z.dead&&z.k!=='mina'&&Math.hypot(z.x-x,z.y-y)<c.s+z.r)v+=.15+(1-z.hp/z.max);return clamp(v,0,1)}if(c.t==='h'){let n=0,t=0;const r=c.s||2;for(let j=-r;j<=r;j+=.5)for(let i=-r;i<=r;i+=.5){if(Math.hypot(i,j)>r)continue;const w=own(x+i,y+j);if(w<0)continue;t++;if(w===1-o)n++}const e=G.en.filter(z=>z.o!==o&&!z.dead&&Math.hypot(z.x-x,z.y-y)<r+z.r).length;return clamp((k==='hielo'?0:.62*n/Math.max(1,t))+e*(k==='hielo'?.3:.16),0,1)}
 let ve=0,tot=0;const ab=c.t==='d'?.95:.42;for(let a=-ab;a<=ab+.01;a+=ab/4){for(let s=.6;s<11;s+=.5){tot++;const w=own(x+Math.sin(a)*s,y+Math.cos(a)*s*d);if(w<0)break;if(w===2){if(!c.fly)break;continue}if(w===1-o)ve++}}
 let v=ve/Math.max(1,tot)*1.45;if(c.t==='d')v-=.13*Math.min(3,G.en.filter(e=>e.b&&e.o===o&&!e.dead&&e.k!=='muro'&&e.k!=='mina'&&Math.hypot(e.x-x,e.y-y)<2).length);for(const t of G.b)if(t.o!==o&&Math.abs(t.x+.5-x)<2.2)v+=.08;return clamp(v,0,1)}
/* q: asiento que juega la carta. Todo lo que sale de ella lleva su asiento */
function play(q,i,x,y){const p=G.pl[q],o=lado(q),k=p.hand[i],c=CARDS[k];if(G.pre>0||!c||p.m<c.c||!okAt(k,x,y,o))return false;const e0=G.en.length,z0=G.sp.length;
 DE=q;DK=k;p.ult=k;p.m-=c.c;p.q.push(k);p.hand[i]=p.q.shift();p.used++;p.gm=(p.gm||0)+c.c;(p.cnt=p.cnt||{})[k]=(p.cnt[k]||0)+1;if(c.t==='d')p.def=(p.def||0)+1;if(c.t==='h')p.hz=(p.hz||0)+1;const cx=c.t==='u'?clamp(x,.4,C-.4):enc5(x,C),cy=c.t==='u'?clamp(y,.4,R-.4):enc5(y,R),br=k===p.est&&p.cnt[k]%CADA===0||G.mod==='fiera'||p.cx?.includes('bravas')&&p.used%2===0?1:0,f=lvF(p.lv[k]??p.lv.all)*(AJ[k]||1)*(br?1.25:1);ev('put',k);if(br){ev('brava',k);G.fx.push({ring:1,x:cx,y:cy,r:2.6,l:.5,o})}if((G.coop||G.duos)&&q===2)ev('aliado',k);
 if(c.t==='h'){if(k==='lluvia')for(let j=0;j<(br?26:15);j++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*3.6;G.sp.push({k:'gota',o,q,f,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,t:.5+j*(br?.08:.13)})}else if(k==='ola'){const X=clamp(cx,2.5,C-2.5);for(let j=0;j<(br?14:7);j++)G.sp.push({k:'ola',o,q,f,x:X,y:cy+dirY(o)*(j-3),t:.35+j*.11})}else G.sp.push({k,o,q,f,x,y,t:k==='bomba'?.75:.35,...(br?k==='bomba'?{rr:2.75}:{lar:1}:{})})}
 else if(k==='muro'){for(let z=0;z<=br;z++)for(let j=-2;j<=2;j++)if(libre(cx+j,cy-z*dirY(o),o))add('muro',cx+j,cy-z*dirY(o),o,{q,f,br,b:1,r:.5,hp:c.hp,life:c.life||1,ml:c.life||1,perm:c.perm||0});franja(cx,cy+dirY(o)*1.5,5,2,o)}
 else if(k==='mina')for(const j of[0,2,-2,4,-4]){if((p.mn=j?p.mn:0)>=(br?4:2))break;if(libre(cx+j,cy,o)){p.mn++;add(k,cx+j,cy,o,{q,f,b:1,r:.35,hp:c.hp,life:1,ml:1,perm:1,aim:0})}}
 else if(c.t==='d')add(k,cx,cy,o,{q,f,br,b:1,r:k==='mina'?.35:.55,hp:c.hp*(br&&k==='portal'?1.6:1),life:c.life||1,ml:c.life||1,perm:c.perm||0,aim:0,...(k==='surtidor'?{cd:4.5}:k==='colmena'?{cd:2.5}:k==='mortero'?{cd:1.6}:{})});
 else if(k==='arquera')for(const j of br?[-.8,0,.8]:[-.55,.55])add('arquera',clamp(cx+j,.4,C-.4),cy,o,{q,f,br,...UN.arquera});
 else if(k==='huesos')for(let j=0;j<(br?5:3);j++)add('hueso',clamp(cx+[0,-.55,.55,-.3,.3][j],.4,C-.4),clamp(cy+[-.25,.2,.2,.6,.6][j]*-dirY(o),.4,R-.4),o,{q,f,br,...UN.hueso});
 else if(k==='brochas')for(let j=0;j<(br?6:4);j++)add('brocha',clamp(cx+(j%2?.3:-.3),.4,C-.4),clamp(cy+(j>3?.9:j>1?.3:-.3),.4,R-.4),o,{q,f,br,...UN.brocha});
 else for(let j=0;j<(br&&(k==='peonza'||k==='halcon'||k==='sierra')?2:1);j++){const e=add(k,k==='rodillo'?clamp(cx,br?2.5:1.5,C-(br?2.5:1.5)):clamp(cx+(j?cx>C/2?-1.6:1.6:0),.4,C-.4),cy,o,{q,f,br,...UN[k]});if(k==='peonza'){const a=e.a+rnd(-.75,.75);e.vx=Math.cos(a)*5;e.vy=Math.sin(a)*5}if(br&&k==='gigante'){blot(cx,cy,2.6,o);area(cx,cy,2.6,45*f,o,0);splat(cx,cy,o,26,8);G.shake=.25;ev('boom')}}
 if(G.caos)caosCarta(p,q,o,k,cx,cy,e0);
 if(br&&p.evo?.[k]){ev('evo',k);for(const e of G.en.slice(e0))e.evo=1;for(const z of G.sp.slice(z0))z.evo=1;G.fx.push({ring:1,x:cx,y:cy,r:3.2,l:.5,o})}
 if(p.tal&&p.tal[k])talento(p,k,p.tal[k],e0,z0);
 splat(cx,cy,o,6,3);return true}
/* ---- Modo Caos ---- p.cx: mejoras que lleva cada uno */
function caosDa(q,k){const p=G.pl[q];p.cx=[...(p.cx||[]),k];G.caos=1;if(k==='mana')p.mr*=1.25}
function caosCarta(p,q,o,k,x,y,e0){const X=p.cx||[],N=G.en.slice(e0);if(X.includes('duro'))for(const e of N){e.hp*=1.5;e.max*=1.5}
 if(X.includes('doble')&&CARDS[k].t==='u'&&G.en.length<90)for(const e of N){if(e.b)continue;const z={...e,i:G.id++,x:clamp(e.x+(e.x>C/2?-.9:.9),.4,C-.4),hp:e.hp*.5,p:null,g:null};if(own(z.x,z.y)!==2)G.en.push(z)}
 if(X.includes('charco')){blot(x,y,1.9,o);area(x,y,1.8,14,o);G.fx.push({ring:1,x,y,r:2.1,l:.3,o})}
 for(const r of G.pl)if(r!==p&&r.cx?.includes('ladron'))r.m=Math.min(10,r.m+1)}
function caosPaso(dt){G.pl.forEach((p,q)=>{const X=p.cx;if(!X)return;const o=lado(q),T=p.ct||(p.ct={}),toca=(k,s)=>{if(!X.includes(k))return false;T[k]=(T[k]??s*.5)-dt;if(T[k]>0)return false;T[k]=s;return true},yR=()=>o?rnd(R/2,R-2):rnd(2,R/2);
 if(toca('lluvia',7)){const x=rnd(2,C-2),y=yR();for(let j=0;j<11;j++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*2.6;G.sp.push({k:'gota',o,q,f:1,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,t:.5+j*.1})}}
 if(toca('bombas',13)){const L=G.en.filter(e=>e.o!==o&&!e.dead&&e.k!=='mina'),z=L.length?pick(L):{x:rnd(1.5,C-1.5),y:yR()};G.sp.push({k:'bomba',ok:'bomba',o,q,f:.7,rr:1.7,x:z.x,y:z.y,t:1})}
 if(toca('canones',24))for(let j=0;j<40;j++){const x=enc5(rnd(1,C-1),C),y=enc5(o?rnd(1,R/2):rnd(R/2,R-1),R);if(!libre(x,y,o))continue;const c=CARDS.canon;add('canon',x,y,o,{q,f:1,b:1,r:.55,hp:c.hp,life:1,ml:1,perm:1,aim:0});ev('put','canon');break}})}
/* evolución del láser: une dos defensas con un rayo que pinta y daña lo que hay en medio */
function enlaza(e){const L=G.en.filter(z=>z.b&&z.o===e.o&&z!==e&&!z.dead&&z.k!=='muro'&&z.k!=='mina'&&!(z.born>0)&&Math.hypot(z.x-e.x,z.y-e.y)<9).sort((a,b)=>Math.hypot(b.x-e.x,b.y-e.y)-Math.hypot(a.x-e.x,a.y-e.y)).slice(0,2);
 for(const z of L){const d=Math.hypot(z.x-e.x,z.y-e.y),u=(z.x-e.x)/d,v=(z.y-e.y)/d;for(let q=.7;q<d-.5;q+=.4)blot(e.x+u*q,e.y+v*q,.42,e.o);for(const w of G.en)if(w.o!==e.o&&!w.dead){const s=(w.x-e.x)*u+(w.y-e.y)*v;if(s>0&&s<d&&Math.abs((w.x-e.x)*v-(w.y-e.y)*u)<.35+w.r)hurt(w,20*e.f)}if(!MEN)G.fx.push({beam:1,x:e.x,y:e.y,x2:z.x,y2:z.y,l:.3,o:e.o})}}
/* Talentos (retos.js): 1 o 2 según lo que eligió el jugador. Lo que cambia: vida, daño, cadencia o maná de vuelta */
function talento(p,k,t,e0,z0){const c=CARDS[k],ah=t===2&&(c.t==='h'||c.t==='d'&&['muro','mina','portal','traca'].includes(k));
 if(ah){p.ah=p.ah||{};if((p.ah[k]=(p.ah[k]||0)+1)%2===0)p.m=Math.min(10,p.m+1);return}
 if(c.t==='h'){for(const z of G.sp.slice(z0))z.f*=1.2;return}
 for(const e of G.en.slice(e0)){if(t===1){e.hp*=1.2;e.max*=1.2}else if(c.t==='u')e.f*=1.15;else e.rap=1.12}}
/* Tocar una defensa propia la gira: centro, derecha, izquierda. Las del compañero no se tocan. */
const AIMS=['canon','laser'];
/* Tocar una pieza tuya cambia cómo trabaja. Devuelve el texto que se enseña, o falso si ahí no hay nada que tocar */
function turn(q,x,y){let e=null,m=.95;for(const z of G.en){const d=Math.hypot(z.x-x,z.y-y);if(z.b&&!z.dead&&z.q===q&&d<m&&(AIMS.includes(z.k)||z.k==='ballesta'||z.k==='mortero'||z.k==='portal')){m=d;e=z}}if(!e)return false;ev('tick');e.tq=.4;
 if(AIMS.includes(e.k)){e.aim=e.aim===0?1:e.aim===1?-1:0;return e.k==='canon'?'Cañón: '+(e.aim?e.aim>0?'a la derecha':'a la izquierda':'al frente'):'Láser: '+(e.aim?e.aim>0?'a la derecha':'a la izquierda':'al frente')}
 if(e.k==='ballesta'){e.aim=((e.aim||0)+1)%3;return['Ballesta: primero el aire','Ballesta: solo el aire','Ballesta: solo el suelo'][e.aim]}
 if(e.k==='portal'){e.aim=e.aim?0:1;e.a=e.aim?0:dirY(e.o)*Math.PI/2;return'Portal girado'}
 const L=blancos(e),i=L.findIndex(z=>z.i===e.mk);if(!L.length){e.mk=0;return'No hay defensas a su alcance'}e.mk=i===L.length-1?0:L[i+1].i;return e.mk?'Catapulta: a por '+CARDS[L[i+1].k].n.toLowerCase():'Catapulta: a la más cercana'}
const blancos=e=>G.en.filter(z=>z.o!==e.o&&z.b&&!z.dead&&CARDS[z.k]&&z.k!=='mina'&&Math.hypot(z.x-e.x,z.y-e.y)<11).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y));
function shoot(e,a,v,p){G.sh.push({t:0,ok:e.k,o:e.o,q:e.q,x:e.x+Math.cos(a)*.7,y:e.y+Math.sin(a)*.7,vx:Math.cos(a)*v,vy:Math.sin(a)*v,...p,d:p.d*e.f})}
/* apunta a donde estará el blanco cuando llegue el disparo */
const guia=(e,z,v)=>{const q=Math.hypot(z.x-e.x,z.y-e.y)/v,k=z._vx===undefined?0:q;return Math.atan2(z.y+(z._vy||0)*k-e.y,z.x+(z._vx||0)*k-e.x)};
const near=(e,rad,f)=>{let b=null,bd=rad;for(const z of G.en)if(z.o!==e.o&&Math.abs(z.x-e.x)<bd&&Math.abs(z.y-e.y)<bd&&!z.dead&&!hondo(z)&&!(z.caido&&z.born>0)&&f(z)){const d=Math.hypot(z.x-e.x,z.y-e.y);if(d<bd){bd=d;b=z}}return b};
function seek(e,far){let b=null,bs=1e9;for(let j=0;j<RH;j++)for(let i=0;i<CW;i++)if(G.tl[j*CW+i]===1-e.o){const x=(i+.5)/S,y=(j+.5)/S,s=Math.abs(Math.hypot(x-e.x,y-e.y)-far)+Math.random()*(far?5:1.6);if(s<bs){bs=s;b=[x,y]}}return b}
/* Camino a pie hasta la casilla rival más cercana, rodeando la piedra */
const PV=new Int16Array(NC),PQ=new Int16Array(NC);
function path(e){const s=clamp(e.y*S|0,0,RH-1)*CW+clamp(e.x*S|0,0,CW-1),pv=PV.fill(-1),q=PQ;q[0]=s;pv[s]=s;let t=1;const D=shuf([[1,0],[-1,0],[0,1],[0,-1]]);
 for(let h=0;h<t;h++){const c=q[h],x=c%CW,y=c/CW|0;if(c!==s&&G.tl[c]===1-e.o){const r=[];for(let z=c;z!==s;z=pv[z])r.push([(z%CW+.5)/S,((z/CW|0)+.5)/S]);r.reverse();return r.length>4?r.filter((_,i)=>i%2||i===r.length-1):r}
  for(const[a,b]of D){const X=x+a,Y=y+b,n=Y*CW+X;if(X<0||Y<0||X>=CW||Y>=RH||pv[n]>=0||G.tl[n]===2)continue;pv[n]=c;q[t++]=n}}return null}
/* a pie se corre más por la pintura propia y algo menos por la del rival: abrir camino también sirve para llegar antes */
const PISA=[1.16,.95];
function walk(e,v,dt,dmg,rate){const pi=own(e.x,e.y);v*=pi===e.o?PISA[0]:pi===1-e.o?PISA[1]:1;
 if(!e.p||!e.p.length||(e.pt=(e.pt||0)-dt)<0){e.p=path(e);e.pt=1.2}
 if(!e.p||!e.p.length)return;const g=e.p[0],dx=g[0]-e.x,dy=g[1]-e.y,d=Math.hypot(dx,dy);if(d<.12){e.p.shift();return}
 const b=bAt(e.x+dx/d*.6,e.y+dy/d*.6);if(b&&b.o!==e.o&&b.k!=='mina'){if(e.cd<=0){e.cd=rate;hurt(b,dmg*e.f);e.kick=.15}return}
 e.x+=dx/d*v*dt;e.y+=dy/d*v*dt}
function fight(e,z,v,dt,dmg,rate){const d=Math.hypot(z.x-e.x,z.y-e.y);if(d>z.r+e.r+.15){/* con un muro en medio lo rodea un rato, en vez de quedarse yendo y viniendo */if(e.rod>0){e.rod-=dt;return false}const nx=e.x+(z.x-e.x)/d*v*dt,ny=e.y+(z.y-e.y)/d*v*dt;if(!e.fly&&own(nx,ny)===2){e.rod=1.3;return false}e.x=nx;e.y=ny}else if(e.cd<=0){e.cd=rate;hurt(z,dmg*e.f);e.kick=.15}return true}
function beam(e){const dx=e.aim,dy=e.aim?0:dirY(e.o);let q=.75,n=9;for(;n>0;q+=.5){const x=e.x+dx*q,y=e.y+dy*q,w=own(x,y);if(w<0||w===2)break;const b=bAt(x,y);if(b&&b.o!==e.o&&b.lz!==e.t){b.lz=e.t;hurt(b,45*e.f);n-=3}for(const j of[-.25,.25])if(flip(x+(dx?0:j),y+(dx?j:0),e.o))n-=1/SS}
 const x2=e.x+dx*q,y2=e.y+dy*q;for(const z of G.en)if(z.o!==e.o&&!z.b&&!z.dead){const u=(z.x-e.x)*dx+(z.y-e.y)*dy,l=Math.abs((z.x-e.x)*dy)+Math.abs((z.y-e.y)*dx);if(u>0&&u<q&&l<.5+z.r)hurt(z,46*e.f)}
 G.fx.push({beam:1,x:e.x,y:e.y,x2,y2,l:.3,o:e.o});ev('laser')}
/* rayo en cualquier dirección: pinta hasta n casillas y daña lo que cruza */
function ray3(e,a,L,n,d){const dx=Math.cos(a),dy=Math.sin(a);let q=.8;for(;q<L;q+=.4){const x=e.x+dx*q,y=e.y+dy*q,w=own(x,y);if(w<0||w===2)break;const b=bAt(x,y);if(b&&b.o!==e.o){hurt(b,d*e.f*1.2);q+=.3;break}if(w===1-e.o&&(n-=blot(x,y,.42,e.o))<=0)break}
 for(const z of G.en)if(z.o!==e.o&&!z.b&&!z.dead){const u=(z.x-e.x)*dx+(z.y-e.y)*dy,l=Math.abs((z.x-e.x)*dy-(z.y-e.y)*dx);if(u>0&&u<q+.4&&l<.35+z.r)hurt(z,d*e.f)}
 return[e.x+dx*q,e.y+dy*q]}
function ent(e,dt){
 e.t+=dt;e.hit-=dt;if(e.born>0){e.born-=dt;if(e.born<=0)e.caido=0;if(e.born<=0&&!e.fly){splat(e.x,e.y,e.o,7,4);G.fx.push({ring:1,x:e.x,y:e.y,r:e.r*1.7,l:.22,o:e.o});if(e.k!=='brocha'&&e.k!=='hueso')ev('land')}return}
 if(e.frz>0){e.frz-=dt;return}
 if(e.b&&!e.perm){e.life-=dt;if(e.life<=0){e.dead=1;if(e.k==='traca'){const rt=e.br?4.9:3.9,q=blot(e.x,e.y,rt,e.o);if(q>=8)ev('big',e.o);area(e.x,e.y,rt-.3,105*e.f,e.o);splat(e.x,e.y,e.o,40,10);for(const z of[1.6,3.2])G.fx.push({ring:1,x:e.x,y:e.y,r:z+.6,l:.4,o:e.o});G.shake=.32;ev('boom');return}if(e.k==='huevo'){const f=add('fenix',e.x,e.y,e.o,{q:e.q,f:e.gf||1,...UN.fenix,re:e.gr||1,br:e.br});f.hp*=.55;G.fx.push({ring:1,x:e.x,y:e.y,r:2,l:.4,o:e.o});ev('renace')}splat(e.x,e.y,e.o,8);return}}
 const f=dirY(e.o)*Math.PI/2,am=e.aim||0;e.cd-=dt*(e.rap||1)*(e.br?e.b?1.35:e.k==='dragon'?1.8:1:1);e.kick=Math.max(0,(e.kick||0)-dt);
 switch(e.k){
 case'canon':e.a=f+(am?am*.95:0)+Math.sin(e.t*1.15)*(am?.42:.95);if(e.cd<=0){e.cd=.25;bola(e,e.a,6.6,{d:4.2,r:.3});e.kick=.1;if((e.nb=(e.nb||0)+1)%3===0)ev('shot')}break;
 case'rociador':e.a+=dt*1.5;if(e.cd<=0){e.cd=.43;e.nb=(e.nb||0)+1;for(let j=0;j<4;j++)bola(e,e.a+j*TAU/4,7,{d:2.4,r:.2,air:1});if(e.nb%2)ev('tick')}break;
 case'portal':break;
 case'traca':if(e.cd<=0){e.cd=e.life<3?.33:1;e.kick=.15;ev('mecha')}break;
 case'laser':{const ta=am?(am>0?0:Math.PI):f;e.a+=Math.atan2(Math.sin(ta-e.a),Math.cos(ta-e.a))*Math.min(1,dt*10);if(e.cd<=0){e.cd=1.7;if(e.go){beam(e);if(e.evo)enlaza(e)}e.go=1}break}
 case'ballesta':{const z=(e.aim===2?null:near(e,9,z=>z.fly))||(e.aim===1?null:near(e,6,z=>z.k!=='mina'&&!(e.aim===2&&z.fly)));const ta=z?Math.atan2(z.y-e.y,z.x-e.x):f+Math.sin(e.t*.5)*.4;e.a+=Math.atan2(Math.sin(ta-e.a),Math.cos(ta-e.a))*Math.min(1,dt*9);if(e.cd<=0){e.cd=1.1;const v=z&&z.fly;shoot(e,v?guia(e,z,13):z?ta:e.a,13,{p:1,d:v?26:17,air:1,bolt:1,alto:v?1:0});ev('tick')}break}
 case'surtidor':if(e.cd<=0){e.cd=4.5;const p=G.pl[e.q];p.m=Math.min(10,p.m+1);e.kick=.15;G.fx.push({plus:1,x:e.x,y:e.y,l:.8,o:e.o});ev('mana')}break;
 case'tesla':if(e.cd<=0){const zs=G.en.filter(z=>z.o!==e.o&&!z.dead&&z.k!=='mina'&&Math.hypot(z.x-e.x,z.y-e.y)<3+z.r).slice(0,3);let q=0;
   for(let j=0;j<14&&q<2;j++){const a=rnd(0,TAU),d=rnd(1,2.9),X=e.x+Math.cos(a)*d,Y=e.y+Math.sin(a)*d;if(own(X,Y)===1-e.o&&blot(X,Y,.52,e.o)){q++;if(!zs.length)G.fx.push({zap:1,x:e.x,y:e.y,x2:X,y2:Y,l:.2,o:e.o})}}
   for(const z of zs){hurt(z,14*e.f);G.fx.push({zap:1,x:e.x,y:e.y,x2:z.x,y2:z.y,l:.3,o:e.o})}if(zs.length||q){e.cd=1.15;ev('zap')}else e.cd=.2}break;
 case'colmena':if(e.cd<=0){e.cd=6;add('brocha',e.x,clamp(e.y+dirY(e.o)*.9,.4,R-.4),e.o,{q:e.q,f:e.f,...UN.brocha});e.kick=.15;ev('put')}break;
 case'mortero':if(e.cd<=0){const L=blancos(e),z=e.mk&&L.find(z=>z.i===e.mk)||L[0],q=z?[z.x,z.y]:seek(e,5);if(q){e.cd=3.3;e.kick=.15;e.a=Math.atan2(q[1]-e.y,q[0]-e.x);G.sp.push({k:'bomba',ok:'mortero',o:e.o,q:e.q,f:.45*e.f,rr:1.45,x:q[0]+rnd(-.4,.4),y:q[1]+rnd(-.4,.4),t:1.1});ev('shot')}else e.cd=.4}break;
 case'gelatina':{walk(e,1.1,dt,11,.7);const q=blot(e.x,e.y,.85,e.o);e.hp-=q*1.7+1.4*dt;e.tr=(e.tr||0)+q;if(e.tr>=4.5&&(e.nh||0)<(e.br?7:4)){e.tr=0;e.nh=(e.nh||0)+1;e.kick=.15;gelita(e,rnd(0,TAU));splat(e.x,e.y,e.o,9,4);ev('land')}if(e.hp<=0)hurt(e,1,1);break}
 case'gelita':{walk(e,1.75,dt,5,.6);e.hp-=blot(e.x,e.y,.52,e.o)*2.1+1.1*dt;if(e.hp<=0)hurt(e,1,1);break}
 case'caracol':{e.hp-=1.6*dt;walk(e,.95,dt,8,.8);e.hp-=blot(e.x,e.y,e.br?1.5:.98,e.o)*(e.br?1.15:1.7);if(e.hp<=0)hurt(e,1,1);break}
 case'sierra':{e.hp-=5*dt;const n=blot(e.x,e.y,1.05,e.o);e.hp-=n*1.7;for(const z of G.en)if(z.o!==e.o&&!z.dead&&!z.fly&&z.k!=='mina'&&Math.hypot(z.x-e.x,z.y-e.y)<z.r+.7){hurt(z,210*dt*e.f);e.hp-=16*dt}
   e.y+=dirY(e.o)*4.6*dt;if(e.hp<=0||e.y<.3||e.y>R-.3||own(e.x,e.y+dirY(e.o)*.5)===2){e.dead=1;blot(e.x,e.y,1.3,e.o);splat(e.x,e.y,e.o,14)}break}
 case'prisma':e.a+=dt*.55;if(e.cd<=0){e.cd=2.3;if(e.go)for(let j=0;j<3;j++){const[x2,y2]=ray3(e,e.a+j*TAU/3,7,3,22);G.fx.push({beam:1,x:e.x,y:e.y,x2,y2,l:.34,o:e.o,pr:j+1})}if(e.go)ev('prisma');e.go=1;e.kick=.15}break;
 case'huevo':break;
 case'mina':if(near(e,1.15,z=>!z.fly&&!z.b))boom(e);break;
 case'hueso':case'brocha':{const z=near(e,2.2,z=>!z.fly&&z.k!=='muro'&&z.k!=='mina');if(!z||!fight(e,z,2.1,dt,7,.5))walk(e,2.1,dt,7,.5);const n=blot(e.x,e.y,.5,e.o);if(n){if(Math.random()<.4)splat(e.x,e.y,e.o,2,2);hurt(e,3.4*n,1)}break}
 /* bucea hasta el borde (no gasta y no le dan), salta, muerde y vuelve abajo. Solo se le puede dar mientras está fuera */
 case'tiburon':{if(e.sf>0){e.sf-=dt;if(e.sf<=0){e.p=null;if(e.hp<=0)hurt(e,1,1)}break}
   const z=near(e,2.1,z=>!z.fly&&z.k!=='mina'),m=near(e,.95,z=>z.k==='mina');if(m)hurt(m,99);if(!z&&own(e.x,e.y)===e.o){walk(e,2.9,dt,0,9);const g=e.p?.[0];if(g&&Math.hypot(g[0]-e.x,g[1]-e.y)>.05)e.a=Math.atan2(g[1]-e.y,g[0]-e.x)}
   if(e.cd<=0&&(z||own(e.x,e.y)!==e.o||own(e.x+Math.cos(e.a)*.7,e.y+Math.sin(e.a)*.7)===1-e.o)){e.cd=1.9;e.sf=1;e.kick=.15;const rm=e.br?2.35:1.75,X=clamp(e.x+Math.cos(e.a)*.7,.5,C-.5),Y=clamp(e.y+Math.sin(e.a)*.7,.5,R-.5);if(z)e.a=Math.atan2(z.y-e.y,z.x-e.x);if(own(X,Y)!==2){e.x=X;e.y=Y}
    blot(e.x,e.y,rm,e.o);area(e.x,e.y,rm,44*e.f,e.o,0);splat(e.x,e.y,e.o,20,7);G.fx.push({ring:1,x:e.x,y:e.y,r:rm+.3,l:.3,o:e.o});ev('ola');e.hp-=15}break}
 case'pulpo':{const z=near(e,3.4,z=>z.k!=='muro'&&z.k!=='mina');if(e.cd<=0&&(z||own(e.x,e.y+dirY(e.o)*2.5)===1-e.o||e.ha>2.5)){e.cd=2.2;e.ha=0;e.kick=.15;const N=e.br?12:8,a0=rnd(0,TAU);for(let j=0;j<N;j++)bola(e,a0+j*TAU/N,5.2,{d:7,r:.36,air:1});blot(e.x,e.y,1.15,e.o);ev('hechizo')}e.ha=(e.ha||0)+dt;
   if(!z||Math.hypot(z.x-e.x,z.y-e.y)>2.2)walk(e,.92,dt,9,.8);e.hp-=blot(e.x,e.y,.8,e.o)*2.1+1.5*dt;if(e.hp<=0)hurt(e,1,1);break}
 case'arquera':case'maga':{const mg=e.k==='maga',z=mg?near(e,5.4,z=>z.k!=='mina'&&z.k!=='muro')||null:near(e,6.5,z=>z.fly)||near(e,3.8,z=>z.k!=='mina'&&z.k!=='muro');
   if(z)e.a=Math.atan2(z.y-e.y,z.x-e.x);
   if(mg){if(e.cd<=0&&(z||own(e.x,e.y+dirY(e.o)*3)===1-e.o)){e.cd=1.65;e.kick=.15;const a=z?e.a:dirY(e.o)*Math.PI/2;for(const j of e.br?[-.5,-.25,0,.25,.5]:[-.3,0,.3])bola(e,a+j,6.4,{d:8,r:.42,air:1});ev('hechizo')}}
   else if(z&&e.cd<=0){e.cd=1.05;e.kick=.15;const v=z.fly;shoot(e,v?guia(e,z,13):e.a,13,{p:1,d:v?17:11,air:1,bolt:1,alto:v?1:0});ev('tick')}
   if(!z||mg&&Math.hypot(z.x-e.x,z.y-e.y)>4.2)walk(e,mg?1.15:1.45,dt,5,.8);const n=blot(e.x,e.y,.5,e.o);if(n)hurt(e,n*(mg?3:3.6),1);break}
 case'gigante':{const z=near(e,2.6,z=>z.b&&z.k!=='mina');if(!z||!fight(e,z,.95,dt,34,.9))walk(e,.95,dt,34,.9);const n=blot(e.x,e.y,1.3,e.o);if(n)e.hp-=n*2.6;e.hp-=3*dt;if(e.hp<=0)hurt(e,1,1);break}
 case'rodillo':{const y=e.y+dirY(e.o)*.75;let stop=false;for(const z of G.en)if(z.o!==e.o&&!z.dead&&!z.fly&&z.k!=='mina'&&Math.abs(z.x-e.x)<(e.br?2.3:1.3)+z.r*.5&&Math.abs(z.y-y)<z.r+.25){hurt(z,54*dt*e.f);e.hp-=7*dt;if(z.b)stop=true}
   if(!stop)e.y+=dirY(e.o)*1.75*dt;const fr=franja(e.x,y,e.br?5:3,.5,e.o);if(e.evo)e.tr=(e.tr||0)+fr;e.hp-=fr*(e.br?1.45:2.1);if(e.hp<=0||e.y<.3||e.y>R-.3||own(e.x,e.y+dirY(e.o)*.5)===2){e.dead=1;blot(e.x,e.y,1.6+(e.evo?Math.min(1.9,(e.tr||0)/22):0),e.o);if(e.evo){area(e.x,e.y,2.4,50*e.f,e.o,0);G.shake=.25;G.fx.push({ring:1,x:e.x,y:e.y,r:3,l:.4,o:e.o});ev('boom')}splat(e.x,e.y,e.o,16)}break}
 case'peonza':{e.hp-=3.5*dt;if(e.evo&&(e.ev2=(e.ev2||0)+dt)>2){e.evo=0;const h=e.hp*.6;e.hp=h;const z=add('peonza',e.x,e.y,e.o,{q:e.q,f:1,...UN.peonza,born:0,vx:-e.vx,vy:e.vy,br:1});z.f=e.f;z.hp=h;z.max=e.max;splat(e.x,e.y,e.o,14,6);G.fx.push({ring:1,x:e.x,y:e.y,r:1.8,l:.3,o:e.o})}const nx=e.x+e.vx*dt,ny=e.y+e.vy*dt,b=bAt(nx,ny);if(b&&b.o!==e.o&&b.k!=='mina'){hurt(b,18*e.f);e.hp-=3;if((b.x|0)!==(e.x|0))e.vx*=-1;else e.vy*=-1;break}
   if(nx<.4||nx>C-.4||own(nx,e.y)===2)e.vx*=-1;else e.x=nx;if(ny<.4||ny>R-.4||own(e.x,ny)===2)e.vy*=-1;else e.y=ny;
   if(own(e.x,e.y)===e.o&&(e.v=(e.v||0)+dt)>.9&&(e.y-R/2)*dirY(e.o)<0){e.vy=Math.abs(e.vy)*dirY(e.o);e.v=0}
   e.hp-=blot(e.x,e.y,.75,e.o)*.9;const z=near(e,1,z=>!z.b&&!z.fly);if(z&&e.cd<=0){e.cd=.25;hurt(z,9*e.f)}if(e.hp<=0)hurt(e,1,1);break}
 /* persigue unidades y defensas, también las que vuelan, y les escupe una bola que nunca falla. No apunta a casillas: solo mancha donde da */
 case'dragon':{if(e.evo&&(e.v=(e.v||0)-dt)<0){e.v=.3;blot(e.x,e.y,.7,e.o)}const z=near(e,99,z=>z.k!=='mina'&&z.k!=='muro'),d=z?Math.hypot(z.x-e.x,z.y-e.y):0;
   if(!z&&(!e.g||Math.hypot(e.g[0]-e.x,e.g[1]-e.y)<1.3||(e.gt-=dt)<0)){e.g=seek(e,3.2);e.gt=2.5}
   const m=z?[z.x,z.y]:e.g;if(m){const ta=Math.atan2(m[1]-e.y,m[0]-e.x);e.a+=clamp(Math.atan2(Math.sin(ta-e.a),Math.cos(ta-e.a)),-4*dt,4*dt)}
   if(!z||d>4.2){e.x=clamp(e.x+Math.cos(e.a)*1.6*dt,.6,C-.6);e.y=clamp(e.y+Math.sin(e.a)*1.6*dt,.6,R-.6)}
   if(z&&d<5.2&&e.cd<=0){e.cd=1.4;e.kick=.15;shoot(e,Math.atan2(z.y-e.y,z.x-e.x),8.5,{p:1,d:DRG,alto:1,z:z.i,gx:z.x,gy:z.y});const s=G.sh[G.sh.length-1];/* sale de la boca, no de la nuca */const m=Math.min(1.9,Math.max(.4,d-.7));s.x=e.x+Math.cos(e.a)*m;s.y=e.y+Math.sin(e.a)*m;ev('shot')}break}
 case'fenix':{if(!e.g||Math.hypot(e.g[0]-e.x,e.g[1]-e.y)<.9||(e.gt-=dt)<0){e.g=seek(e,2.4);e.gt=2}
   if(e.g){const ta=Math.atan2(e.g[1]-e.y,e.g[0]-e.x);e.a+=clamp(Math.atan2(Math.sin(ta-e.a),Math.cos(ta-e.a)),-3.2*dt,3.2*dt)}
   e.x=clamp(e.x+Math.cos(e.a)*2.1*dt,.5,C-.5);e.y=clamp(e.y+Math.sin(e.a)*2.1*dt,.5,R-.5);
   if(e.cd<=0){e.cd=.16;blot(e.x,e.y,.58,e.o);area(e.x,e.y,.9,3.1*e.f,e.o);G.fx.push({fire:1,x:e.x-Math.cos(e.a)*.5,y:e.y-Math.sin(e.a)*.5,vx:-Math.cos(e.a)*2+rnd(-1,1),vy:-Math.sin(e.a)*2+rnd(-1,1),l:.32,r:.3,o:e.o})}break}
 case'globo':{e.y+=dirY(e.o)*.8*dt;if(e.cd<=0&&own(e.x,e.y)!==e.o){e.cd=1.15;const rg=e.br?2.1:1.45;blot(e.x,e.y,rg,e.o);area(e.x,e.y,rg-.15,20*e.f,e.o,0);splat(e.x,e.y,e.o,10);ev('shot')}if(e.hp<=0||e.y<.4||e.y>R-.4){e.hp=0;hurt(e,1,1);blot(e.x,e.y,1.6,e.o)}break}
 case'halcon':{const z=near(e,40,z=>z.fly)||near(e,7,z=>z.k!=='muro'&&z.k!=='mina');if(z){e.a=Math.atan2(z.y-e.y,z.x-e.x);fight(e,z,3.3,dt,10,.5)}else{if(!e.g||Math.hypot(e.g[0]-e.x,e.g[1]-e.y)<.5)e.g=seek(e,2);if(e.g){e.a=Math.atan2(e.g[1]-e.y,e.g[0]-e.x);e.x+=Math.cos(e.a)*2.6*dt;e.y+=Math.sin(e.a)*2.6*dt}}
   if((e.v=(e.v||0)-dt)<0){e.v=.55;blot(e.x,e.y,.55,e.o)}if(e.hp<=0)hurt(e,1,1);break}
 }}
/* Poder de cada jefe: avisa dos segundos antes y se repite. Siempre juega arriba (lado 1). */
const POW={pepa:['¡Refuerzos!','Llama a dos soldados gratis'],tuerca:['¡Sobrecarga!','Sus defensas van al doble durante 5 segundos'],nube:['¡Chaparrón!','Descarga pintura en una zona al azar'],apisona:['¡Embestida!','Lanza un rodillo gratis por una columna'],bum:['¡Bombardeo!','Dos bombas pequeñas caen donde marca el suelo'],titi:['¡Cambio de bando!','Se lleva tu unidad más adelantada'],gran:['¡Tinta negra!','Usa el poder de cualquier otro jefe']};
function power(k){if(k==='gran')k=pick(['pepa','tuerca','nube','apisona','bum']);const x=rnd(1.5,C-1.5),yf=q=>{let y=0;while(own(q,y+1.5)===1)y++;return Math.max(.5,y-.5)};
 if(k==='pepa')for(let j=0;j<2;j++){const a=clamp(x+(j-.5)*.8,.4,C-.4);add('brocha',a,yf(a),1,{f:1,...UN.brocha})}
 else if(k==='tuerca')G.rage=5;
 else if(k==='titi'){const z=G.en.filter(e=>!e.o&&!e.b&&!e.dead).sort((a,b)=>a.y-b.y)[0];if(z){z.o=z.q=1;z.i=G.id++;z.a=Math.PI/2;z.g=z.p=null;z._h=undefined;if(z.vy)z.vy=Math.abs(z.vy);splat(z.x,z.y,1,16,6);G.fx.push({ring:1,x:z.x,y:z.y,r:1.8,l:.4,o:1});ev('level')}else add('brocha',x,yf(x),1,{f:1,...UN.brocha})}
 else if(k==='nube'){const y=rnd(R*.45,R-3);for(let j=0;j<6;j++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*3;G.sp.push({k:'gota',o:1,f:1,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,t:.6+j*.14})}}
 else if(k==='apisona'){const e=add('rodillo',x,yf(x),1,{f:1,...UN.rodillo});e.hp*=.3}
 else for(let j=0;j<2;j++)G.sp.push({k:'bomba',o:1,f:.6,rr:1.4,x:rnd(1.5,C-1.5),y:rnd(R*.5,R-2),t:1.7+j*.35})}
/* Cintas: arrastran a quien va a pie. Géiseres: cada 9 segundos escupen pintura del color que tengan debajo */
/* El polvorín: un barril en el centro. Cada vez que su recuadro cambia de color se carga un punto, y también cada 9 s si nadie lo mueve.
   A la tercera se enciende la mecha y, al acabar, revienta para quien tenga el recuadro en ese instante. Luego descansa 5 s.
   cg={o dueño (2 nadie), n carga, t segundos con el mismo dueño, f mecha, d descanso} */
const CGX=C/2,CGY=R/2,CGM=3,CGS=9,CGF=1.6,CGR=3.4;
/* Barril final: a falta de 30 segundos cae uno en el centro (si el mapa no trae el suyo y hay sitio). Quien lo tenga rodeado 4 + 4 segundos lo revienta; solo hay uno */
const centroLibre=()=>{if(G.cg||G.boss||G.coop||G.sinB)return false;for(let j=-1;j<1;j++)for(let i=-1;i<1;i++)if(own(CGX+i+.5,CGY+j+.5)===2)return false;return!G.b.some(t=>Math.abs(t.x+.5-CGX)<1.6&&Math.abs(t.y+.5-CGY)<1.6)&&!G.gy.some(g=>Math.abs(g[0]+.5-CGX)<1.6&&Math.abs(g[1]+.5-CGY)<1.6)};
const cgDe=()=>{let a=0,b=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const w=own(CGX-.75+i*.5,CGY-.75+j*.5);if(w===1)b++;else if(w===0)a++}return b>=11?1:a>=11?0:-1};
function polvora(dt){const g=G.cg,q=cgDe();if(q>=0&&q!==g.o){const n=g.o<2&&!g.fin;g.o=q;g.t=0;if(g.fin)g.n=1;if(n&&g.d<=0&&!(g.f>0)&&g.n<CGM){g.n++;ev('mana')}}
 if(g.d>0){if((g.d-=dt)<=0&&g.fin){area(CGX,CGY,1.1,45,0);area(CGX,CGY,1.1,45,1);G.fx.push({ring:1,x:CGX,y:CGY,r:1.6,l:.35,o:2});G.shake=.22;ev('land')}return}if(g.f>0){if((g.f-=dt)>0)return;const o=g.o;DE=o;DK='polvorin';const n=blot(CGX,CGY,CGR,o);area(CGX,CGY,CGR-.3,42,o);splat(CGX,CGY,o,44,10);for(const r of[1.8,CGR])G.fx.push({ring:1,x:CGX,y:CGY,r,l:.45,o});G.shake=.3;ev('boom');if(n>=8)ev('big',o);if(g.fin){G.cg=null;return}g.n=0;g.t=0;g.d=5;return}
 if(g.o<2&&g.n<CGM&&(g.t+=dt)>=(g.fin?4:CGS)){g.t=0;g.n++;ev('mana')}if(g.n>=CGM&&g.o<2){g.f=CGF;ev('mecha')}}
const CINTA=1.5,GEI=9;
function geiseres(dt){if(Math.floor((G.ck||0)/GEI)<=Math.floor(((G.ck||0)-dt)/GEI)||G.ck<GEI)return;for(const[x,y]of G.gy){const o=own(x+.5,y+.5);if(o!==0&&o!==1)continue;DE=o;DK='geiser';const n=blot(x+.5,y+.5,2.3,o);area(x+.5,y+.5,1.8,26,o,0);splat(x+.5,y+.5,o,26,7);G.fx.push({ring:1,x:x+.5,y:y+.5,r:2.2,l:.35,o});if(n)ev('boom')}}
/* Reglas de evento y torre que se repiten. oleada: dos soldados gratis por bando · marea: le cae pintura a favor a quien va perdiendo */
function regla(){if(G.mod==='oleada'){G.rt=9;const x=rnd(1.5,C-1.5);for(const o of[0,1])for(const j of[-.5,.5]){const X=clamp(o?C-x+j:x+j,.4,C-.4);let y=o?.5:R-.5;while(y>.4&&y<R-.4&&own(X,y+dirY(o))===o)y+=dirY(o);if(own(X,y)===o)add('brocha',X,y,o,{f:1,...UN.brocha})}return}
 G.rt=11;const o=G.n[0]<=G.n[1]?0:1,x=rnd(2.5,C-2.5),y=o?rnd(R*.45,R-4):rnd(4,R*.55);for(let j=0;j<11;j++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*3;G.sp.push({k:'gota',o,q:o,f:1,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,t:.5+j*.11})}}
const wells=o=>G.w.reduce((s,[x,y])=>s+(own(x,y)===o?1:0),0);
function fxStep(dt){if(MEN){G.fx.length=0;return}G.shake=Math.max(0,G.shake-dt);for(const f of G.fx){f.l-=dt;if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt}}G.fx=G.fx.filter(f=>f.l>0);for(let i=0;i<G.fl.length;i++)if(G.fl[i]<9)G.fl[i]+=dt}
/* las tropas de a pie del mismo bando se hacen sitio: se empujan un poco hasta no pisarse */
function aparta(dt){const L=G.en.filter(e=>!e.b&&!e.fly&&!e.dead&&!(e.born>0)&&!(e.frz>0)),v=1.7*dt,CH={brocha:.13,hueso:.13,gelita:.08};for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.o!==b.o)continue;const q=a.r+b.r+.16+(CH[a.k]||0)+(CH[b.k]||0);let dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>=q||Math.abs(dy)>=q)continue;let d=Math.hypot(dx,dy);if(d>=q)continue;if(d<.02){dx=i&1?1:-1;dy=.2;d=1}const m=Math.min(v,(q-d)/2)/d;for(const[e,s]of[[a,-m],[b,m]]){const x=e.x+dx*s,y=e.y+dy*s;if(x>.4&&x<C-.4&&y>.4&&y<R-.4&&own(x,y)!==2&&!bAt(x,y)){e.x=x;e.y=y}}}}
/* Bolas de pintura: vuelan bajas, rebotan en bandas y piedra, cruzan tu color sin gastarse y estallan en la primera casilla rival.
   Un portal tuyo las duplica una vez. h y vh son la altura del bote (solo se ve, no cambia la regla). */
const TOPE_B=110;
function bola(e,a,v,p){if(G.mod==='bolas')p={...p,r:p.r*1.55};const m=G.sh;let n=0;for(const s of m)if(s.b&&s.o===e.o&&!s.dead)n++;if(n>=TOPE_B)m.find(s=>s.b&&s.o===e.o&&!s.dead).dead=1;m.push({t:0,b:1,ok:e.k,o:e.o,q:e.q,x:e.x+Math.cos(a)*.75,y:e.y+Math.sin(a)*.75,vx:Math.cos(a)*v,vy:Math.sin(a)*v,...p,d:p.d*e.f})}
const muroP=(x,y)=>{const w=own(x,y);return w<0||w===2};
function rueda(s,dt,por){const px=s.x,py=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(muroP(s.x,s.y)){const hx=muroP(s.x,py),hy=muroP(px,s.y);if(hx||!hy)s.vx*=-1;if(hy||!hx)s.vy*=-1;s.x=clamp(px,.02,C-.02);s.y=clamp(py,.02,R-.02);s.rb=(s.rb||0)+1;s.sq=.09;ev('bote',s.o);if(muroP(s.x,s.y)){s.dead=1;return}if(Math.abs(s.vy)<.7)s.vy=(s.vy<0?-1:1)*.9}
 if(s.sq>0)s.sq-=dt;if(s.t>(s.air?6.5:8)){s.dead=1;splat(s.x,s.y,s.o,2,1.5);return}
 if(!s.du)for(const e of por)if(e.o===s.o&&!e.dead&&e.born<=0&&(e.aim?Math.abs(e.y-s.y)<1.4&&(px-e.x)*(s.x-e.x)<=0&&px!==s.x:Math.abs(e.x-s.x)<1.4&&(py-e.y)*(s.y-e.y)<=0&&py!==s.y)){s.du=1;const a=Math.atan2(s.vy,s.vx),v=Math.hypot(s.vx,s.vy);s.vx=Math.cos(a+.2)*v;s.vy=Math.sin(a+.2)*v;G.sh.push({...s,vx:Math.cos(a-.2)*v,vy:Math.sin(a-.2)*v});e.kick=.12;ev('dobla');break}
 for(const e of G.en)if(e.o!==s.o&&!e.dead&&(!e.fly||s.air)&&Math.abs(e.x-s.x)<e.r+.15&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+.14){hurt(e,s.d);s.dead=1;splat(s.x,s.y,s.o,3,3);return}
 if(own(s.x,s.y)===1-s.o){const n=blot(s.x,s.y,s.r,s.o)||flip(s.x,s.y,s.o);s.dead=1;splat(s.x,s.y,s.o,3,2.6);if(!MEN&&G.fx.length<150)G.fx.push({cho:1,x:s.x,y:s.y,l:.05,o:s.o});if(n)ev('hit',1)}}
const muerto=e=>e.dead,vivo=e=>!e.dead;
function sim(dt){
 if(G.over!==null)return;
 if(G.pre>0){const a=Math.ceil(G.pre);G.pre-=dt;if(G.pre<=0)ev('go');else if(Math.ceil(G.pre)!==a)ev('count');return}
 G.el=(G.el||0)+dt;
 const s0=Math.ceil(G.left);G.left-=dt;if(s0<=10&&s0>0&&Math.ceil(G.left)!==s0)ev('last',Math.ceil(G.left));if(!G.dbl&&G.left<=30){G.dbl=true;ev('double');if(!MEN&&centroLibre()){G.cg={o:2,n:1,t:0,f:0,d:1.3,fin:1};ev('barril')}}
 /* prórroga: si acaban casi iguales, un rato más, una sola vez */
 if(G.left<=0&&!G.ext&&!MEN&&Math.abs(G.n[0]-G.n[1])<G.N*.05){G.ext=1;G.left=EXTRA;ev('extra')}
 G.ck+=dt;if(G.caos&&!MEN)caosPaso(dt);bastiones(dt,true);if(!MEN)cercos(dt,true);
 /* con dos cerebros o menos cada uno va por su cuenta; con más, solo uno hace cuentas en cada paso y se turnan */
 const nq=G.pl.length;let toca=-1;if(nq>2)for(let j=1;j<=nq&&toca<0;j++){const q=((G.vez||0)+j)%nq,p=G.pl[q];if(p.ai&&(JOB[q]||p.th<=dt))toca=G.vez=q}
 G.pl.forEach((p,q)=>{const o=lado(q),ap=G.n[o]<G.N*.35;if(ap&&!p.ap&&q<2)ev('apuro',o);p.ap=ap;p.m=Math.min(10,p.m+dt*p.mr*(1+.15*wells(o)+(ap?.25:0))/(G.dbl?.95:1.75));if(!p.ai)return;if(nq>2&&q!==toca){if(!JOB[q])p.th-=dt;return}if(JOB[q])job(q);else if((p.th-=dt)<=0){p.th=rnd(.6,1.4)*p.ai.w;think(q,p.ai)}});
 if(G.mod==='mana')G.dbl=true;if((G.mod==='oleada'||G.mod==='marea')&&(G.rt-=dt)<=0)regla();if(G.mod==='tormenta'&&(G.rt-=dt)<=0){G.rt=9;const x=rnd(2,C-2),y=rnd(1.5,R/2-1);for(let j=0;j<7;j++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*2.4,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;G.sp.push({k:'gota',o:0,q:G.pl[2]?j%2*2:0,f:1,x:u,y:v,t:.6+j*.13},{k:'gota',o:1,q:1,f:1,x:C-u,y:R-v,t:.6+j*.13})}}
 if(G.boss){const b0=G.bt;G.bt-=dt;if(b0>2&&G.bt<=2)ev('boss',POW[G.boss][0]);if(G.bt<=0){G.bt=G.boss==='tuerca'||G.boss==='nube'?22:27;power(G.boss)}G.rage=Math.max(0,G.rage-dt)}
 if(G.cg)polvora(dt);if(G.gy.length)geiseres(dt);if(G.cm)for(const e of G.en)if(!e.b&&!e.fly&&!e.dead&&!(e.born>0)){const f=enCinta(e.x,e.y);if(f){const x=e.x+f[0]*CINTA*dt,y=e.y+f[1]*CINTA*dt;if(x>.4&&x<C-.4&&y>.4&&y<R-.4&&own(x,y)!==2){e.x=x;e.y=y;e.p=null}}}
 for(const e of[...G.en])if(!e.dead){DE=e.q;DK=e.k;if(e.moj>0)e.moj-=dt;ent(e,dt);if(G.mod==='prisa'&&!e.b&&!e.dead)ent(e,dt*.6);if(G.rage>0&&e.o&&e.b&&!e.dead){e.life+=dt;ent(e,dt)}}
 aparta(dt);
 for(const e of G.en)if(e.fly){if(e._lx!==undefined){e._vx=(e.x-e._lx)/dt;e._vy=(e.y-e._ly)/dt}e._lx=e.x;e._ly=e.y}
 const por=G.en.filter(e=>e.k==='portal');for(const s of G.sh){s.t+=dt;if(s.dead)continue;DE=s.q;DK=s.ok;if(s.b){rueda(s,dt,por);continue}s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.z!==undefined){const h=G.en.find(e=>e.i===s.z&&!e.dead);if(h){s.gx=h.x;s.gy=h.y}const dx=s.gx-s.x,dy=s.gy-s.y,q=Math.hypot(dx,dy);if(q<.4||s.t>2.5){s.x=s.gx;s.y=s.gy;s.dead=1;if(h)hurt(h,s.d);cuadro(s.x,s.y,s.o);splat(s.x,s.y,s.o,10,4);G.fx.push({ring:1,x:s.x,y:s.y,r:1.1,l:.25,o:s.o});ev('hit')}else{s.vx=dx/q*8.5;s.vy=dy/q*8.5}continue}
  if(s.alto){let h=null;for(const e of G.en)if(e.fly&&e.o!==s.o&&!e.dead&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+.3){h=e;break}if(h){hurt(h,s.d);splat(s.x,s.y,s.o,4,3);ev('hit',1);s.dead=1}else if(s.t>.95)s.dead=1;continue}
  const w=own(s.x,s.y);if(w<0){s.dead=1;continue}if(w===2){s.dead=1;splat(s.x,s.y,s.o,3,2);continue}
  let h=null;for(const e of G.en)if(e.o!==s.o&&Math.abs(e.x-s.x)<e.r+.15&&!e.dead&&(!e.fly||s.air)&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+.15){h=e;break}
  if(h){hurt(h,s.d);s.dead=1;if(s.s)blot(s.x,s.y,s.s,s.o);splat(s.x,s.y,s.o,4,3);continue}
  if(w===1-s.o){if(s.s){blot(s.x,s.y,s.s,s.o);area(s.x,s.y,s.s,s.d*.5,s.o,0);splat(s.x,s.y,s.o,11,5);G.fx.push({ring:1,x:s.x,y:s.y,r:1.15,l:.25,o:s.o});ev('hit');s.dead=1}else if(blot(s.x,s.y,.45,s.o)&&--s.p<=0){s.dead=1;splat(s.x,s.y,s.o,2,2)}}}
 for(const s of G.sp){s.t-=dt;if(s.t<=0){s.dead=1;DE=s.q??s.o;DK=s.ok||s.k;
  if(s.k==='bomba'){if(s.evo)G.sp.push({k:'bomba',ok:'bomba',o:s.o,q:s.q,f:.6*s.f,rr:2.4,x:s.x,y:s.y,t:1});const q=blot(s.x,s.y,s.rr||1.95,s.o);if(q>=8)ev('big',s.o);area(s.x,s.y,s.rr||1.9,54*s.f,s.o);splat(s.x,s.y,s.o,30,8);G.fx.push({ring:1,x:s.x,y:s.y,r:2.6,l:.35,o:s.o});G.shake=.25;ev('boom')}
  else if(s.k==='ola'){franja(s.x,s.y,5,1,s.o);for(let i=-2;i<=2;i++)if(Math.random()<.5)splat(s.x+i,s.y,s.o,2,4);for(const e of G.en)if(e.o!==s.o&&!e.dead&&!e.fly&&Math.abs(e.x-s.x)<2.6+e.r*.5&&Math.abs(e.y-s.y)<.55+e.r*.5){hurt(e,16*s.f);if(!e.b&&!e.dead)e.y=clamp(e.y+dirY(s.o)*.7,.4,R-.4)}ev('ola')}
  else if(s.k==='gota'){blot(s.x,s.y,.85,s.o);area(s.x,s.y,.8,12*s.f,s.o);splat(s.x,s.y,s.o,5)}
  else if(s.k==='remolino'){const R0=s.lar?4:3.2;for(const e of G.en)if(e.o!==s.o&&!e.dead&&!e.b&&!e.fly&&Math.hypot(e.x-s.x,e.y-s.y)<R0+e.r){e.x+=(s.x-e.x)*.8;e.y=clamp(e.y+(s.y-e.y)*.8,.4,R-.4);hurt(e,43*s.f)}blot(s.x,s.y,s.lar?2.7:2.25,s.o);for(let i=0;i<10;i++)splat(s.x+Math.cos(i*1.3)*(.5+i*.25),s.y+Math.sin(i*1.3)*(.5+i*.25),s.o,3);for(const r of[3.2,2,1])G.fx.push({ring:1,x:s.x,y:s.y,r,l:.45,o:s.o});G.shake=.18;ev('ola')}
   else if(s.k==='refresco'){const R0=s.lar?3.4:2.6;for(const e of G.en)if(e.o===s.o&&!e.dead&&e.k!=='mina'&&Math.hypot(e.x-s.x,e.y-s.y)<R0+e.r){e.hp=Math.min(e.max,e.hp+e.max*.8*s.f);e.frz=0;G.fx.push({ring:1,x:e.x,y:e.y,r:e.r+.5,l:.6,o:s.o})}blot(s.x,s.y,1.85,s.o);G.fx.push({ring:1,x:s.x,y:s.y,r:R0,l:.5,o:s.o});ev('pop')}
   else{for(const e of G.en)if(e.o!==s.o&&!e.dead&&Math.hypot(e.x-s.x,e.y-s.y)<2.8+e.r){e.frz=s.lar?9:5;hurt(e,35*s.f)}G.fx.push({ring:1,x:s.x,y:s.y,r:2.9,l:.5,o:2});ev('ice')}}}
 fxStep(dt);for(const k of['en','sh','sp'])if(G[k].some(muerto))G[k]=G[k].filter(vivo);
 if(G.mod==='zona'){zonaPaso(dt);return}
 const lim=G.N*.9;if(G.left<=0||G.n[0]>=lim||G.n[1]>=lim)G.over=G.n[0]===G.n[1]?2:G.n[0]>G.n[1]?0:1}

/* Zona dorada: un punto por segundo a quien tenga más de la mitad del círculo del centro */
const ZMETA=30,ZR=2.6;
function zonaPaso(dt){if(MEN){if(G.left<=0)G.over=G.n[0]===G.n[1]?2:G.n[0]>G.n[1]?0:1;return}/* el rival ensaya jugadas en una copia: ahí no se puntúa */G.zp=G.zp||[0,0];G.zt=(G.zt||0)+dt;if(G.zt>=1){G.zt-=1;const n=[0,0];let t=0;for(let y=R/2-ZR;y<R/2+ZR;y+=.5)for(let x=C/2-ZR;x<C/2+ZR;x+=.5){if(Math.hypot(x+.25-C/2,y+.25-R/2)>ZR)continue;const w=own(x+.25,y+.25);if(w===2)continue;t++;if(w>=0)n[w]++}
  const d=n[0]>t*.55?0:n[1]>t*.55?1:2;if(d<2){G.zp[d]++;ev('pop')}G.fx.push({ring:1,x:C/2,y:R/2,r:ZR,l:.9,o:d})}
 const[a,b]=G.zp;if(a>=ZMETA||b>=ZMETA||G.left<=0)G.over=a===b?(G.n[0]===G.n[1]?2:G.n[0]>G.n[1]?0:1):a>b?0:1}

/* ---- Rival automático. Mismo maná y mismas reglas que el jugador: solo cambia lo bien que piensa. ----
   w: segundos entre decisiones · z: ruido · n: opciones que compara · q: nota mínima para jugar · st: cartas favoritas
   r: jugadas que prueba mentalmente unos segundos antes de decidir */
const BRAIN=t=>{t=clamp(t,0,1);return{w:5.6-4.7*Math.pow(t,.55),z:14-13.2*Math.pow(t,.7),n:Math.round(1+23*t*t),q:4.2*Math.sin(t*Math.PI*.72),rea:3.6-1.8*t,r:t<.4?0:Math.round((t-.35)*22)}};
function front(c,o){let y=o?0:R-1;while(own(c+.5,y+.5+dirY(o))===o)y+=dirY(o);return y}
/* ¿hay un rival recién puesto ahí? Una persona no tira el hechizo en el mismo instante */
function recien(yo,k,x,y){const p=G.pl[yo],c=CARDS[k],o=lado(yo);if(c.t!=='h'||k==='refresco')return false;const t=p.ai?.rea??2.5;return G.en.some(e=>e.o!==o&&(G.el||0)-(e.nac??-99)<t&&Math.hypot(e.x-x,e.y-y)<c.s+.8)}
function think(yo,L){const p=G.pl[yo],o=lado(yo);let B=null;const all=[];const foe=G.en.filter(e=>e.o!==o&&e.k!=='mina'),fly=foe.filter(e=>e.fly),gr=foe.filter(e=>!e.b&&!e.fly);
 p.hand.forEach((k,i)=>{const c=CARDS[k];if(c.c>p.m)return;let s=0,x,y;
  if(c.t==='h'){let bv=-1;for(let j=0;j<6+L.n;j++){const e=Math.random()<.45&&foe.length?pick(foe):null,a=e?e.x:rnd(1.5,C-1.5),b=e?e.y:rnd(1.5,R-1.5);let v=0;if(k!=='hielo')for(let q=Math.floor(b-c.s);q<=b+c.s;q++)for(let w=Math.floor(a-c.s);w<=a+c.s;w++)if(own(w+.5,q+.5)===1-o&&Math.hypot(w+.5-a,q+.5-b)<=(k==='remolino'?2.1:c.s))v+=k==='bomba'?.33:k==='ola'?.26:.17;for(const z of foe)if((k!=='remolino'||!z.b&&!z.fly)&&Math.hypot(z.x-a,z.y-b)<c.s)v+=k==='hielo'?(z.k==='brocha'||z.k==='muro'?.8:2.8):(z.k==='brocha'||z.k==='muro'?.7:1.8)*(k==='bomba'&&z.frz>1&&!G.sinR?1.6:1);if(G.mod==='zona')v+=Math.max(0,4-Math.hypot(a-C/2,b-R/2))*.3;if(k==='refresco'){v=0;for(const z of G.en)if(z.o===o&&!z.dead&&z.k!=='mina'&&Math.hypot(z.x-a,z.y-b)<c.s)v+=(1-z.hp/z.max)*(z.k==='brocha'||z.k==='hueso'?1.5:6)}/* que no tire el hechizo donde acaba de caer el del compañero */if(G.coop&&G.sp.some(z=>z.o===o&&z.q!==yo&&Math.hypot(z.x-a,z.y-b)<c.s))v*=.25;for(const t of G.b)if(t.o!==o&&Math.hypot(t.x+.5-a,t.y+.5-b)<c.s)v+=k==='hielo'?0:2.2;if(v>bv){bv=v;x=a;y=b}}s=bv;/* sin nadie a quien curar, el refresco se guarda */if(k==='refresco'&&bv<1.2&&p.m<9)return}
  else{let bv=-1e9;for(let j=0;j<L.n;j++){let a=rnd(0,C)|0,b=front(a,o)-dirY(o)*(c.t==='d'?(k==='muro'||k==='traca'?0:k==='surtidor'||k==='colmena'||k==='mortero'?3+(rnd(0,3)|0):1+(rnd(0,3)|0)):0),v=0;
    if(fly.length&&(k==='ballesta'||k==='rociador'&&j%2)){const z=pick(fly);a=clamp(Math.round(z.x+rnd(-3,3)),0,C-1);b=clamp(Math.round(z.y-dirY(o)*rnd(1,4)),0,R-1);v=3}
    if((k==='muro'||k==='mina')&&gr.length){const g=pick(gr);a=clamp(g.x|0,0,C-1);b=clamp((g.y|0)-dirY(o)*2,0,R-1);v=3}
    if(k==='portal'){const g=G.en.filter(e=>e.o===o&&(e.k==='canon'||e.k==='rociador'));if(!g.length){v=-9}else{const z=pick(g);a=clamp(z.x|0,0,C-1);b=clamp((z.y|0)+dirY(o)*2,0,R-1);v=2}}
    if(!okAt(k,a+.5,b+.5,o))continue;
    let en=0;for(let q=0;q<R;q++)for(let w=-1;w<2;w++)if(own(a+w+.5,q+.5)===1-o)en++;v+=en*.09-Math.min(4,G.en.filter(e=>e.o===o&&e.b&&Math.abs(e.x-a)<1.6).length)*1.4;if(c.t==='u')for(const t of G.b)if(Math.abs(t.x-a)<2)v+=t.o===o?0:2.4;
    if(v>bv){bv=v;x=a+.5;y=b+.5}}
   if(x===undefined)return;s=(k===p.est&&((p.cnt?.[k]||0)+1)%CADA===0?.9:k===p.est?.35:0)+({huesos:4.9,tiburon:5.6,pulpo:foe.length>2?6.2:5.2,gelatina:5.6,dragon:5.4,rodillo:5.4,brochas:5.4,peonza:4.9,canon:5.5,laser:4.9,rociador:fly.length?6.5:4.8,ballesta:fly.length?7.6:4,muro:gr.length?3.6:1,globo:5.1,halcon:fly.length?7:4,mina:gr.length?3.6:1.5,gigante:5.6,surtidor:G.left>40?5.2:-9,tesla:fly.length?6.6:foe.length?5.6:4.6,sierra:5.3,colmena:G.left>30?5.4:2,mortero:foe.some(e=>e.b)?6:4.4,caracol:5.2,portal:3.4,traca:5.2,arquera:fly.length?7.4:5,maga:5.5,prisma:fly.length?6.4:5.7,fenix:5.7})[k]+bv*.55}
  if(recien(yo,k,x,y))return;s+=rnd(0,L.z)+(L.st&&L.st[k]||0);const z={s,i,x,y,c:c.c};all.push(z);if(!B||s>B.s)B=z});
 if(L.r&&all.length){look(yo,L,all);return}
 if(B&&(B.s>L.q||p.m>8.5))play(yo,B.i,B.x,B.y)}

/* Prueba jugadas en una copia de la partida (sin saber qué hará el otro) y se queda con la que más terreno da por maná */
/* El cálculo se reparte: una jugada probada por paso, para que el móvil no dé tirones */
const JOB=[null,null,null,null];
/* copia suelta de la partida: solo lo que hace falta para seguirla sin dibujo ni cerebros */
const copia=g=>({...g,cg:g.cg&&{...g.cg},boss:null,over:null,fx:[],fl:FLM,tl:[...g.tl],n:[...g.n],sh:g.sh.map(s=>({...s})),sp:g.sp.map(s=>({...s})),b:g.b.map(t=>({...t})),en:g.en.map(e=>e.p?{...e,p:[...e.p]}:{...e}),pl:g.pl.map(p=>({...p,ai:null,hand:[...p.hand],q:[...p.q],cnt:{[p.est]:p.cnt?.[p.est]||0}}))}),FLM=Array(NC).fill(9);
/* Avanza la jugada que se está probando. Cuanto más lleno está el campo, menos pasos por fotograma. Devuelve la nota al acabar o null si falta. */
const MIRA=110,FUERZA=[0,0,4500,2600,2600];
function run(q,w){const real=G,e0=ev,d0=DE,o=lado(q);ev=()=>{};MEN=true;try{
  if(!w.g2){G=w.g2=copia(w.snap);w.k=0;const m=w.n<0?null:w.c[w.n];if(m&&!play(q,m.i,m.x,m.y)){w.g2=null;return -99}}
  G=w.g2;let f=FUERZA[G.pl.length];while(f>0&&w.k<MIRA&&G.over===null){sim(1/18);w.k++;f-=14+G.en.length*1.6+G.sh.length*.7}
  if(w.k<MIRA&&G.over===null)return null;
  w.g2=null;return G.over===o?300:(G.n[o]-G.n[1-o])/SS+(mios(o)-mios(1-o))*7+(wells(o)-wells(1-o))*4+(G.cg?G.cg.o===o?2+G.cg.n*3:G.cg.o===1-o?-2-G.cg.n*3:0:0)}finally{G=real;ev=e0;MEN=false;DE=d0}}
function look(q,L,all){const p=G.pl[q];all.sort((a,b)=>b.s-a.s);const c=[...all];
 while(c.length<L.r){const z=pick(all),h=CARDS[p.hand[z.i]];c.push({...z,x:clamp(z.x+rnd(-4,4),.5,C-.5),y:clamp(z.y+rnd(-2.5,2.5),.5,R-.5)})}
 JOB[q]={g:G.gid,st:L.st,snap:copia(G),c:c.slice(0,L.r).map(m=>({...m,k:p.hand[m.i]})),n:-1,base:0,best:null}}
function job(q){const w=JOB[q],p=G.pl[q];if(w.g!==G.gid){JOB[q]=null;return}
 const v=run(q,w);if(v===null)return;
 if(w.n<0)w.base=v;else{const m=w.c[w.n],g=(v-w.base)/(m.c+.6)+(m.k==='surtidor'&&G.left>40?3.5:m.k==='colmena'&&G.left>30?2.5:CARDS[m.k].perm?.8:0)+(w.st?.[m.k]||0);if(!w.best||g>w.best.g)w.best={...m,g}}
 if(++w.n<w.c.length)return;JOB[q]=null;const b=w.best;if(b&&p.hand[b.i]===b.k&&!recien(q,b.k,b.x,b.y)&&(b.g>4.5-(p.m-4)*.8||p.m>8.8))play(q,b.i,b.x,b.y)}

/* ---- Red: el anfitrión simula y manda la foto unas 15 veces por segundo. ----
   En un duelo el invitado la ve girada; en cooperativo la ve igual, pero con los asientos 0 y 2 cambiados: cada uno es el 0 en su pantalla.
   Si se toca el formato hay que subir VER: dos versiones distintas no juegan juntas. */
const VER=17;
/* sonidos y destellos que el anfitrión cuenta al invitado */
const SON=['shot','hit','boom','laser','zap','ice','die','break','land','mana','put','double','go','count','last','big','apuro','bote','ola','prisma','renace','dobla','mecha','hechizo','boss','level','aliado','extra','brava','reac','cerco','barril'],SONQ=[];
const oido=(k,v)=>{const i=SON.indexOf(k);if(k==='aliado')return;if(i>=0&&SONQ.length<14&&!SONQ.some(z=>z[0]===i&&i<10))SONQ.push([i,k==='put'||k==='brava'?KEYS.indexOf(v):k==='boss'?Object.keys(POW).findIndex(b=>POW[b][0]===v):+v||0])};
const SPK=['bomba','gota','hielo','ola'];
/* Cada número va en una o dos letras de estas 64. Una pieza son 11 letras y un disparo 7. */
const B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',B64N=new Uint8Array(128);[...B64].forEach((c,i)=>B64N[c.charCodeAt(0)]=i);
const c1=v=>B64[clamp(Math.round(v)||0,0,63)],c2=v=>{v=clamp(Math.round(v)||0,0,4095);return B64[v>>6]+B64[v&63]};
const n1=(s,i)=>B64N[s.charCodeAt(i)]|0,n2=(s,i)=>n1(s,i)*64+n1(s,i+1);
const vuelta=a=>((a%TAU)+TAU)%TAU,PZ=11,DZ=7,FINO=200;
let ULT=null;                         // última foto hecha o recibida: la usa la repetición
function enc(){let t='';for(let i=0;i<NC;i+=4){let v=0;for(let j=0;j<4;j++)v=v*2+(G.tl[i+j]===1?1:0);t+=v.toString(16)}
 const r=v=>Math.round(v*20),yo=G.pl[G.coop?2:1],mano=p=>[p.hand.map(k=>KEYS.indexOf(k)),KEYS.indexOf(p.q[0]),(p.cnt?.[p.est]||0)%CADA];
 const s={t,c:Math.round(G.ck*1000),pr:+Math.max(0,G.pre).toFixed(1),l:+G.left.toFixed(1),o:G.over,p:G.pl.map(p=>+p.m.toFixed(1)),b:G.pl.map(p=>Math.round(p.bl)),...(G.pl.length>2?{hs:G.duos?G.pl.map(mano):[mano(G.pl[0]),0,mano(yo)]}:{h:mano(yo)[0],q:mano(yo)[1],w:mano(yo)[2]}),
  e:G.en.slice(0,110).map(e=>c2(e.i&4095)+c1(ART_K.indexOf(e.k))+c2(e.x*FINO)+c2(e.y*FINO)+c1(vuelta(e.a)/TAU*63)+c1(Math.ceil(clamp(e.hp/e.max,0,1)*20)+(e.moj>0?21:0))+c1(e.b?(e.perm?21:Math.ceil(e.life/e.ml*20)):0)+c1(e.o+(e.frz>0?2:0)+(e.born>0?4:0)+(e.q>1?8:0)+(e.br?16:0)+(e.sf>0||e.caido?32:0))).join(''),
  z:G.sp.slice(0,18).map(z=>[SPK.indexOf(z.k)*2+z.o,r(z.x),r(z.y),Math.round(z.t*20),z.rr?1:0])};
 if(G.cg)s.cg=[G.cg.o,G.cg.n,+G.cg.f.toFixed(1),+G.cg.d.toFixed(1),G.cg.fin?1:0];
 s.n=SONQ.splice(0);if(G.coop&&G.pl[0].used!==G.avi){G.avi=G.pl[0].used;if(G.avi)s.n.push([SON.indexOf('aliado'),KEYS.indexOf(G.pl[0].ult)])}
 s.f=G.fx.filter(f=>(f.beam||f.zap||f.plus)&&!f.env).slice(0,10).map(f=>{f.env=1;return[f.beam?(f.pr?2+f.pr:0):f.zap?1:2,f.o,r(f.x),r(f.y),r(f.x2||0),r(f.y2||0)]});
 /* la sala no admite mensajes de más de 4 KB: si no cabe todo, se quedan fuera los disparos más viejos */
 const cabe=Math.max(12,((G.duos?3150:3600)-JSON.stringify(s).length)/DZ|0);s.s=G.sh.slice(-cabe).map(s=>c2(s.x*FINO)+c2(s.y*FINO)+c1(s.vx*2.25+32)+c1(s.vy*2.25+32)+c1(s.o+(s.bolt?2:s.b?4:0)+(s.air?8:0)+(s.alto?16:0)+(s.q>1?32:0))).join('');return ULT=s}
/* g: partida local del invitado. Lo que llega es de fuera: cada dato se comprueba y lo que no cuadre se ignora. */
const FQ=20/FINO,RETRASO=.1;                    // el invitado ve las piezas 100 ms tarde y así se mueven sin saltos
function dec(s,g){if(!s||typeof s!=='object')return;if(!g.rep)ULT=s;const si=g.rep?0:g.coop?2:g.si||1,gi=si&1,num=(v,a,b)=>clamp(Number.isFinite(+v)?+v:0,a,b),lista=(v,n)=>Array.isArray(v)?v.slice(0,n):[],de=(A,i)=>Number.isInteger(i)?A[i]:undefined;
 const X=v=>clamp(gi?C-v/20:v/20,0,C),Y=v=>clamp(gi?R-v/20:v/20,0,R),L=o=>gi?1-(o&1):o&1,loc=i=>g.coop&&!g.rep?i===0?2:i===2?0:i:i^si,Q=(o,h)=>loc((o?1:0)+(h?2:0));
 const t=typeof s.t==='string'&&/^[0-9a-f]+$/.test(s.t)&&s.t.length===NC/4?s.t:null;
 if(t)for(let i=0;i<NC;i++){const j=gi?NC-1-i:i;if(g.tl[j]===2)continue;const b=(parseInt(t[i/4|0],16)>>(3-i%4))&1,o=L(b);if(g.tl[j]!==o){g.tl[j]=o;g.fl[j]=0;g.n[o]++;g.n[1-o]--;g.dirty=1;g.fresh=1;if(Math.random()<.12)splat((j%CW+.5)/S,((j/CW|0)+.5)/S,o,2,3)}}
 g.left=num(s.l,0,600);if(g.left<=30)g.dbl=true;g.pre=num(s.pr,0,9);
 const ps=lista(s.p,4),bs=lista(s.b,4);for(let i=0;i<ps.length;i++){const p=g.pl[loc(i)];if(p){p.m=num(ps[i],0,10);p.bl=num(bs[i],0,1e5)}}
 const HS=g.pl.length>2?lista(s.hs,4):[,[s.h,s.q,s.w]];HS.forEach((z,i)=>{const p=g.pl[loc(i)];if(!p||!Array.isArray(z))return;const h=lista(z[0],HAND).map(i=>de(KEYS,i)).filter(Boolean);if(h.length===HAND){/* carta que falta en la mano del compañero: acaba de jugarla */if(g.duos&&loc(i)===2&&g.vis){const k=p.hand.find((k,j)=>k!==h[j]);if(k)ev('aliado',k)}p.hand=h}p.q=[de(KEYS,z[1])||KEYS[0]];p.cnt={...p.cnt,[p.est]:num(z[2],0,CADA-1)|0}});g.vis=1;
 /* reloj: hora del anfitrión según el invitado, suavizada para que los retrasos de la red no se noten */
 const tc=num(s.c,0,1e7)/1000,of=tc-(g.lt=g.lt||0);g.of=g.of===undefined||Math.abs(of-g.of)>.4?of:g.of+(of-g.of)*.12;const ade=clamp(g.lt+g.of-tc,-.12,.12);
 const old=new Map(g.en.map(e=>[e.i,e])),E=typeof s.e==='string'?s.e:'';g.en=[];
 for(let i=0;i+PZ<=E.length&&g.en.length<110;i+=PZ){const id=n2(E,i),k=ART_K[n1(E,i+2)],fl=n1(E,i+10);if(!k)continue;const o=L(fl),q=Q(fl&1,fl&8),x=X(n2(E,i+3)*FQ),y=Y(n2(E,i+5)*FQ),a=n1(E,i+7)/63*TAU+(gi?Math.PI:0),hm=n1(E,i+8),hp=Math.min(20,hm%21),u=UN[k],p=old.get(id);
  const e=p&&p.k===k?p:{i:id,k,o,q,x,y,a,t:rnd(0,5),cd:1,hit:0,f:1,b:!u,r:u?u.r:.55,fly:u&&u.fly||0,hs:[]};old.delete(id);
  if(e===p&&hp<e.hp)e.hit=.1;e.o=o;e.q=q;const u0=e.hs[e.hs.length-1];if(u0&&Math.hypot(u0[1]-x,u0[2]-y)>3)e.hs.length=0;if(!u0||tc>u0[0])e.hs.push([tc,x,y,a]);if(e.hs.length>6)e.hs.shift();
  e.hp=hp;e.max=20;e.moj=hm>20?1:0;e.life=Math.min(21,n1(E,i+9));e.ml=20;e.perm=e.life>20?1:0;e.frz=fl&2?1:0;e.born=fl&4?.2:0;e.br=fl&16?1:0;e.sf=k==='tiburon'&&fl&32?1:0;e.caido=k==='hueso'&&fl&32?1:0;g.en.push(e)}
 for(const e of old.values())splat(e.x,e.y,e.o,12);
 const D=typeof s.s==='string'?s.s:'';g.sh=[];for(let i=0;i+DZ<=D.length&&g.sh.length<400;i+=DZ){const f=n1(D,i+6),m=gi?-1:1,b=f&4;const z={x:X(n2(D,i)*FQ),y:Y(n2(D,i+2)*FQ),vx:m*(n1(D,i+4)-32)/2.25,vy:m*(n1(D,i+5)-32)/2.25,o:L(f),q:Q(f&1,f&32),bolt:f&2,b,air:f&8,alto:f&16?1:0,t:.3};z.x+=z.vx*ade;z.y+=z.vy*ade;rebota(z);g.sh.push(z)}
 g.sp=lista(s.z,18).filter(a=>Array.isArray(a)&&SPK[a[0]>>1]).map(a=>({k:SPK[a[0]>>1],o:L(a[0]),q:L(a[0]),f:1,x:X(num(a[1],0,999)),y:Y(num(a[2],0,999)),t:num(a[3],0,200)/20,...(a[4]?{rr:1.35}:{})}));
 for(const a of lista(s.f,10)){if(!Array.isArray(a))continue;const p={x:X(num(a[2],0,999)),y:Y(num(a[3],0,999)),x2:X(num(a[4],0,999)),y2:Y(num(a[5],0,999)),o:L(a[1])};g.fx.push(a[0]===2?{plus:1,l:.8,...p}:a[0]===1?{zap:1,l:.3,...p}:{beam:1,l:.3,pr:a[0]>2?num(a[0],3,5)-2:0,...p})}
 for(const a of lista(s.n,16)){const k=Array.isArray(a)&&de(SON,a[0]),v=k&&num(a[1],-1,99);if(!k)continue;if(k==='boss'){const b=Object.values(POW)[v];if(b)ev(k,b[0])}else ev(k,k==='put'||k==='brava'||k==='aliado'?KEYS[v]:k==='big'||k==='apuro'||k==='cerco'?L(v):k==='reac'?(clamp(v,0,7)>>1)*2+L(v&1):v)}
 if(Array.isArray(s.cg)&&s.cg[4]===1&&!g.cg)g.cg={o:2,n:1,t:0,f:0,d:1.3,fin:1};if(g.cg?.fin&&!s.cg)g.cg=null;if(g.cg){const a=lista(s.cg,5);g.cg.o=a[0]===0||a[0]===1?L(a[0]):2;g.cg.n=num(a[1],0,CGM)|0;g.cg.f=num(a[2],0,9);g.cg.d=num(a[3],0,9)}
 g.over=s.o===2?2:s.o===0||s.o===1?L(s.o):null}
const rebota=s=>{if(!s.b)return;if(s.x<0||s.x>C){s.vx*=-1;s.x=clamp(s.x<0?-s.x:2*C-s.x,0,C)}if(s.y<0||s.y>R){s.vy*=-1;s.y=clamp(s.y<0?-s.y:2*R-s.y,0,R)}};
/* Un fotograma del invitado: cada pieza va por donde estaba hace RETRASO segundos, entre las dos últimas fotos que la rodean */
function viewStep(dt){G.lt=(G.lt||0)+dt;const t=G.lt+(G.of||0)-RETRASO;
 for(const e of G.en){e.t+=dt;e.hit-=dt;const H=e.hs;if(!H||!H.length)continue;while(H.length>2&&H[1][0]<=t)H.shift();const a=H[0],b=H[1];
  if(!b){e.x=a[1];e.y=a[2];e.a=a[3];continue}const k=clamp((t-a[0])/(b[0]-a[0]),0,2);e.x=clamp(a[1]+(b[1]-a[1])*k,0,C);e.y=clamp(a[2]+(b[2]-a[2])*k,0,R);e.a=a[3]+Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]))*Math.min(1,k)}
 for(const s of G.sh){s.t=(s.t||0)+dt;s.x+=s.vx*dt;s.y+=s.vy*dt;rebota(s)}for(const s of G.sp)s.t=Math.max(0,s.t-dt);bastiones(dt,false);cercos(dt,false);fxStep(dt)}
/* El anfitrión se ha caído: el invitado sigue la partida con lo que ve. Lo que la foto no cuenta (recargas, daño) se rellena con lo normal de cada carta. */
const CARTA={brocha:'brochas',huevo:'fenix'};
function toma(g){const id=5000;for(const e of g.en){const c=CARDS[CARTA[e.k]||e.k],u=UN[e.k],p=g.pl[e.q]||g.pl[e.o],lv=p.lv||{};e.f=lvF(lv[CARTA[e.k]||e.k]??lv.all)*(AJ[CARTA[e.k]||e.k]||1);const max=(u?u.hp:e.k==='huevo'?40:c.hp||50)*e.f*(g.mod==='duros'?1.7:1);e.hp=Math.max(1,e.hp/20*max);e.max=max;
   e.aim=0;e.cd=rnd(.3,1);if(e.b){e.ml=e.k==='huevo'?4.5:c.life||1;e.life=e.perm?1:Math.max(.5,e.life/20*e.ml);e.r=e.k==='mina'?.35:e.k==='muro'||e.k==='huevo'?.5:.55;e.gf=e.f;e.go=1}
   if(e.k==='peonza'){const a=rnd(0,TAU);e.vx=Math.cos(a)*5;e.vy=Math.sin(a)*5}e.p=e.g=null;delete e.hs}
 for(const s of g.sh){s.t=0;if(s.b){s.d=4;s.r=.3}else{s.d=14;s.p=1}}
 for(const p of g.duos?g.pl:[g.pl[0]])p.q=[p.q[0],...p.mazo.filter(k=>!p.hand.includes(k)&&k!==p.q[0])].slice(0,DECK-HAND);g.id=id;g.over=null;g.rage=0;g.bt=17}
/* partida entera entre máquinas, sin sonido ni dibujo. Devuelve el % de campo del asiento 0 */
function duelaMudo(o){const real=G,e0=ev,d0=DE,k0=DK;ev=()=>{};MEN=true;try{G=newG(o);G.pre=0;let n=0;while(G.over===null&&n++<4000)sim(1/20);return Math.round(G.n[0]/G.N*100)}finally{G=real;ev=e0;MEN=false;DE=d0;DK=k0}}
if(typeof module!=='undefined')module.exports={duelaMudo,ZMETA,ZR,sitio,okAt,REA,RP,caosDa,C,R,S,CW,NC,RZ,ART_K,UN,lado,CARDS,KEYS,START,MAPS,BRAIN,VER,newG,sim,enc,dec,viewStep,toma,add,play,turn,shuf,oido,bastiones,mios,BRAVA,CADA,set:g=>G=g,get:()=>G};
