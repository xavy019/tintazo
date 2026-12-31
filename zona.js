/* ================= Zona dorada =================
   En el centro hay un círculo. Quien tenga la mayor parte pintada suma un punto por segundo; gana el primero en llegar a 30
   (o quien lleve más al acabar el tiempo). Las reglas del punto están en motor.js (zonaPaso). Contra la máquina, cartas igualadas. */
function zonaSheet(){modal(`<h2>Zona dorada</h2>${avc('estrella',0,'',150)}<p>Pinta el círculo del centro y aguántalo. Cada segundo que la mayor parte sea tuya, un punto. <b>El primero en llegar a 30 gana.</b></p><p>Las cartas de los dos van al mismo nivel.</p><button class="gold" id="zoj">Jugar</button>`,{cl:'mds'});paint($('modal'));$('zoj').onclick=()=>{if(deckOk()){close();empezar({type:'zo',rv:pick(RK)})}}}
function zonaPartida(c){const rv=RV[c.rv],my=deck();c.name='Zona dorada';
 return{decks:[my,rv.dk],lv:[{all:NIV_TO},{all:NIV_TO}],ai:[null,{...BRAIN(clamp(.1+plv(P.xp).l*.025,.1,.8)),st:rv.st}],map:pick(['llano','fuentes']),mod:'zona',time:100}}
function zonaMira(){let e=$('zmk');const on=ctx?.type==='zo'&&mode==='play'&&G?.zp;V.zona(on?ZR:0);if(!on){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='zmk';$('bw').append(e)}
 const t=`${G.zp[0]}|${G.zp[1]}`;if(e.dataset.t===t)return;e.dataset.t=t;e.innerHTML=`<b style="background:${COL[0].m}">${G.zp[0]}</b><span>Zona · a ${ZMETA}</span><b style="background:${COL[1].m}">${G.zp[1]}</b>`}
