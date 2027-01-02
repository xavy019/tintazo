/* Rarezas, arenas, copas y cofres. Solo reglas y números: sin pantalla, para poder probarlo aparte. */
const RAR={c:{n:'Común',f:'c'},r:{n:'Rara',f:'r'},e:{n:'Épica',f:'e'},l:{n:'Legendaria',f:'l'},p:{n:'Prismática',f:'p'}},RO='crelp';
/* copias para pasar del nivel 1 al 2, del 2 al 3... */
const COP={c:[2,5,10,20,35,60,90,130,180],r:[1,3,6,10,16,26,38,55,75],e:[1,2,4,6,9,14,20,28,38],l:[1,1,2,3,4,6,8,11,15],p:[1,1,1,2,2,3,4,5,6]};
const copias=(k,l)=>COP[CARDS[k].z][l-1]||0;
/* w: mundo donde se juega · c: copas para entrar. Una vez dentro, ya no bajas de arena. */
const ARENAS=[{n:'El Taller',w:0,c:0,m:['columnas','pasillos','plazas']},{n:'Playa Brocha',w:1,c:150,m:['rio','fuentes','polvorin']},{n:'Selva Goteo',w:2,c:350,m:['zigzag','nidos','fabrica']},{n:'Volcán Tinto',w:3,c:600,m:['geiseres','cruce','cuevas']},{n:'Pico Helado',w:4,c:900,m:['fortin','muralla','polvorin']},{n:'Cosmos',w:5,c:1250,m:['islas','caracola','torbellino']},{n:'Gran Feria',w:6,c:1650,m:['patio','polvorin','nidos','cuevas']},{n:'Sala Prisma',w:7,c:2100,m:['torbellino','muralla','escalera','cruce']}];
const arenaDe=t=>{let a=0;while(ARENAS[a+1]&&t>=ARENAS[a+1].c)a++;return a};
/* Copas de cada batalla: contra una persona valen más. Cerca del suelo de tu arena pierdes menos. */
const copasDe=(win,persona,t)=>{if(win)return persona?30:20;const q=persona?20:10;return-Math.min(q,Math.max(0,t-ARENAS[arenaDe(t)].c))};
/* Camino de copas: premios fijos según tu mejor marca */
const CAMINO=(()=>{const L=[];ARENAS.forEach((a,i)=>{const b=ARENAS[i+1]?.c??3000,p=(b-a.c)/4;if(i)L.push({c:a.c,arena:i,...({3:{carta:'ola'},5:{carta:'prisma'},7:{carta:'fenix'}}[i]||{cofre:2})});L.push({c:a.c+Math.round(p/10)*10,mon:100+i*60},{c:a.c+Math.round(p*2/10)*10,gem:15+i*5},{c:a.c+Math.round(p*3/10)*10,cofre:i<4?1:2})});L.push({c:3000,cofre:3});return L})();

/* t: minutos que tarda · n: cartas · m: monedas · g: gemas · e, l y p: probabilidad de traer una épica, una legendaria y una prismática */
const COFRES=[
 {n:'Cofre de madera',t:10,n2:6,m:[30,50],g:[0,1],r:1,e:.1,l:.04,p:.003},
 {n:'Cofre de plata',t:45,n2:14,m:[70,110],g:[1,3],r:3,e:.28,l:.12,p:.01},
 {n:'Cofre de oro',t:150,n2:30,m:[180,260],g:[3,6],r:8,e:.8,l:.45,p:.05,precio:60},
 {n:'Cofre prismático',t:360,n2:42,m:[420,620],g:[8,15],r:14,e:1,l:1,p:.35,precio:180},
 /* el épico va entre el de oro y el prismático: se guarda con el 4 para no tocar las partidas guardadas */
 {n:'Cofre épico',t:240,n2:36,m:[290,420],g:[5,10],r:11,e:1,l:.7,p:.14,precio:110}];
const ORDCOF=[0,1,2,4,3],cofSube=t=>ORDCOF[Math.min(4,ORDCOF.indexOf(t)+1)];
/* orden fijo en que salen al ganar, así nadie tiene mala racha */
const CICLO=[0,1,0,0,1,0,2,0,0,1,0,0,1,0,4,0,1,0,0,3];
const GARANTIA=60;      // puntos de cofre sin prismática hasta que la siguiente es segura (madera 1, plata 2, oro 6, épico 11, prismático 20)
const PTS=[1,2,6,20,11];
/* suerte: al tocarlo, uno de cada tantos cofres ganados pasa al siguiente tipo. Se dice en la ficha del cofre */
const SUERTE=200;
const ptsPrisma=p=>Math.max(0,GARANTIA-(p.gar||0));
const cofreCartas=(t,a)=>Math.round(COFRES[t].n2*(1+a*.12));
/* p: partida guardada (own, gar). Devuelve lo que hay dentro sin tocar nada. */
function abrirCofre(t,a,p,rn=Math.random){const F=COFRES[t],ri=(x,y)=>Math.round(x+rn()*(y-x)),pk=l=>l[rn()*l.length|0],de=z=>p.own.filter(k=>CARDS[k].z===z);
 const out={mon:ri(...F.m)*(1+a*.12)|0,gem:ri(...F.g),cartas:[],nueva:null};let n=cofreCartas(t,a);const put=(k,c)=>{if(!k||c<1)return;const e=out.cartas.find(z=>z.k===k);if(e)e.n+=c;else out.cartas.push({k,n:c});n-=c};
 const pris=KEYS.filter(k=>CARDS[k].z==='p');if(rn()<F.p||(p.gar||0)+PTS[t]>=GARANTIA){const faltan=pris.filter(k=>!p.own.includes(k)),k=pk(faltan.length?faltan:pris);if(!p.own.includes(k))out.nueva=k;put(k,1);out.pris=1}
 const L=de('l');if(L.length&&rn()<F.l)put(pk(L),t===3?2:1);
 const Er=de('e');if(Er.length&&rn()<F.e)put(pk(Er),t===3?4:t===4?3:t===2?2:1);
 const Rr=de('r');if(Rr.length){let q=Math.round(F.r*(1+a*.12));while(q>0&&n>1){const c=Math.min(q,Math.max(1,Math.ceil(q*(.5+rn()*.5))));put(pk(Rr),c);q-=c}}
 const Cc=de('c');let mt=t<1?2:3;while(n>0&&Cc.length&&mt-->0){const k=Cc.splice(rn()*Cc.length|0,1)[0],c=mt?Math.max(1,Math.round(n*(.35+rn()*.35))):n;put(k,c)}
 out.cartas.sort((x,y)=>RO.indexOf(CARDS[x.k].z)-RO.indexOf(CARDS[y.k].z));return out}
/* Cofre de la tienda: se sortea una vez al día y se enseña entero antes de comprar. Nunca trae cartas que no tengas, para que pagar no amplíe el mazo */
const cofreVista=(t,a,p,rn)=>{const o=abrirCofre(t,a,{own:p.own,gar:0},rn);o.cartas=o.cartas.filter(c=>p.own.includes(c.k));o.nueva=null;return o};
/* gemas para terminar ya: 1 por cada 5 minutos, y cada vez más barato el minuto en los largos */
const gemasYa=ms=>ms<=0?0:Math.max(1,Math.ceil(Math.pow(ms/6e4/5,.82)));
if(typeof module!=='undefined')module.exports=(g=>{return{SUERTE,RAR,COP,copias,ARENAS,arenaDe,copasDe,CAMINO,COFRES,ORDCOF,cofSube,CICLO,GARANTIA,PTS,abrirCofre,gemasYa,cofreCartas,cofreVista}})();
