/* ================= En línea: una sala por partida ================= */
/* Todo lo que llega de la red lo ha escrito otro: se comprueba tipo y rango, y nunca se mete como HTML.
   Presencia en la sala de partida: pv versión (VER, en motor.js) · id sesión, para reconocer a quien vuelve · host · m modo · a asalto ·
   go a quién acepta el anfitrión · par número de partida · st foto del campo · acts jugadas del invitado · k latido · em frase · lst quiere otra · bye se va */
const YO=Math.random().toString(36).slice(2,9)+Date.now().toString(36);
const LETRAS=[...'ABCDEFGHJKLMNPRSTUVXYZ'],codigo=()=>Array.from({length:4},()=>pick(LETRAS)).join('');
const tiene=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),aIdx=a=>clamp(Number.isFinite(+a)?a|0:0,0,JSEM);
const espera=ms=>new Promise(r=>setTimeout(r,ms)),conTope=(p,ms)=>Promise.race([p,espera(ms).then(()=>{throw Error('tarda')})]);
const rgOk=g=>typeof g==='string'&&SUMO.includes(g)?g:undefined;
const CAIDA=8,CALLADO=10;             // segundos: alguien que ha salido de la sala · alguien que sigue en ella pero no dice nada
/* Quién juega con quién en la cola. Todos ven la misma lista, así que a todos les sale lo mismo. Va por orden de llegada para que
   los que entran no descoloquen a los de delante. Primero los que buscan el mismo asalto; los que sobran, entre ellos. */
function parejas(L){const o=[...L].sort((x,y)=>x.t-y.t||(x.c<y.c?-1:1)),R=[],g=new Map();for(const z of o){const q=g.get(z.a);if(q){R.push([q,z,1]);g.delete(z.a)}else g.set(z.a,z)}
 const s=o.filter(z=>g.get(z.a)===z);for(let i=0;i+1<s.length;i+=2)R.push([s[i],s[i+1],0]);return R}
