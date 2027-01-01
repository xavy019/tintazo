/* ================= Tutorial guiado =================
   Dos lecciones jugadas y un paseo corto por el menú. La partida se congela mientras se explica y sigue al hacer lo que se pide.
   P.tu = {b: 0 nada · 1 primera lección hecha · 2 menú visto · 3 segunda lección hecha · 4 todo}. A quien ya jugaba no le sale; se repite desde Ajustes.
   Paso: t texto · m modo ('toca' seguir, 'pon' carta k en x,y, 'gira' pieza, 'clic' en un elemento, 'corre' seg segundos sin parar) · f foco · a lo que pasa al llegar */
const MAZO0=['brochas','canon','bomba','muro','peonza','ballesta'],MZR=['brochas','muro','ballesta','peonza','canon','bomba'];
const Guia=(()=>{let L=null,i=0,S=null,cp=null,raf=0,t0=0,cor=0,alFin=null,campo=false;
 const tu=()=>P.tu||(P.tu={b:P.wins+P.loss>0||!P.first?4:0}),sube=n=>{tu();if(P.tu.b<n){P.tu.b=n;save()}};
 const cq=(x0,y0,x1,y1)=>{const p=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(z=>V.pantalla(...z)),X=p.map(z=>z[0]),Y=p.map(z=>z[1]);return{x:Math.min(...X),y:Math.min(...Y),w:Math.max(...X)-Math.min(...X),h:Math.max(...Y)-Math.min(...Y),r:14}},
  de=s=>{const e=typeof s==='string'?document.querySelector(s):s;if(!e)return null;const r=e.getBoundingClientRect();return r.width?{x:r.x-5,y:r.y-5,w:r.width+10,h:r.height+10,r:16}:null},
  ci=(x,y,q=1.7)=>{const a=V.pantalla(x,y),b=V.pantalla(x+q,y),d=Math.abs(b[0]-a[0]);return{x:a[0]-d,y:a[1]-d*.82,w:d*2,h:d*1.64,r:d}};
 /* deja la carta que pide la lección en la mano, con maná de sobra para ella */
 const enMano=k=>{const p=G.pl[0];let j=p.hand.indexOf(k);if(j<0){const q=p.q.indexOf(k),v=p.hand[1];p.hand[1]=k;if(q>=0)p.q[q]=v;j=1}p.m=Math.max(p.m,CARDS[k].c);return j};
 /* el rival de las lecciones: despacio, sin maná guardado y con poco que recuperar */
 const flojo=(d,mr)=>{const p=G.pl[1];p.ai={...BRAIN(d),r:0,st:{}};p.m=0;p.mr=mr;p.th=5};
 const malo=(k,x,y,o={})=>add(k,x,y,1,{q:1,f:.5,...(UN[k]||{b:1,r:.55,hp:40,life:99,ml:99}),...o});
 const L1=[
  {t:'¡Hola! Soy Gota. Esto es el campo: lo <b>azul</b> es tuyo y lo <b>rojo</b>, del rival.',f:()=>[de('#bw')],c:'guino'},
  {t:'Gana quien tenga <b>más campo de su color</b> cuando se acabe el tiempo. Arriba ves el reloj y cómo vais.',f:()=>[de('#time'),de('#bar')]},
  {t:'Abajo tienes tus <b>cartas</b>. La barra es el <b>maná</b>: se rellena solo, y cada carta gasta el número de su gota.',f:()=>[de('#h0 .mana'),de('#h0 .cards')]},
  {t:'Arrastra a los <b>Brochas</b> hasta el círculo.',m:'pon',k:'brochas',x:6,y:11.4},
  {t:'Son <b>tropas</b>: andan solas, pintan lo que pisan y pelean. Tú no las mueves.',m:'corre',s:3.4},
  {t:'Las tropas solo se sueltan <b>sobre tu color</b>. Cuanto más avance tu pintura, más adelante podrás ponerlas.',f:()=>[cq(0,R/2,C,R)]},
  {t:'Al usar una carta entra otra. Esta pequeña es la que <b>viene después</b>.',f:()=>[de('#h0 .next')]},
  {t:'¡Cuidado, te atacan! El <b>Cañón</b> es una <b>defensa</b>: se queda quieta y dispara. Ponlo en tu color.',m:'pon',k:'canon',x:4,y:13,f:()=>[ci(4.2,6.6,1.9)],a(){for(const x of[3.4,4.3,5.2])malo('brocha',x,6.8)}},
  {t:'El Cañón dispara él solo y pinta lo que alcanza.',m:'corre',s:4.6,a(){malo('canon',9,5,{cd:9,hp:400})},z(){for(const e of G.en)if(e.o&&e.k==='canon')e.hp=30}},
  {t:'Ese Cañón rojo molesta. La <b>Bomba</b> es un <b>hechizo</b>: cae en <b>cualquier sitio</b>, también en lo rojo.',m:'pon',k:'bomba',x:9,y:5},
  {t:'¡Bum! Fuera, y más campo para ti.',m:'corre',s:2.6},
  {t:'Recuerda: <b>tropas</b> para avanzar, <b>defensas</b> para aguantar y <b>hechizos</b> para rematar.',c:'guino'},
  {t:'Un truco: no gastes todo el maná de golpe. Si te atacan, querrás tener para defenderte.'},
  {t:'Ahora tú solo. Quedan <b>30 segundos</b>: acaba con más color que él.',f:()=>[de('#time'),de('#bar')],a(){G.left=30;G.pl[0].m=8},c:'guino',z(){flojo(.02,.16)}}];
 const L2=[
  {t:'Ahora, el mapa. Los <b>muros</b> cortan el paso y hacen rebotar la pintura.',f:()=>[cq(3,13,5,14),cq(7,6,9,7)]},
  {t:'Esto es una <b>fuente</b>. Si la pintas, tu maná se rellena más deprisa.',f:()=>[ci(1.5,7.5,1.2),ci(10.5,12.5,1.2)]},
  {t:'Quítale la suya: suelta la <b>Peonza</b> en el círculo.',m:'pon',k:'peonza',x:1.6,y:11},
  {t:'La Peonza avanza girando y lo mancha todo.',m:'corre',s:3.6,z(){for(const[a,b]of[[1.5,7.5]])if(own(a,b)!==0)blot(a,b,1,0)}},
  {t:'Y esto, un <b>bastión</b>: dispara para quien pinte su recinto. ¡Bombazo!',m:'pon',k:'bomba',x:8.5,y:7.5},
  {t:'¡Es tuyo! Ahora esa torre pinta para ti.',m:'corre',s:3},
  {t:'Pon un <b>Cañón</b> aquí.',m:'pon',k:'canon',x:6,y:12.5},
  {t:'Toca el Cañón para <b>girarlo</b> y que apunte a otro lado.',m:'gira',x:6,y:12.5},
  {t:'¿Ves la mancha a rayas? Está <b>cercada</b>: rodeada de azul y sin salida. En nada será tuya.',m:'corre',s:4.6,a(){blot(6,16.6,1.35,1);blot(3,16.4,.9,1)}},
  {t:'En los <b>últimos 30 segundos</b> tienes maná doble. Guarda algo para ese momento y ¡a ganar!',f:()=>[de('#time')],c:'guino',a(){G.left=45},z(){flojo(.03,.24)}}];
 const PASEO=[
  {t:'¡Carta nueva! Vamos a verla. Toca <b>Cartas</b>.',m:'clic',f:'[data-t="cartas"]',c:'risa'},
  {t:'Este es tu <b>mazo</b>: seis cartas que tú eliges. Empiezas con uno sencillo y barato.',f:()=>[de('.pn.blue .grid')]},
  {t:'Tienes copias para mejorar el <b>Cañón</b>. Tócalo.',m:'clic',f:'.pn.blue [data-c="canon"]',si:()=>puede('canon')&&P.coins>=UPC[lvOf('canon')]},
  {t:'Dale a <b>Mejorar</b>: más vida y más daño para siempre.',m:'clic',f:'#upg',si:()=>!!$('upg')&&!$('upg').disabled},
  {t:'¡Nivel 2! Mejora cartas siempre que puedas. Volvemos a <b>Inicio</b>.',m:'clic',f:'[data-t="inicio"]',a(){close()}},
  {t:'Ganar da <b>copas</b>. Con copas llegas a arenas nuevas y consigues más cartas.',f:()=>[de('#are')]},
  {t:'Y aquí caen los <b>cofres</b>, uno por victoria. Ábrelos para conseguir copias.',f:()=>[de('.cofs')]},
  {t:'¡Otra partida! Te enseño los trucos del mapa.',m:'clic',f:'#gl',c:'guino',fin(){sube(2);empezar({type:'lv',l:2,tu:2})}}];
 function capa(){if(cp)return;cp=document.createElement('div');cp.id='guia';cp.innerHTML='<svg aria-hidden="true"><defs><mask id="gmk"><rect width="100%" height="100%" fill="#fff"/><g id="gho" fill="#000"></g></mask></defs><rect width="100%" height="100%" fill="#0b1236" fill-opacity=".6" mask="url(#gmk)"/><g id="gar" fill="none" stroke="#ffe45c" stroke-width="4"></g></svg><div class="gb" role="status" aria-live="polite"><span class="gca"></span><p></p><div class="gpi"><em></em><button class="gsa">Saltar tutorial</button></div></div><svg class="gma" viewBox="0 0 60 80" aria-hidden="true"><path d="M22 8c0-9 13-9 13 0v25c2-6 11-5 11 2 3-4 10-2 10 4v17c0 14-9 21-20 21-9 0-14-4-18-11L6 47c-4-7 5-12 10-6l6 7z" fill="#fff" stroke="#1c2036" stroke-width="4" stroke-linejoin="round"/></svg>';document.body.append(cp);
  cp.addEventListener('pointerdown',e=>{if(e.target.closest('.gsa')||!S)return;e.stopPropagation();if(S.m==='pon'||S.m==='gira'||S.m==='corre')return});
  cp.addEventListener('click',e=>{if(e.target.closest('.gsa')){salta();return}if(!S||performance.now()-t0<350)return;if(!S.m){snd('ui');sig()}else if(S.m==='clic'){const r=de(S.f);if(r&&e.clientX>r.x&&e.clientX<r.x+r.w&&e.clientY>r.y&&e.clientY<r.y+r.h){const el=document.querySelector(S.f),f=S.fin;if(f){acaba();close();f()}else{el.click();setTimeout(sig,60)}}else agita()}})}
 const agita=()=>{const b=cp?.querySelector('.gb');if(!b)return;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');snd('no')};
 function quita(){cancelAnimationFrame(raf);cp?.remove();cp=null;L=S=null;document.body.classList.remove('guiado')}
 function acaba(){const f=alFin;alFin=null;quita();f?.()}
 function salta(){snd('ui');const enC=campo;if(enC){for(const s of L.slice(i))s.z?.();if(!G.pl[1].ai)flojo(.03,.24);G.left=Math.min(G.left,40)}else{sube(4);close();tab('inicio')}acaba()}
 function pon(){S=L[i];if(!S){acaba();return}if(S.si&&!S.si()){i++;pon();return}
  t0=performance.now();S.a?.();if(S.m==='pon'){enMano(S.k)}if(S.m==='corre')cor=S.s;capa();cp.dataset.m=S.m||'toca';cp.querySelector('.gca').innerHTML=caH(S.c||(S.m==='pon'?'risa':'guino'),0);cp.querySelector('.gb p').innerHTML=S.t;cp.querySelector('.gb em').textContent=!S.m?'Toca para seguir':'';const b=cp.querySelector('.gb');b.style.animation='none';void b.offsetWidth;b.style.animation='';if(S.m!=='corre')snd('pop');cancelAnimationFrame(raf);pinta()}
 function sig(){if(!S)return;S.z?.();i++;pon()}
 function pinta(){raf=requestAnimationFrame(pinta);if(!cp||!S)return;const fuera=campo&&mode!=='play';cp.hidden=fuera||campo&&document.hidden;if(fuera)return;
  let F=[];if(S.m==='pon'){const c=document.querySelectorAll('#h0 .card')[G.pl[0].hand.indexOf(S.k)],q=c&&de(c);F=[q,ci(S.x,S.y),...(S.f?S.f():[])]}else if(S.m==='gira')F=[ci(S.x,S.y,1.1)];else if(S.m==='clic')F=[de(S.f)];else if(S.f)F=S.f();F=F.filter(Boolean);
  if(S.m==='clic'&&F[0]&&(F[0].y<0||F[0].y+F[0].h>innerHeight))document.querySelector(S.f).scrollIntoView({block:'center'});
  const n=performance.now(),k=1+Math.sin(n/220)*.5,H=F.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.r}"/>`).join('');cp.querySelector('#gho').innerHTML=S.m==='corre'?'':H;cp.querySelector('#gar').innerHTML=S.m==='corre'?'':F.map(r=>`<rect x="${r.x-k*3}" y="${r.y-k*3}" width="${r.w+k*6}" height="${r.h+k*6}" rx="${r.r+k*3}"/>`).join('');
  /* el bocadillo se pone donde no tape lo señalado */
  const b=cp.querySelector('.gb'),h=b.offsetHeight,ar=F.length?Math.min(...F.map(r=>r.y)):innerHeight*.5,ab=F.length?Math.max(...F.map(r=>r.y+r.h)):innerHeight*.5;let y;if(S.m==='corre')y=Math.max(96,innerHeight*.13);else if(S.m==='pon'){/* si además hay un enemigo que mirar, el bocadillo va por debajo del círculo para no taparlo */const g=F[1]||F[0],B=g?g.y+g.h+16:0,T=F[0]?F[0].y-10:innerHeight;y=!g?120:F[2]&&B+h<T?B:g.y-h-18}else if(innerHeight-ab>h+26)y=ab+16;else if(ar>h+26)y=ar-h-16;else y=innerHeight*.5-h/2;b.style.top=clamp(y,8,innerHeight-h-8)+'px';
  const m=cp.querySelector('.gma');if(S.m==='pon'&&F[1]&&![...ptr.values()].some(p=>p.drag)){const u=(n-t0)/1000%2.1,v=u<.35?0:u<1.35?(u-.35):1,e=v*v*(3-2*v),A=[F[0].x+F[0].w/2,F[0].y+F[0].h*.45],B=[F[1].x+F[1].w*.62,F[1].y+F[1].h*.66];m.style.opacity=u>1.8?0:1;m.style.transform=`translate(${A[0]+(B[0]-A[0])*e-12}px,${A[1]+(B[1]-A[1])*e-4}px) scale(${u<.35?1.12-u*.35:1})`}else if((S.m==='clic'||S.m==='gira')&&F[0]){{const ab2=F[0].y+F[0].h>innerHeight-90,k2=Math.abs(Math.sin(n/260))*10;m.style.opacity=1;m.style.transform=ab2?`translate(${F[0].x+F[0].w/2-20}px,${F[0].y-14-k2}px) rotate(180deg)`:`translate(${F[0].x+F[0].w*.62}px,${F[0].y+F[0].h*.72+k2}px)`}}else m.style.opacity=0}
 function arranca(l,enC,f){quita();L=l;i=0;campo=enC;alFin=f;document.body.classList.toggle('guiado',!!enC);pon()}
 return{
  /* ¿está el tiempo parado? */para:()=>campo&&!!S&&S.m!=='corre',
  activa:()=>!!L,enCampo:()=>campo&&!!L,
  paso(dt){if(campo&&S?.m==='corre'){G.left=Math.max(G.left,40);G.pl[0].m=Math.min(10,G.pl[0].m);if((cor-=dt)<=0)sig()}},
  carta(j){if(!campo||!S)return true;if(S.m==='corre')return false;if(S.m!=='pon'){return false}if(G.pl[0].hand[j]!==S.k){agita();return false}return true},
  deja(j,a,b){if(!campo||!S)return true;if(S.m!=='pon'||G.pl[0].hand[j]!==S.k)return false;if(Math.hypot(a-S.x,b-S.y)>2.6){agita();sel[0]=null;return false}return[S.x,S.y]},
  puesta(){if(campo&&S?.m==='pon')sig()},
  girada(){if(campo&&S?.m==='gira')sig()},gira:()=>campo&&S?.m==='gira',
  empieza(c){if(c.type!=='lv')return;if(c.ini)arranca(L1,true,()=>{});else if(c.tu===2)arranca(L2,true,()=>{})},
  ajusta(c,o){if(c.type!=='lv'||!(c.ini||c.tu===2))return;o.decks=[[...MAZO0],[...MZR]];o.lv=[{all:c.ini?2:Math.max(2,lvOf('canon'))},{all:1}];o.ai=[null,null];o.boss=null;o.mod=null;o.sinB=1;o.pre=0;o.map=c.ini?'llano':'escuela';o.mr=c.ini?[1.3,.35]:[1.25,.45];o.time=60},
  fin(c){if(c.type!=='lv')return;if(c.ini)sube(1);else if(c.tu===2)sube(3);if(L)quita()},
  paseo(f){if(tu().b!==1)return false;arranca(PASEO,false,f);return true},
  repite(){close();P.tu={b:0};save();empezar({type:'lv',l:1,ini:1,rep:1})},
  quita,estado:tu,get i(){return i},get S(){return S}}})();
