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

/* tras perder, un consejo sacado de lo que ha pasado en esa partida */
function consejoDerrota(c){if(c.type==='2p'||c.ini||c.tu)return'';const p=G.pl[0],d=deck(),vuela=Object.keys(G.pl[1].cnt||{}).some(k=>UN[k]?.fly);
 if(vuela&&!d.some(k=>CARDS[k].air))return'Te han atacado por el aire y tu mazo no llega: mete Ballesta, Arqueras o Halcón.';
 if(p.used<6)return'Has jugado pocas cartas. Con el maná lleno se pierde: suelta algo.';
 if(d.reduce((s,k)=>s+CARDS[k].c,0)/d.length>4.2)return'Tu mazo es caro. Cambia una carta por otra de 2 o 3 de maná.';
 if(!p.hz&&d.some(k=>CARDS[k].t==='h'))return'No has usado tu hechizo: guárdalo para un grupo o una defensa.';
 return'Guarda maná para los últimos 30 segundos, cuando va al doble.'}
function consejoPon(c,w){if(w!==1)return;const t=consejoDerrota(c),f=$('modal').querySelector('.row');if(t&&f)f.insertAdjacentHTML('beforebegin',`<p class="cons"><b>Consejo:</b> ${t}</p>`)}
/* a quien vuelve tras tres días o más se le da un regalo, una vez por ausencia. P.vd = último día que entró */
function vueltaAsoma(){const h=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),a=P.vd;if(a===h)return false;const toca=a&&h-a>=3&&jugadas()>=3;P.vd=h;save();if(!toca)return false;
 setTimeout(()=>{if(mode!=='menu'||cur!=='inicio'||!$('modal').hidden||$('abre'))return;modal(`<h2>¡Cuánto tiempo!</h2><p class="don">Te hemos guardado un regalo por volver.</p><div class="prize">${coin}200</div><button class="gold go" id="vok">Abrir cofre de plata</button>`,{fix:1});$('vok').onclick=()=>{P.coins+=200;save();close();abrir(1,arenaDe(P.top),()=>tab(cur))}},600);return true}

/* Mi opinión: el tester escribe y lo manda por el chat que quiera; no sale nada solo */
function opinion(){snd('ui');modal(`<h2>Tu opinión</h2><p>¿Qué te gusta, qué falla o qué cambiarías? Mándaselo a quien te invitó.</p><textarea id="opt" class="rdt" rows="5" aria-label="Tu opinión"></textarea><button class="gold" id="opm">Enviar</button>`);
 $('opm').onclick=()=>{const t=$('opt').value.trim();if(!t){$('opt').focus();return}const m=navigator.userAgent.match(/Android [^;)]+;? ?[^;)]*/);compart(`Opinión de Tintazo (ronda 149, nivel ${plv(P.xp).l}, ${innerWidth}×${innerHeight}${m?', '+m[0].trim():''})${TZERR.length?"\nFallos: "+TZERR.join(" | "):""}:\n${t}`,$('opm'))}}

/* fallos: se guardan los tres últimos en el móvil y van junto a la opinión que mande el tester */
const TZERR=(()=>{try{return JSON.parse(localStorage.getItem('tz_fallos'))||[]}catch{return[]}})();
function tzApunta(m){m=String(m).slice(0,140);if(TZERR.includes(m))return;TZERR.push(m);TZERR.splice(0,TZERR.length-3);try{localStorage.setItem('tz_fallos',JSON.stringify(TZERR))}catch{}}
addEventListener('error',e=>{if(e.message)tzApunta(`${e.message} (${(e.filename||'').split('/').pop()}:${e.lineno})`)});
addEventListener('unhandledrejection',e=>tzApunta(e.reason?.message||e.reason));