const net={room:null,r:null,off:[],peer:null,role:null,modo:'duelo',a:0,cod:'',rk:0,par:0,tk:0,foe:null,foeId:'',gone:false,fuera:0,callado:0,recon:false,acts:[],n:0,seen:0,tc:-1,t:0,lat:0,kn:0,mia:null,suya:null,
 async init(){if(this.room||this.abre)return;this.abre=true;try{const m=await Conexion.abrir();if(m){this.room=m;this.int=0;rvPresenta();m.onPeers(()=>{if($('nets'))this.list();rvOye()},()=>{if(this.room!==m)return;this.room=null;if($('nets'))this.list();/* el servidor propio ya se reconecta solo; si cierra es para siempre */if(Conexion.tipo==='servidor')return;Conexion._p=null;this.reabre()})}else if(this.int)this.reabre()}catch{if(this.int)this.reabre()}finally{this.abre=false}},
 /* la sala central se ha cerrado: se vuelve a llamar cada vez más despacio */
 reabre(){this.int=Math.min(6,(this.int||0)+1);setTimeout(()=>this.init(),1500*this.int)},
 me(){const d=deck().length===DECK?deck():START,lv={};for(const k of d)lv[k]=lvOf(k);return{pv:VER,id:YO,u:uidDe(),nm:P.name,av:P.av,tro:P.tro,deck:d,lv,est:estDe(d),ev:evoT(estDe(d)),asp:misAsp()}},
 clean(p){const d=Array.isArray(p.deck)?[...new Set(p.deck)].filter(k=>tiene(CARDS,k)):[],dk=d.length===DECK?d:START,lv={};for(const k of dk)lv[k]=clamp(Number.isFinite(+p.lv?.[k])?p.lv[k]|0:1,1,MAXL);
  return{nm:(typeof p.nm==='string'&&p.nm.trim()||(this.modo==='coop'?'Compañero':'Rival')).slice(0,14),av:tiene(CARDS,p.av)?p.av:'canon',tro:clamp(p.tro|0,0,99999),deck:dk,lv,est:dk.includes(p.est)?p.est:dk[0],ev:p.ev===true,asp:limpiaAsp(p.asp),u:uidOk(p.u)?p.u:''}},
 juega(){return!!(this.r||this.recon)&&!!ctx?.role&&mode==='play'},
 manda(p){try{return Promise.resolve(this.r?.presence(p)).catch(()=>{})}catch{return Promise.resolve()}},
 central(p){try{return Promise.resolve(this.room?.presence(p)).catch(()=>{})}catch{return Promise.resolve()}},
 /* entra en una sala; si mientras tanto se ha cancelado, sale sin hacer ruido */
 async sala(c){const k=this.tk,r=await conTope(this.room.join('t-'+c.toLowerCase()),8000);if(k!==this.tk){try{r.leave()}catch{}throw Error('cancelado')}return r},
 async abreSala(){this.cod=codigo();this.r=await this.sala(this.cod);this.role='h';await this.manda({...this.me(),host:1,m:this.modo,a:this.a})},
 list(){const b=$('nets');if(!b)return;const no=x=>{for(const i of['mk','jn'])if($(i))$(i).disabled=x};if(!this.room){b.textContent=window.TINTAZO_SERVIDOR?performance.now()<12e4?'Encendiendo el juego en línea. La primera vez tarda como mucho un par de minutos.':'Sin conexión. Se reintenta sola.':window.TINTAZO_APP?'Sin conexión.':'Sin conexión. Para jugar en línea, abre la web del juego.';no(true);return}
  no(false);b.textContent='';const g=this.room.peers().filter(p=>{const o=p.presence?.open;return!p.sameTab&&o&&typeof o.c==='string'&&/^[A-Z]{4}$/.test(o.c)&&o.v===VER&&(!this.ver||(o.m==='coop'?'coop':'duelo')===this.ver)}).slice(0,12);if(!g.length){b.textContent=this.ver==='coop'?'Nadie espera compañero ahora mismo.':'Nadie espera rival ahora mismo.';return}
  for(const p of g){const o=p.presence.open,z=document.createElement('button'),nm=String(o.nm||'alguien').slice(0,14);z.textContent=o.m==='duos'?'2 contra 2 con '+nm:o.m==='coop'?`${aIdx(o.a)>=JSEM?'Jefe de la semana':'Asalto '+(aIdx(o.a)+1)} con ${nm}`:'Jugar contra '+nm;z.onclick=()=>o.m==='duos'?duos.entra(o.c):this.enter(o.c);b.append(z)}},
 /* ---- Con código ---- */
 async create(modo='duelo',a=0){modo=modo==='coop'?'coop':'duelo';if(!this.room){netSheet('Ahora mismo no hay conexión.',modo,a);return}
  try{await this.leave();this.limpia(modo,aIdx(a),0);await this.abreSala();const c=this.cod;this.central({open:{c,nm:P.name,m:modo,a:this.a,v:VER}});
   modal(`<h2>${modo==='coop'?'Esperando compañero':'Esperando rival'}</h2>${modo==='coop'?`<p>${esc(tituloA(asalto(this.a)))}</p>`:''}<p>Pásale este código</p><div class="num code">${c}</div>${enlBoton()}`,{close:()=>{if(!ctx)this.leave()}});enlPon(c);this.escucha()}catch(e){this.fail(e)}},
 async enter(c){c=String(c).trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){if($('nmsg'))$('nmsg').textContent='El código son cuatro letras.';return}if(!this.room){this.fail();return}
  try{await this.leave();this.limpia(this.modo,this.a,0);this.cod=c;this.r=await this.sala(c);this.role='g';await this.manda(this.me());modal('<h2>Conectando</h2><p>Buscando la partida.</p>',{close:()=>{if(!ctx)this.leave()}});this.escucha();const r=this.r;setTimeout(()=>{if(this.r===r&&!ctx)this.aviso('No hay nadie esperando con ese código.')},9000)}catch(e){this.fail(e)}},
 fail(e){if(e?.message!=='cancelado')this.aviso('No se ha podido conectar. Prueba otra vez.')},
 aviso(t){const m=this.modo,a=this.a;this.leave();if(!ctx)netSheet(t,m,a)},
 limpia(modo,a,rk){Object.assign(this,{modo,a,rk,cola:0,par:0,em:undefined,noV:null,acts:[],n:0,seen:0})},
 /* ---- Dentro de la sala ---- */
 escucha(){Object.assign(this,{gone:false,fuera:0,callado:0,t:0,lat:0,ut:performance.now()});const r=this.r;this.off.push(r.onPeers(ch=>{if(this.r===r)try{this.oye(ch)}catch(e){console.warn('red',e)}},()=>{if(this.r===r)this.corte()}))},
 oye(ch){const r=this.r,ps=Array.isArray(ch?.peers)?ch.peers:r.peers(),yo=ps.find(p=>p.sameTab)?.peer;
  for(const p of ps){if(p.sameTab||this.r!==r)continue;const d=p.presence&&typeof p.presence==='object'?p.presence:{};
   if(!this.peer){if(!this.conoce(p.peer,d,yo))continue}
   else if(p.peer!==this.peer){if(!this.gone||!d.id||d.id!==this.foeId)continue;this.peer=p.peer;if(this.role==='h')this.manda({go:p.peer})}
   if(this.gone){this.gone=false;this.fuera=this.callado=0}
   this.lee(d)}
  if(this.r===r&&this.peer&&!this.gone&&!ps.some(p=>p.peer===this.peer)){this.gone=true;this.fuera=0;if(mode==='end')this.sinPareja()}},
 /* ¿es la persona con la que juego? El anfitrión coge a la primera que llega; el invitado espera a que lo elijan. */
 conoce(peer,d,yo){
  if(this.role==='h'){if(d.host||typeof d.nm!=='string')return false;if(d.pv!==VER){if(this.noV!==peer){this.noV=peer;this.manda({no:peer})}return false}
   this.peer=peer;this.foeId=String(d.id||'');this.foe=this.clean(d);if(this.cola&&this.modo==='coop')this.a=Math.min(this.a,aIdx(d.a));this.start();return true}
  if(!d.host)return false;/* el código era de una sala de cuatro */if(d.m==='duos'){const c=this.cod;this.leave().then(()=>duos.entra(c));return false}if(d.pv!==VER||d.no===yo){this.aviso('Tenéis versiones distintas del juego. Cerradlo y volved a abrirlo los dos.');return false}
  if(d.go!==yo){if(d.go&&!this.cola)this.aviso('Esa partida ya está completa.');return false}
  this.modo=d.m==='coop'?'coop':'duelo';this.peer=peer;this.foeId=String(d.id||'');this.foe=this.clean(d);return true},
 lee(d){
  if(this.role==='g'&&Number.isInteger(d.par)&&d.par!==this.par&&d.st&&(!ctx||mode==='end')){this.par=d.par;this.tc=-1;this.a=aIdx(d.a);this.mia=this.suya=null;this.central({open:null,cola:null,q:null,reta:null});
   begin(this.modo==='coop'?{type:'coop',a:this.a,role:'g',ali:this.foe}:{type:'net',role:'g',rk:this.rk,foe:this.foe,map:tiene(MAPS,d.map)?d.map:'llano',mod:rgOk(d.mod)})}
  if(Array.isArray(d.lst)&&d.lst[0]===this.par&&mode==='end'&&!this.suya){this.suya={a:aIdx(d.lst[1]),g:rgOk(d.lst[2])};const e=$('esp');if(e&&!this.mia)e.textContent=this.foe.nm+' quiere seguir.';this.quizas();return}
  if(!this.juega()||!G)return;
  if(Array.isArray(d.em)&&Number.isInteger(d.em[0])&&d.em[0]!==this.em){this.em=d.em[0];emote(ctx.type==='coop'?2:1,d.em[1]|0)}
  if(d.bye!==undefined&&d.bye===this.par){this.seVa('ha ido');return}
  if(this.role==='h'){if(d.k!==this.fk){this.fk=d.k;this.callado=0}
   if(Array.isArray(d.acts)){const s=ctx.type==='coop'?2:1;for(const a of d.acts.slice(-8)){if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<=this.seen||!Array.isArray(a[1]))continue;this.seen=a[0];this.callado=0;const z=a[1];
    if(z[0]===1)turn(s,+z[1],+z[2]);else{const i=z[1]|0;if(i>=0&&i<HAND&&G.pl[s].hand[i]===KEYS[z[2]|0])play(s,i,+z[3],+z[4])}}}}
  else if(d.st&&d.par===this.par&&d.st.c>this.tc){this.tc=d.st.c;this.callado=0;if(Array.isArray(d.mv)&&d.mv[2]===this.par&&KEYS[d.mv[0]|0]&&Number.isFinite(d.mv[1]))G.mv=[KEYS[d.mv[0]|0],clamp(Math.round(d.mv[1]),1,100)];dec(d.st,G)}},
 start(){this.par++;/* en la revancha manda la regla de quien perdió */this.mod=this.modo!=='coop'&&!this.rk?rgOk(this.res===1?this.mia?.g:this.res===0?this.suya?.g:0):undefined;this.res=undefined;this.mia=this.suya=null;SONQ.length=0;const co=this.modo==='coop',map=this.map=co?asalto(this.a).map:pick(this.rk?ARENAS[arenaDe(P.tro)].m:Object.keys(MAPS));this.central({open:null,cola:null,q:null,reta:null});
  begin(co?{type:'coop',a:this.a,role:'h',ali:this.foe}:{type:'net',role:'h',rk:this.rk,foe:this.foe,map,mod:this.mod});G.pre=4.7;this.callado=0;this.manda(this.foto())},
 foto(){return{go:this.peer,m:this.modo,a:this.a,map:this.map,mod:this.mod||null,par:this.par,lst:null,st:enc()}},
 act(a){this.acts=[...this.acts,[++this.n,a]].slice(-6);this.manda({acts:this.acts})},
 /* Lo que hace el invitado va en coordenadas del anfitrión: giradas en el duelo, tal cual en cooperativo */
 xy(a,b){return ctx.type==='coop'?[+a.toFixed(2),+b.toFixed(2)]:[+(C-a).toFixed(2),+(R-b).toFixed(2)]},
 juegaCarta(i,k,a,b){this.act([0,i,KEYS.indexOf(k),...this.xy(a,b)])},
 gira(a,b){this.act([1,...this.xy(a,b)])},
 tick(dt){this.t+=dt;if(this.recon){say('Sin conexión. Volviendo…',.4);return}
  if(this.role==='h'){if(this.t>.066){this.t=0;this.manda({st:enc()})}}else if((this.lat+=dt)>1.5){this.lat=0;this.manda({k:++this.kn})}
  /* tiempo de verdad, pero si es este móvil el que ha estado parado no se le echa la culpa al otro */
  const n=performance.now(),s=Math.min(1.1,(n-this.ut)/1000);this.ut=n;this.callado+=s;if(this.gone)this.fuera+=s;
  /* si lo que falla es mi conexión, no gano por eso: la sala avisará al cerrarse y se intenta volver (corte) */
  if(this.r?.connected?.()===false&&this.callado<CAIDA*2){say('Sin conexión. Volviendo…',.4);return}
  if(this.fuera>CAIDA||this.callado>CALLADO)this.seVa('desconectado');else if(this.gone||this.callado>(this.role==='g'?2.5:4))say(`Esperando a ${ctx.type==='coop'?this.foe.nm:'tu rival'}`,.4)},
 /* El otro se va del todo. En un duelo ganas; en cooperativo su sitio lo lleva la máquina y la partida sigue. */
 seVa(c){if(G.over!==null)return;if(ctx.type==='coop'){this.solo(`${this.foe.nm} se ha ${c==='ha ido'?'ido':c}. Sigue la máquina.`);return}this.gone=true;ctx.why=c==='ha ido'?'Tu rival se ha rendido.':'Tu rival se ha desconectado.';this.end();finish(0)},
 solo(t){if(this.role==='g')toma(G);const p=G.pl[2];p.ai=cerebroAli(ctx.a);p.th=1;ctx.role=null;ctx.ali={...ctx.ali,maq:1};this.leave();hudAliado();say(t,2.6)},
 /* Se ha cortado lo mío: se intenta volver a la misma sala durante unos segundos */
 async corte(){this.off=[];if(!this.juega()){this.r=null;if(mode==='end')this.sinPareja();return}if(this.recon)return;this.recon=true;this.r=null;/* el tiempo que ya llevo sin saber del otro cuenta: él también me está esperando, y no podemos ganar los dos */
  const k=this.tk,t0=performance.now()-Math.min(6,this.callado>2?this.callado:0)*1000,vivo=()=>k===this.tk&&ctx?.role&&mode==='play';
  while(vivo()&&performance.now()-t0<CAIDA*1000){try{if(!this.room)await conTope(this.init(),2500);if(!this.room)throw 0;const r=await conTope(this.room.join('t-'+this.cod.toLowerCase()),2500);if(!vivo()){r.leave();break}
    this.r=r;await this.manda({...this.me(),...(this.role==='h'?{host:1,...this.foto()}:{acts:this.acts,k:++this.kn})});this.recon=false;this.escucha();say('Conexión recuperada',1.2);return}catch{await espera(600)}}
  this.recon=false;if(!vivo())return;if(ctx.type==='coop')this.solo('Se ha cortado la conexión. Sigue la máquina.');else{ctx.why='Se ha cortado la conexión.';finish(2);this.leave()}},
 /* ---- Al acabar ---- */
 end(){const r=this.r;if(!r)return;/* el final se repite: si se pierde o llega antes que la foto anterior, el otro creería que me he caído */
  if(this.role==='h'&&G){const st=enc(),par=this.par,mj=mejorDe(ctx?.type==='coop'?2:1);this.manda({st,mv:mj?[KEYS.indexOf(mj[0]),mj[1],par]:null});[350,1000].forEach((q,i)=>setTimeout(()=>{if(this.r===r&&this.par===par)this.manda({st,fi:i+1})},q))}setTimeout(()=>{if(this.r===r&&mode!=='play')this.leave()},this.rk?2500:90000)},
 quit(){const r=this.r;this.manda({bye:this.par});this.r=null;this.leave();if(r)setTimeout(()=>{try{r.leave()}catch{}},1500)},
 /* Otra con la misma persona: empieza cuando los dos lo han pedido. Si cada uno pide un asalto, el más bajo. */
 sigue(){return!!(this.r&&this.peer&&!this.gone&&!this.rk)},
 otra(a=0,g){if(g===undefined&&this.modo!=='coop'&&this.res===1&&this.sigue()){this.regla(a);return}this.mia={a,g};modal(`<h2>${this.modo==='coop'?'Otro asalto':'Revancha'}</h2><p id="esp" aria-live="polite"></p><div class="row" id="espb"></div><button id="qt">Inicio</button>`,{fix:1});$('qt').onclick=()=>{close();menu('inicio')};
  if(!this.sigue()){this.sinPareja();return}$('esp').textContent=this.modo!=='coop'&&this.res===0&&!this.suya?`${this.foe.nm} ha perdido: elige la regla de la revancha`:`Esperando a ${this.foe.nm}`;this.manda({lst:[this.par,a,g||0]});this.quizas()},
 /* quien pierde contra un amigo elige una regla para la siguiente: tres a suertes o ninguna. Vale igual para los dos */
 regla(a){const K=shuf([...SUMO]).slice(0,3);modal(`<h2>Tú eliges la regla</h2><p>Has perdido, así que la revancha es a tu manera. Vale para los dos.</p><div class="suay">${K.map(k=>`<button data-rg="${k}">${avc(SURE[k][2],0,'',150)}<span><b>${SURE[k][0]}</b><small>${SURE[k][1]}</small></span></button>`).join('')}</div><button id="sinrg">Sin regla</button>`,{fix:1});const va=g=>{snd('level');this.otra(a,g)};$('modal').querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>va(b.dataset.rg));$('sinrg').onclick=()=>va('')},
 quizas(){if(this.role!=='h'||!this.mia||!this.suya)return;this.a=Math.min(this.mia.a,this.suya.a);this.start()},
 sinPareja(){const e=$('esp');if(!e)return;e.textContent=`${this.foe?.nm||'La otra persona'} se ha ido.`;const b=$('espb');if(b&&this.modo==='coop'&&!b.firstChild){const z=document.createElement('button'),a=this.mia?.a??this.a;z.className='gold';z.textContent='Seguir con la máquina';z.onclick=()=>{this.leave();begin({type:'coop',a:Math.min(a,P.coA)})};b.append(z)}},
 async leave(){this.tk++;this.off.forEach(f=>{try{f()}catch{}});this.off=[];const r=this.r;Object.assign(this,{r:null,peer:null,gone:false,recon:false,cola:0,mia:null,suya:null});try{this.central({open:null,cola:null,q:null,reta:null});await r?.leave()}catch{}}};
