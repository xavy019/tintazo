/* ================= Reparto =================
   Antes de jugar salen seis parejas de cartas: de cada una te quedas una y la otra es para el rival.
   Las dos manos van al mismo nivel, así que solo cuenta elegir y jugar bien. Contra la máquina. */
let repa=null;
function repartoNuevo(){const u=shuf(KEYS.filter(k=>CARDS[k].t!=='h')),h=shuf(KEYS.filter(k=>CARDS[k].t==='h'));
 /* cuatro parejas de tropas o defensas y dos de hechizos: a nadie le toca una mano que no se pueda jugar; la primera siempre es de las primeras, porque es la estrella */
 const p=[0,1,2,3].map(i=>[u[i*2],u[i*2+1]]),q=[[h[0],h[1]],[h[2],h[3]]];return{par:[p[0],...shuf([p[1],p[2],p[3],...q])],mio:[],suyo:[]}}
function repartoSheet(){repa=repartoNuevo();repartoPinta()}
function repartoPinta(){const n=repa.mio.length,fin=n===DECK,mini=l=>l.map(k=>`<i title="${CARDS[k].n}">${avc(k,0,'',90)}</i>`).join('');
 modal(`<h2>Reparto</h2><p>${fin?'Manos repartidas. ¡A pintar!':`Elige una: la otra se la queda el rival. <b>${n+1} de ${DECK}</b>${n?'':'<br>La primera que cojas será tu carta estrella.'}`}</p>${fin?'':`<div class="rpp">${repa.par[n].map((k,i)=>`<button data-r="${i}" aria-label="${CARDS[k].n}, ${CARDS[k].c} de maná">${avc(k,0,'',220)}<b>${CARDS[k].n}</b><small>${CARDS[k].c} de maná</small></button>`).join('')}</div>`}<div class="rpm"><span>Tú</span><div>${mini(repa.mio)}</div></div><div class="rpm riv"><span>Rival</span><div>${mini(repa.suyo)}</div></div>${fin?'<button class="gold" id="rpj">Jugar</button>':''}`,{cl:'mds'});
 paint($('modal'));
 for(const b of $('modal').querySelectorAll('[data-r]'))b.onclick=()=>{const i=+b.dataset.r,par=repa.par[repa.mio.length];repa.mio.push(par[i]);repa.suyo.push(par[1-i]);snd('put');repartoPinta()};
 if($('rpj'))$('rpj').onclick=()=>{close();empezar({type:'rep',rv:pick(RK),mio:repa.mio,suyo:repa.suyo})}}
function repartoPartida(c){const rv=RV[c.rv];c.name='Reparto';
 return{decks:[c.mio,c.suyo],lv:[{all:NIV_TO},{all:NIV_TO}],ai:[null,{...BRAIN(clamp(.1+plv(P.xp).l*.025,.1,.8)),st:{}}],map:pick(['fuentes','columnas','pasillos','patio','cruce','nidos']),time:90}}
