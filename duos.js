/* ================= 2 contra 2 ================= */
/* Una sala de hasta cuatro móviles. El anfitrión hace las cuentas; los demás mandan sus cartas y ven la foto (motor.js).
   Asientos del anfitrión: 0 él · 2 su compañero · 1 y 3 los rivales. Cada móvil se ve a sí mismo en el 0: asiento local = asiento ^ el mío.
   Los huecos los lleva la máquina, y siempre se dice. Si alguien se va o se queda parado, la máquina sigue por él hasta que vuelva.
   Todas las cartas van a nivel 1: el equipo no depende de quién lleve más tiempo jugando.
   Presencia: host · m:'duos' · as [id de cada asiento o 0] · bt {asiento:[nombre,avatar]} máquinas · mq bits de asientos que lleva la máquina ·
   par partida · st foto · acts, k, em, bye como en red.js · ap dónde apunta (lo ve su compañero) · lst quiere otra */
const MAPAS2=['llano','patio','pasillos','cruce','nidos','fuentes','plazas','caracola','muralla','puentes','fabrica','geiseres','torbellino','polvorin'],RITMO2=.8,PARADO=14;
const cerebro2=()=>({...BRAIN(clamp(leagueD(P.tro)*.6,.14,.36)),st:{}});
/* o: datos comunes de la partida para newG. J: los cuatro jugadores, en orden de asiento local */
const partidaDuos=(J,c)=>({duos:1,si:c.si||0,decks:J.map(j=>j.deck),est:J.map(j=>j.est),ai:J.map((j,i)=>i&&j.maq&&c.role!=='g'?cerebro2():null),mr:[RITMO2,RITMO2,RITMO2,RITMO2],map:c.map,time:140});
/* Jugadores máquina: nombre y retrato de compañero, mazo de alguno de los rivales de la casa */
const maquinas2=n=>{const D=shuf([...RK]);return shuf([...COMPI]).slice(0,n).map((z,i)=>({nm:z.nm,av:z.av,maq:1,deck:RV[D[i]].dk,est:RV[D[i]].dk[0],tro:0,asp:{}}))};
const yo2=()=>({nm:P.name,av:P.av,tro:P.tro,deck:deck(),est:estDe(deck()),asp:misAsp()});
const duos={r:null,off:[],role:null,cod:'',par:0,tk:0,S:[],si:0,cola:0,am:0,n0:0,acts:[],n:0,vet:new Set(),ap:null,apA:null,recon:false,fase:'',lis:false,
 me(){const{lv,...m}=net.me();return m},
 manda(p){try{return Promise.resolve(this.r?.presence(p)).catch(()=>{})}catch{return Promise.resolve()}},
 humanos(){return this.S.filter(z=>z?.id).length},
 /* ---- Entrar ---- */
 async sala(c){const k=this.tk,r=await conTope(net.room.join('t-'+c.toLowerCase()),8000);if(k!==this.tk){try{r.leave()}catch{}throw Error('cancelado')}return r},
 async abre(){this.cod=codigo();this.r=await this.sala(this.cod);this.role='h';this.si=0;this.S=[{id:YO,...yo2()},null,null,null];this.t0=Date.now();await this.manda({...this.me(),host:1,m:'duos',as:this.as()});this.escucha();this.anuncia()},
 as(){return[0,1,2,3].map(i=>this.S[i]?.id||0)},
 /* lo que ven los que buscan: la sala, cuántos somos y desde cuándo */
 anuncia(){const n=this.humanos(),v=this.fase==='lobby'&&n<4;net.central({cola:v&&this.cola?{c:this.cod,t:this.t0,v:VER,m:'duos',n}:null,open:v&&this.am&&!this.cola?{c:this.cod,nm:P.name,m:'duos',v:VER}:null,q:null})},
 prepara(){Object.assign(this,{par:0,acts:[],n:0,ap:null,apA:null,fase:'lobby',lis:false,hp:null,hid:'',ult:Date.now(),emA:0})},
 /* am 1: con código, para amigos. am 0: cola abierta */
 async empieza(am){if(!net.room){if(am)netSheet('Ahora mismo no hay conexión.','duos');else local2();return}await net.leave();await this.leave();this.prepara();this.am=am;this.cola=am?0:1;this.vet.clear();sala2();
  try{await this.abre();sala2()}catch(e){if(e?.message==='cancelado')return;this.leave();if(am)netSheet('No se ha podido conectar. Prueba otra vez.','duos');else local2()}},
 async entra(c,cola=0){if(!net.room)return;const k0=this.r;if(!cola){await net.leave();await this.leave();this.prepara();this.am=1;this.cola=0;sala2()}
  try{const r=await this.sala(c);if(cola&&(this.humanos()>1||ctx)){try{r.leave()}catch{}return}this.suelta();if(cola)try{k0?.leave()}catch{}this.cod=c;this.r=r;this.role='g';this.hp=null;this.sin=0;this.S=[{id:YO,...yo2()},null,null,null];net.central({cola:null,open:null,q:null});await this.manda(this.me());this.escucha();sala2()}
  catch(e){if(e?.message!=='cancelado'&&!cola)this.aviso('No se ha podido entrar. Prueba otra vez.')}},
 suelta(){this.off.forEach(f=>{try{f()}catch{}});this.off=[]},
 aviso(t){this.leave();if(!ctx)netSheet(t,'duos')},
 async leave(){this.tk++;this.suelta();const r=this.r;Object.assign(this,{r:null,role:null,fase:'',recon:false,S:[],apA:null});if(r){net.central({cola:null,open:null,q:null});try{await r.leave()}catch{}}},
 /* ---- Cola: todos se juntan en la sala con más gente y, a igualdad, en la más antigua. mirar() va cada medio segundo ---- */
 async mirar(){if(this.oc||ctx||this.fase!=='lobby'||!net.room)return;this.oc=true;try{
  if(this.role==='g'){if(!this.hp&&++this.sin>9){this.vet.add(this.cod);const r=this.r;this.suelta();try{r?.leave()}catch{}if(this.am)this.aviso('No hay nadie esperando con ese código.');else await this.abre()}return}
  if(!this.cola||!this.r||this.am||this.humanos()>1){this.con='';return}
  const L=net.room.peers().flatMap(p=>{const q=p.presence?.cola;return!p.sameTab&&q&&q.m==='duos'&&q.v===VER&&typeof q.c==='string'&&/^[A-Z]{4}$/.test(q.c)&&!this.vet.has(q.c)&&(q.n|0)<4?[{c:q.c,t:+q.t||0,n:clamp(q.n|0,1,3)}]:[]}).sort((a,b)=>b.n-a.n||a.t-b.t||(a.c<b.c?-1:1)),z=L[0];
  if(!z||z.n===1&&(z.t>this.t0||z.t===this.t0&&z.c>this.cod)){this.con='';return}
  if(this.con!==z.c){this.con=z.c;return}this.con='';await this.entra(z.c,1)}catch{}finally{this.oc=false}},
 /* ---- Dentro ---- */
 escucha(){const r=this.r;this.ut=performance.now();this.t=this.lat=this.ta=0;this.off.push(r.onPeers(ch=>{if(this.r===r)try{this.oye(ch)}catch(e){console.warn('red',e)}},()=>{if(this.r===r)this.corte()}))},
 oye(ch){const r=this.r,ps=(Array.isArray(ch?.peers)?ch.peers:r.peers()).filter(p=>!p.sameTab),D=p=>p.presence&&typeof p.presence==='object'?p.presence:{};if(this.role==='h')this.oyeH(ps,D);else this.oyeG(ps,D)},
 oyeH(ps,D){let cam=false;
  for(const p of ps){const d=D(p),id=typeof d.id==='string'?d.id.slice(0,40):'';if(!id||id===YO)continue;let i=this.S.findIndex(z=>z&&z.id===id);
   if(i<0){if(this.fase!=='lobby'||d.host||typeof d.nm!=='string')continue;if(d.pv!==VER){if(this.noV!==p.peer){this.noV=p.peer;this.manda({no:id})}continue}
    /* con amigos, el primero que entra va contigo; en la cola se reparten los lados */
    i=(this.am?[2,1,3]:[1,2,3]).find(j=>!this.S[j]);if(i===undefined)continue;this.S[i]={id,peer:p.peer,...net.clean(d),seen:0,callado:0,afk:0};this.ult=Date.now();cam=true;snd('put')}
   const z=this.S[i];if(z.peer!==p.peer){if(!z.gone)continue;z.peer=p.peer}z.gone=0;this.leeH(z,i,d)}
  for(let i=1;i<4;i++){const z=this.S[i];if(!z?.id||z.gone||ps.some(p=>p.peer===z.peer))continue;if(this.fase==='lobby'){this.S[i]=null;cam=true}else z.gone=.001}
  if(cam){this.manda({as:this.as()});this.anuncia();sala2()}if(this.fase==='lobby')this.quizas()},
 leeH(z,i,d){if(d.lst===this.par&&this.fase==='lobby'&&!z.lis){z.lis=1;sala2()}
  if(d.k!==z.k){z.k=d.k;z.callado=0}
  if(Array.isArray(d.em)&&d.em[0]!==z.em){z.em=d.em[0];if(i===2&&ctx?.type==='duos')emote(2,d.em[1]|0)}
  if(this.fase!=='juego'||!G||G.over!==null)return;if(i===2)this.apunta(d.ap);if(d.bye===this.par){if(!z.fuera){z.fuera=1;this.pasaMaq(i,'se ha ido')}return}
  if(z.maq&&!z.fuera&&!z.quieto)this.vuelve(i);
  if(Array.isArray(d.acts))for(const a of d.acts.slice(-8)){if(!Array.isArray(a)||!Number.isInteger(a[0])||a[0]<=z.seen||!Array.isArray(a[1]))continue;z.seen=a[0];z.callado=z.afk=0;if(G.pl[i].ai)this.vuelve(i);const q=a[1];
   if(q[0]===1)turn(i,+q[1],+q[2]);else{const n=q[1]|0;if(n>=0&&n<HAND&&G.pl[i].hand[n]===KEYS[q[2]|0])play(i,n,+q[3],+q[4])}}},
 oyeG(ps,D){let h=ps.find(p=>p.peer===this.hp);if(!h){const c=ps.find(p=>{const d=D(p);return d.host&&d.m==='duos'&&(!this.hid||d.id===this.hid)});if(c){h=c;this.hp=c.peer;this.hid=String(D(c).id||'')}}
  if(!h){if(this.hp){if(this.fase==='lobby'){this.hp=null;this.sinSala()}else this.hgone=this.hgone||.001}return}this.hgone=0;const d=D(h);
  if(d.pv!==VER||d.no===YO){if(this.cola){this.vet.add(this.cod);this.hp=null;this.hid='';this.sin=99}else this.aviso('Tenéis versiones distintas del juego. Cerradlo y volved a abrirlo todos.');return}
  const as=Array.isArray(d.as)?d.as.slice(0,4):[],si=as.indexOf(YO);
  if(si<1){if(this.fase==='lobby'&&this.par&&d.par>this.par){this.sinSala('Ya han empezado otra sin ti.');return}if(this.fase==='lobby'&&(as.filter(Boolean).length>3||d.st)&&!this.par){if(this.cola){this.vet.add(this.cod);this.hp=null;this.hid='';this.sin=99}else this.aviso('Esa partida ya está completa.')}return}
  const cam=si!==this.si||as.join()!==this.asv;this.si=si;this.asv=as.join();
  if(this.fase==='lobby'){const nu=[0,1,2,3].map(s=>{if(s===si)return{id:YO,...yo2(),lis:this.lis};const p=as[s]&&ps.find(p=>D(p).id===as[s]);return p?{id:as[s],...net.clean(D(p)),lis:s?D(p).lst===this.par:d.lst===this.par}:null}),f=nu.map(z=>z?z.nm+z.av+!!z.lis:'').join('|');this.S=nu;if(cam||f!==this.fs){if(this.fs&&cam)snd('put');this.fs=f;sala2()}}
  /* arranca: llega una partida con otro número */
  if(this.fase==='lobby'&&Number.isInteger(d.par)&&d.par>this.par&&d.st){this.par=d.par;this.tc=-1;const bt=d.bt&&typeof d.bt==='object'?d.bt:{},J=[0,1,2,3].map(j=>{const s=j^si;if(this.S[s])return this.S[s];const b=Array.isArray(bt[s])?bt[s]:[],c=net.clean({nm:b[0],av:b[1]});return{...c,maq:1,falta:!!as[s]&&!b.length}});
   this.arranca(J,tiene(MAPS,d.map)?d.map:'llano',clamp(d.mu|0,0,6))}
  if(this.fase!=='juego')return;
  /* el último en entrar puede llegar después de que empiece la partida: en cuanto se sabe quién es, su nombre, su cara y sus aspectos */
  if(ctx?.type==='duos'&&ctx.jug?.some(z=>z?.falta)){let n=0;for(let j=1;j<4;j++){const z=ctx.jug[j],p=z.falta&&ps.find(p=>D(p).id===as[j^si]);if(!p||typeof D(p).nm!=='string')continue;const c=net.clean(D(p));Object.assign(z,{nm:c.nm,av:c.av,asp:c.asp,falta:false});n++}
   if(n){hudDuos();const L=rivales(ctx);ctx.rn=L.map(r=>r.n).join(' y ');$('n1').textContent=ctx.rn;V.icon($('av1'),L[0].av,1);hay('av3',e=>V.icon(e,L[1].av,1));V.aspectos(misAsp(),ctx.jug[1].asp||{})}}
  const com=as[si^2],p2=com&&ps.find(p=>D(p).id===com);if(p2||(si^2)===0){const q=(si^2)===0?d:D(p2);this.apunta(q.ap);if(Array.isArray(q.em)&&q.em[0]!==this.emA){this.emA=q.em[0];emote(2,q.em[1]|0)}}
  if(!G||G.over!==null)return;if(d.bye===this.par){this.solo('El anfitrión se ha ido. Sigue la máquina.');return}
  if(Number.isInteger(d.mq)&&d.mq!==this.mq){const a=this.mq??0;this.mq=d.mq;for(let j=1;j<4;j++){const s=j^si,m=d.mq>>s&1;if(m!==(a>>s&1))this.cambia(j,m)}}
  if(d.st&&d.par===this.par&&d.st.c>this.tc){this.tc=d.st.c;this.hcal=0;const v=Array.isArray(d.mv)&&d.mv[4]===this.par&&d.mv[si];if(Array.isArray(v)&&KEYS[v[0]|0]&&Number.isFinite(v[1]))G.mv=[KEYS[v[0]|0],clamp(Math.round(v[1]),1,100)];dec(d.st,G)}},
 /* el compañero está apuntando: se ve su carta en el campo antes de que la suelte */
 apunta(a){if(!Array.isArray(a)||!KEYS[a[0]|0]||!Number.isFinite(a[1])||!Number.isFinite(a[2])){this.apA=null;return}const g=this.si&1;this.apA={k:KEYS[a[0]|0],x:clamp(g?C-a[1]:a[1],0,C-.01),y:clamp(g?R-a[2]:a[2],0,R-.01)}},
 xy(a,b){return this.si&1?[+(C-a).toFixed(2),+(R-b).toFixed(2)]:[+a.toFixed(2),+b.toFixed(2)]},
 act(a){this.acts=[...this.acts,[++this.n,a]].slice(-6);this.manda({acts:this.acts})},
 juegaCarta(i,k,a,b){this.act([0,i,KEYS.indexOf(k),...this.xy(a,b)])},
 gira(a,b){this.act([1,...this.xy(a,b)])},
 /* ---- Empezar ---- */
 lista(){this.lis=true;this.manda({lst:this.par});if(this.S[this.si])this.S[this.si].lis=1;sala2();this.quizas()},
 /* tras una partida: vuelve a empezar cuando lo han pedido todos los que quedan */
 quizas(){if(this.role!=='h'||this.fase!=='lobby')return;const H=this.S.filter(z=>z?.id);if(H.length===4&&(!this.par||H.every(z=>z.lis))||this.par&&H.length>1&&!this.cola&&H.every(z=>z.lis))this.start()},
 cambiaEq(){if(this.role!=='h'||this.fase!=='lobby')return;const[,a,b,c]=this.S;[this.S[1],this.S[2],this.S[3]]=[c,a,b];this.manda({as:this.as()});snd('ui');sala2()},
 start(){if(this.role!=='h'||this.fase!=='lobby')return;/* quien sigue mirando el resultado no entra en la siguiente */if(this.par)this.S=this.S.map((z,i)=>i&&z&&!z.lis?null:z);if(this.humanos()<2){local2();return}this.par++;const M=maquinas2(3),bt={};for(let i=1;i<4;i++){if(!this.S[i]){this.S[i]=M.pop();bt[i]=[this.S[i].nm,this.S[i].av]}else Object.assign(this.S[i],{seen:this.S[i].seen||0,callado:0,afk:0,fuera:0,quieto:0,maq:0,lis:0})}SONQ.length=0;this.bt=bt;this.mu=ARENAS[arenaDe(P.tro)].w%7;this.map=pick(MAPAS2);this.mq=[1,2,3].reduce((s,i)=>s|(this.S[i].maq?1<<i:0),0);
  this.arranca(this.S.map(z=>({...z})),this.map,this.mu);G.pre=4.7;this.anuncia();this.manda(this.foto())},
 foto(){return{as:this.as(),bt:this.bt,mq:this.mq,map:this.map,mu:this.mu,par:this.par,lst:null,mv:null,st:enc()}},
 arranca(J,map,w){this.fase='juego';this.lis=false;this.fs='';if(this.role==='g'){this.mq=undefined;net.central({open:null,cola:null,q:null});this.manda({lst:null})}this.hgone=this.hcal=0;this.apA=null;this.ut=performance.now();begin({type:'duos',role:this.role,si:this.si,jug:J,map,w,am:this.am});if(this.role==='g')this.mq=J.reduce((s,z,j)=>s|(z.maq?1<<(j^this.si):0),0)},
 /* ---- Mientras se juega ---- */
 cambia(j,m){const z=ctx?.jug?.[j];if(!z)return;z.maq=m?1:0;hudDuos();say(m?`La máquina juega por ${z.nm}`:`${z.nm} ha vuelto`,2)},
 pasaMaq(i,t){const z=this.S[i],p=G.pl[i];if(z.maq)return;z.maq=1;p.ai=cerebro2();p.th=.6;this.mq|=1<<i;this.manda({mq:this.mq});ctx.jug[i].maq=1;hudDuos();say(`${z.nm} ${t}. Juega la máquina.`,2.4)},
 vuelve(i){const z=this.S[i];z.afk=z.quieto=0;if(!z.maq)return;z.maq=0;G.pl[i].ai=null;this.mq&=~(1<<i);this.manda({mq:this.mq});this.cambia(i,0)},
 mira(){let a=null;for(const p of ptr.values())if(p.drag){const[x,y]=aimAt(p);if(x>=0&&y>=0&&x<C&&y<R)a=[KEYS.indexOf(G.pl[0].hand[p.i]),...this.xy(x,y).map(v=>Math.round(v*10)/10)]}const s=String(a);if(s===this.aps)return;this.aps=s;return a},
 tick(dt){this.t+=dt;if(this.recon){say('Sin conexión. Volviendo…',.4);return}
  const n=performance.now(),s=Math.min(1.1,(n-this.ut)/1000);this.ut=n;let ap;if((this.ta+=dt)>.15){this.ta=0;ap=this.mira()}
  if(this.role==='h'){if(ap!==undefined)this.ap=ap;if(this.t>.066){this.t=0;this.manda({st:enc(),ap:this.ap||null})}
   if(this.r?.connected?.()===false)return;
   for(let i=1;i<4;i++){const z=this.S[i];if(!z?.id||z.maq)continue;z.callado+=s;if(z.gone)z.gone+=s;if(z.gone>5||z.callado>CALLADO){this.pasaMaq(i,'no tiene conexión');continue}
    /* parado con el maná lleno: la máquina echa una mano, y en cuanto toque algo vuelve a jugar él */
    if(G.pre<=0&&G.pl[i].m>9.9){if((z.afk+=s)>PARADO&&!G.pl[i].ai){G.pl[i].ai=cerebro2();G.pl[i].th=.5;this.mq|=1<<i;this.manda({mq:this.mq});ctx.jug[i].maq=1;z.maq=1;z.quieto=1;hudDuos();say(`${z.nm} está parado. Juega la máquina.`,2.4)}}else z.afk=0}}
  else{if((this.lat+=dt)>1.5||ap!==undefined){if(this.lat>1.5){this.lat=0;this.k=(this.k||0)+1}this.manda({k:this.k||0,...(ap!==undefined?{ap}:{})})}
   if(this.r?.connected?.()===false){say('Sin conexión. Volviendo…',.4);return}this.hcal+=s;if(this.hgone)this.hgone+=s;
   if(this.hgone>CAIDA||this.hcal>CALLADO)this.solo('Se ha ido el anfitrión. Sigue la máquina.');else if(this.hgone||this.hcal>2.5)say('Esperando al anfitrión',.4)}},
 /* el anfitrión ya no está, o me he quedado sin red: la partida sigue en este móvil con máquinas */
 solo(t){if(!ctx||G.over!==null)return;if(this.role==='g')toma(G);for(let i=1;i<4;i++){G.pl[i].ai=cerebro2();G.pl[i].th=.4+i*.4;ctx.jug[i].maq=1}ctx.role=null;this.leave();hudDuos();say(t,2.6)},
 juega(){return!!(this.r||this.recon)&&!!ctx?.role&&ctx.type==='duos'&&mode==='play'},
 async corte(){this.suelta();if(!this.juega()){this.r=null;if(this.fase&&!ctx)this.sinSala();return}if(this.recon)return;this.recon=true;this.r=null;const k=this.tk,t0=performance.now(),vivo=()=>k===this.tk&&ctx?.role&&mode==='play';
  while(vivo()&&performance.now()-t0<CAIDA*1000){try{if(!net.room)await conTope(net.init(),2500);if(!net.room)throw 0;const r=await conTope(net.room.join('t-'+this.cod.toLowerCase()),2500);if(!vivo()){r.leave();break}
    this.r=r;await this.manda({...this.me(),...(this.role==='h'?{host:1,m:'duos',...this.foto()}:{acts:this.acts,k:this.k=(this.k||0)+1})});this.recon=false;this.hp=null;this.escucha();say('Conexión recuperada',1.2);return}catch{await espera(600)}}
  this.recon=false;if(vivo())this.solo('Se ha cortado la conexión. Sigue la máquina.')},
 /* ---- Al acabar ---- */
 end(){const r=this.r;if(!r)return;if(this.role==='h'&&G){const st=enc(),par=this.par,mv=[0,1,2,3].map(i=>{const m=mejorDe(i);return m?[KEYS.indexOf(m[0]),m[1]]:0});mv.push(par);this.manda({st,mv});[350,1000].forEach((q,i)=>setTimeout(()=>{if(this.r===r&&this.par===par)this.manda({st,fi:i+1})},q))}
  this.ap=this.apA=null;setTimeout(()=>{if(this.r===r&&this.fase==='juego'&&mode!=='play')this.leave()},90000)},
 quit(){const r=this.r;this.manda({bye:this.par});this.r=null;this.leave();if(r)setTimeout(()=>{try{r.leave()}catch{}},1500)},
 sigue(){return!!(this.r&&(this.role==='h'?this.S.some((z,i)=>i&&z?.id&&!z.gone&&!z.fuera):this.hp&&!this.hgone))},
 /* Otra con los mismos: se vuelve a la sala, los huecos quedan libres y empieza cuando todos lo han pedido */
 otra(){ctx=null;mode='menu';menu('inicio',1);this.fase='lobby';this.ult=Date.now();this.t0=Date.now();if(this.role==='h'){this.S=this.S.map((z,i)=>i&&(!z?.id||z.gone||z.fuera)?null:{...z,maq:0,lis:i?z.lis:0});this.manda({as:this.as(),st:null,mv:null,bt:null})}this.lista();this.anuncia();if(this.r)try{this.oye()}catch{}},
 sinSala(t='Quien creó la partida se ha ido.'){this.leave();if(ctx||mode!=='menu')return;modal('<h2>2 contra 2</h2><p>'+t+'</p><button class="gold go" id="ok">Buscar otra</button><button id="no">Inicio</button>');$('ok').onclick=()=>cola2();$('no').onclick=close}};
