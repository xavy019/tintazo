/* ================= Gota de la suerte y cubo de pintura =================
   Las tres primeras victorias del día dan una gota: se toca cuatro veces y en cada toque puede subir de estrellas.
   El cubo se llena con el porcentaje de campo de cada partida, se gane o se pierda, y cada 400 da un cofre de plata.
   Nada de esto se vende. P.go = {d día, n gotas dadas hoy, q gotas sin abrir, p pintura en el cubo, c cofres de cubo sin recoger} */
const GOP=[.45,.3,.18,.1],CUBO=400,GODIA=3;
const GOPR=[[{mon:40}],[{mon:90},{gem:3}],[{mon:200},{com:1}],[{cofre:1},{gem:25}],[{cofre:2}]];
const goP=()=>{const g=P.go||(P.go={d:0,n:0,q:0,p:0,c:0});if(g.d!==day()){g.d=day();g.n=0}return g},goN=()=>{const g=goP();return g.q+g.c};
/* probabilidad de acabar en cada estrella: se enseña antes de tocar */
const goProb=()=>{let v=[1,0,0,0,0];for(let t=0;t<4;t++){const w=[0,0,0,0,0];v.forEach((x,i)=>{const p=i<4?GOP[i]:0;w[i]+=x*(1-p);if(p)w[i+1]+=x*p});v=w}return v};
const goTx=z=>z.mon?z.mon+' monedas':z.gem?z.gem+' gemas':z.com?'un comodín':COFRES[z.cofre].n.toLowerCase();
function gotaFin(c,win,nada,a){if(nada||c.type==='2p'||c.ini||c.tu||jugadas()<2)return'';const g=goP(),T=[];
 g.p+=a;while(g.p>=CUBO){g.p-=CUBO;g.c++;T.push('¡Cubo lleno! Un cofre de plata te espera')}
 if(win&&g.n<GODIA){g.n++;g.q++;T.push(`¡Gota de la suerte! (${g.n} de ${GODIA} hoy)`)}
 return T.join('. ')}
const goBarra=()=>{const g=goP();return`<div class="cubo"><span><b>Cubo de pintura</b><small>Se llena jugando. Lleno: cofre de plata</small></span><div class="bar"><b style="width:${Math.min(100,g.p/CUBO*100)}%"></b><em>${g.p}/${CUBO}</em></div></div>`};
const goBoton=()=>goN()?`<button class="fl gob" id="gob"><i class="gta e1"></i><span>${goP().q?'Gota':'Cubo'}</span><b class="dot">${goN()}</b></button>`:'';
const goFuera=()=>{close();tab(cur)};
function goAbre(){const g=goP();
 if(g.c){modal(`<h2>Cubo lleno</h2><p class="don">Lo has llenado a base de pintar.</p>${goBarra()}<button class="gold go" id="gok">Abrir cofre de plata</button>`,{close:()=>tab(cur)});$('gok').onclick=()=>{if(!g.c)return;g.c--;save();abrir(1,arenaDe(P.top),()=>{tab(cur);if(goN())goAbre()})};return}
 if(!g.q)return;let e=0,t=4;
 modal(`<h2>Gota de la suerte</h2><button class="gtg" id="gtg" aria-label="Tocar la gota"><i class="gta e1"></i></button><p class="gte" id="gte">★</p><p class="don" id="gtt">Tócala 4 veces. Puede subir de estrellas.</p><details class="det"><summary>Qué puede salir</summary><div><dl class="rgm">${goProb().map((p,i)=>`<dt>${'★'.repeat(i+1)} · ${(p*100).toFixed(1).replace('.',',')} %</dt><dd>${GOPR[i].map(goTx).join(' o ')}</dd>`).join('')}</dl></div></details>`,{close:()=>tab(cur)});
 $('gtg').onclick=()=>{if(t<=0)return;t--;const b=$('gtg'),sube=e<4&&Math.random()<GOP[e];if(sube)e++;snd(sube?'level':'pop');b.firstChild.className='gta e'+(e+1);b.classList.remove('bota','sube');void b.offsetWidth;b.classList.add(sube?'sube':'bota');$('gte').textContent='★'.repeat(e+1);$('gtt').textContent=t?`${sube?'¡Sube! ':''}Quedan ${t} ${t===1?'toque':'toques'}`:'¡A ver qué hay!';
  if(!t){const L=GOPR[e],z=L[Math.random()*L.length|0];g.q--;P.coins+=z.mon||0;P.gem+=z.gem||0;P.com+=z.com||0;save();
   setTimeout(()=>{if(z.cofre!=null){abrir(z.cofre,arenaDe(P.top),()=>{tab(cur);if(goN())goAbre()});return}snd('buy');modal(`<h2>${'★'.repeat(e+1)}</h2><div class="prize">${z.mon?coin+z.mon:z.gem?gem+z.gem:comodin+z.com}</div><button class="gold go" id="gok">${goN()?`Abrir otra (${goN()})`:'¡Bien!'}</button>`,{close:()=>tab(cur)});$('gok').onclick=()=>{if(goN())goAbre();else goFuera()}},700)}}}
