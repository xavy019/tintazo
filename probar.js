/* ================= Probador: una partida corta con un aspecto que aún no es tuyo =================
   Cada día hay uno gratis; los demás, viendo un vídeo (dos al día). Es de práctica: no cuenta copas, rachas ni misiones, y se dice.
   P.pv={d día en que se gastó la prueba gratis} */
const PVL=()=>ASPECTOS.filter(a=>a.g&&a.t!=='p'),pvHoy=()=>{const L=PVL();return L[Math.floor(day()*7%L.length)]},pvCarta=a=>a.k==='brocha'?'brochas':a.k==='hueso'?'huesos':a.k,pvGratis=a=>pvHoy().id===a.id&&P.pv?.d!==day()&&!esMio(a.id),pvOk=a=>!esMio(a.id)&&a.t!=='p'&&a.g>0&&(pvGratis(a)||vidOk('prueba'));
const pvBoton=a=>esMio(a.id)||a.t==='p'||!a.g?'':pvGratis(a)?'<button class="pvb gra" id="pvb">Probar gratis<small>Una partida de práctica</small></button>':Pagos.cerrada?'':`<button class="pvb vd" id="pvb" ${vidOk('prueba')?'':'disabled'}>▶ Probar una partida<small>${vidOk('prueba')?'Viendo un vídeo':'Mañana, más pruebas'}</small></button>`;
const pvBanner=()=>{const a=pvHoy();if(!a||!pvGratis(a))return'';return`<button class="banner pvbn" data-asp="${a.id}">${a.t==='c'?`<span class="bn pvc">${dibA(a,[240,200])}</span>`:`<canvas width="240" height="200" data-sk="${a.id}" class="bn"></canvas>`}<span><b>Hoy pruebas gratis</b><small>${a.n}</small></span><em>Probar</em></button>`};
async function pvEmpieza(a){if(!pvOk(a))return;if(pvGratis(a)){P.pv={d:day()};save()}else if(!await vidPide('prueba'))return;begin({type:'pr',a:a.id,rv:pick(RK)})}
/* reparto: tu mazo con la carta del aspecto dentro y maná de sobra para lucirla */
function pvPartida(c){const a=aspDe(c.a),rv=RV[c.rv],my=deck().length===DECK?[...deck()]:[...START],k=a.t==='m'?pvCarta(a):null;if(k&&!my.includes(k))my[0]=k;c.name='Prueba';c.k=k;return{decks:[my,rv.dk],ai:[null,{...BRAIN(.22),st:rv.st}],map:pick(['llano','patio']),time:50,...(k?{est:[k,rv.dk[0]]}:{})}}
function pvPon(c){const a=aspDe(c.a),p=G.pl[0];p.mr*=1.5;if(c.k){p.est=c.k;if(!p.hand.includes(c.k)){const i=p.q.indexOf(c.k);if(i>=0){p.q[i]=p.hand[0];p.hand[0]=c.k}}}if(a.t==='c')document.body.dataset.marco=a.id.slice(6);c.pv=1}
const pvAsp=c=>{const a=aspDe(c.a);return{...misAsp(),...(a.t==='m'?{[a.k]:a.id}:{})}};
/* al volver al menú se quita lo prestado */
const pvQuita=()=>{V.aspectos(misAsp());marcoPon()};
function pvFin(c,w){const a=aspDe(c.a);snd(w===0?'win':'ui');modal(`<h2>${w===0?'¡Te queda de cine!':'¿Qué tal?'}</h2>${dibA(a,[460,340])}<p><b>${a.n}</b></p><div class="row"><button class="gold" id="pvs">Lo quiero<small>${Pagos.sinEuros?gem+a.g:`${a.eur} o ${a.g} gemas`}</small></button><button id="qt">Ahora no</button></div><small class="pw">Era de práctica: no cuenta para copas ni misiones.${P.gem<a.g?` Te faltan ${fmt(a.g-P.gem)} gemas.`:' Te llega con las gemas que tienes.'}</small>`,{fix:1,cl:'aspm'});pintaAsp($('modal'));
 const y=f=>()=>{close();menu('tienda');f?.()};$('qt').onclick=y();$('pvs').onclick=y(()=>aspSheet(a,()=>tab('tienda')))}