/* La red de la partida en marcha: la de parejas de cuatro o la de siempre */
const red=()=>ctx?.type==='duos'?duos:net;
/* ---- Partida solo en este móvil, con tres máquinas ---- */
function local2(){duos.leave();const M=maquinas2(3);empezar({type:'duos',si:0,jug:[yo2(),...M],map:pick(MAPAS2),w:ARENAS[arenaDe(P.tro)].w%7})}
/* ---- Sala de espera: los cuatro sitios, y lo que puede hacer cada uno ---- */
let iv2=0;
function sala2(){if(ctx||duos.fase!=='lobby')return;const d=duos,h=d.role!=='g',J=[0,1,2,3].map(j=>d.S[j^d.si]),n=d.humanos(),re=d.par>0,
  cara=(z,j)=>`<span class="fa ${j&1?'r':''} ${z?'':'q'}">${z?avc(z.av,j&1,'',150,130):'<u>?</u>'}<b>${z?esc(z.nm)+(re&&z.lis?' ✓':''):j===2?'Compañero':'Rival'}</b></span>`;
 const abierta=$('sal2');if(!abierta){modal('<div id="sal2"></div>',{fix:1,close:()=>{clearInterval(iv2);if(!ctx)duos.leave()}});clearInterval(iv2);d.seg=0;iv2=setInterval(reloj2,500)}
 $('sal2').innerHTML=`<h2>2 contra 2</h2>${d.am&&d.cod&&!re?`<div class="num code">${d.cod}</div><small class="pw">Pasa este código a tus amigos</small>${enlBoton()}`:''}<div class="enf cua"><div>${cara(J[1],1)}${cara(J[3],3)}</div><i class="num">VS</i><div>${cara(J[0],0)}${cara(J[2],2)}</div></div><div class="busca"><b id="bq" role="status"></b><i class="num" id="bt" aria-hidden="true"></i></div><p class="pw">Los sitios vacíos los lleva la máquina. Las cartas de todos van a nivel 1.</p>${h?`<button class="gold go" id="ya2">${n>1?'Empezar ya':'Jugar con la máquina'}</button>`:''}${h&&d.am&&!re?`<div class="par">${n>1?'<button id="ce2">Cambiar equipos</button>':''}<button id="gt2" aria-pressed="${!!d.cola}">${d.cola?'Buscando más gente':'Buscar más gente'}</button></div>`:''}<button id="can">${re?'Inicio':'Cancelar'}</button>`;paint($('sal2'));reloj2(1);
 if(d.cod)enlPon(d.cod);if($('ya2'))$('ya2').onclick=()=>{audio();if(!duos.r)local2();else duos.start()};if($('ce2'))$('ce2').onclick=()=>duos.cambiaEq();if($('gt2'))$('gt2').onclick=()=>{snd('ui');duos.cola=duos.cola?0:1;duos.t0=Date.now();duos.anuncia();sala2()};$('can').onclick=()=>{snd('ui');close()}}
/* En la cola empieza sola: poco si no hay nadie conectado, algo más si ya se ha juntado gente */
function reloj2(s){if(ctx||duos.fase!=='lobby'||!$('sal2')){clearInterval(iv2);return}const d=duos,n=d.humanos();if(s!==1){d.seg+=.5;d.mirar()}
 const t=d.role==='g'?d.hp?d.par?'Esperando a los demás':`Sois ${n}. Empieza enseguida`:'Entrando':d.par?'Esperando a los demás':d.am&&!d.cola?n>1?`Sois ${n}. Empieza cuando quieras`:'Esperando a tus amigos':n>1?`Sois ${n}. Buscando más`:'Buscando gente';if($('bq').textContent!==t)$('bq').textContent=t;$('bt').textContent=(d.seg/60|0)+':'+String(d.seg%60|0).padStart(2,'0');
 if(d.role!=='h'||!d.r||d.am)return;const g=net.room?.peers?.().filter(p=>!p.sameTab).length||0,q=(Date.now()-d.ult)/1000;if(n>1?q>12:q>(g?16:6))d.start()}
function cola2(){if(!deckOk()||sinAire(cola2))return;guardaModo('duos');if(SINRED){local2();return}duos.empieza(0)}