/* ---- Cola ---- Cada persona abre su sala; quien va segundo en la pareja entra en la del primero. mirar() se llama cada medio segundo. */
net.buscar=async function(modo='duelo',a=0){modo=modo==='coop'?'coop':'duelo';if(!this.room)throw Error('sin conexión');await this.leave();this.limpia(modo,modo==='coop'?aIdx(a):0,modo==='duelo'?1:0);this.cola=1;this.aq=this.a;const k=this.tk,t=Date.now();
 const abre=async()=>{await this.abreSala();await this.central({open:null,cola:{c:this.cod,t,v:VER,m:modo,a:this.a}});this.escucha()};await abre();let f=0,con='',sin=0,oc=false;
 return{mirar:async()=>{if(oc||ctx||k!==this.tk||!this.room)return;oc=true;try{
  /* entré en la sala de otro y no arranca (se fue con un tercero): vuelta a la cola */
  if(this.role==='g'){if(!this.peer&&++sin>8){sin=0;const r=this.r;this.off.forEach(z=>z());this.off=[];try{r?.leave()}catch{}await abre()}return}
  const L=this.room.peers().flatMap(p=>{const q=p.presence?.cola;return q&&typeof q.c==='string'&&/^[A-Z]{4}$/.test(q.c)&&q.v===VER&&q.m===modo&&/* el jefe de la semana solo con quien también lo busca */(modo!=='coop'||aIdx(q.a)>=JSEM===this.aq>=JSEM)?[{c:q.c,t:Number.isFinite(q.t)?q.t:0,a:modo==='coop'?aIdx(q.a):0,yo:p.sameTab}]:[]}),j=parejas(L).find(z=>z[1].yo);
  if(!j||j[0].yo){f=0;con='';return}if(con!==j[0].c){con=j[0].c;f=0}
  /* la pareja tiene que aguantar un segundo; si no buscan el mismo asalto, tres, por si llega alguien que sí */
  if(++f<(j[2]?2:6))return;f=0;con='';
  /* primero se entra y luego se deja la sala propia: si la otra está llena o falla, sigo en la cola con la mía */
  const r0=this.r,r=await this.sala(j[0].c);if(ctx||this.peer){try{r.leave()}catch{}return}this.off.forEach(z=>z());this.off=[];this.cod=j[0].c;this.role='g';this.r=r;sin=0;try{r0?.leave()}catch{}await this.manda({...this.me(),a:this.a});this.escucha()
 }catch{}finally{oc=false}}}};
/* Ventana de "con un amigo". Si menus.js trae la suya, manda esa. */
if(typeof netSheet!=='function')window.netSheet=function(m='',modo='duelo',a=0){if(!deckOk())return;const co=modo==='coop';net.ver=modo;modal(`${avc('globot',0,'big',300,260)}<h2>Con un amigo</h2>${co?`<p>${esc(tituloA(asalto(aIdx(a))))}</p>`:''}<span class="tag p">Siempre personas</span><button class="gold" id="mk">Crear partida</button><div class="row"><input type="text" id="cd" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="Código" aria-label="Código de partida" class="cdg"><button id="jn">Entrar</button><claude-share hidden><button class="dark">Invitar</button></claude-share></div><p id="nmsg" aria-live="polite"></p><h3>${co?'Esperando compañero':'Esperando rival'}</h3><div id="nets" class="row"></div>`);$('nmsg').textContent=typeof m==='string'?m:'';net.list();$('mk').onclick=()=>net.create(modo,a);$('jn').onclick=()=>net.enter($('cd').value)};
