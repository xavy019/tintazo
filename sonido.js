/* ================= Sonido =================
   Los efectos son grabaciones montadas por capas (son_*.mp3, lista GRAB; se hacen con herramientas/sonidos) y, si alguna no llega, suena su receta sintetizada.
   La música es toda síntesis. Cada receta y cada nota de instrumento se cocina una vez en un búfer (fuera del hilo del juego) y después sonar cuesta una o dos piezas de audio en vez de diez. Al cocinar se mide el volumen y se ajusta al de su grupo:
   para cambiar la mezcla se toca CAT, no cada receta. Se mide con pruebas/sonidos.py. */
let ac=null,mg,mu,rv,nb,mt=0,ms=0,bajoF,bajoM,buses=null;
const FM=44100,OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext,hz=m=>440*2**((m-69)/12);
/* v: volumen que debe tener (dB, como suena en el altavoz de un móvil) · p: prioridad · m: voces a la vez · b: salida (0 seca y se aparta en las explosiones, 1 normal, 2 con sala)
   d: cuánto se aparta la música (1 nada) y h: durante cuánto */
const CAT={ambiente:{v:-43,p:0,m:2,b:1},fino:{v:-37,p:1,m:4,b:0},tiro:{v:-31,p:2,m:4,b:0},golpe:{v:-28,p:3,m:4,b:0},carta:{v:-25,p:5,m:3,b:1},toque:{v:-28.5,p:6,m:3,b:1},boom:{v:-14.5,p:7,m:3,b:2,d:.16,h:.34},premio:{v:-23,p:8,m:4,b:2,d:.42,h:.4},aviso:{v:-21.5,p:9,m:3,b:1,d:.6,h:.3}};
const VOCES=18;
/* La música respira con la partida: por debajo de los golpes al empezar, un paso más con el maná doble y arriba del todo en los diez últimos segundos */
const NIVM={menu:.72,juego:.5,doble:.62,final:.95};let nivM='';
function musNivel(n){if(n===nivM||!ac)return;nivM=n;const t=ac.currentTime,p=mu.gain;p.cancelScheduledValues(t);p.setTargetAtTime(NIVM[n],t,n==='final'?.5:.8)}
function audio(){if(ac){if(ac.state!=='running')ac.resume?.()?.catch?.(()=>{});return}
 try{ac=new AudioContext();const G1=(v,a)=>{const z=ac.createGain();z.gain.value=v;if(a)z.connect(a);return z};
 /* salida: compresor suave y, al final, una curva que redondea los picos para que nunca recorte */
 const ws=ac.createWaveShaper(),cu=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i-1024)/512,a=Math.abs(x);cu[i]=Math.sign(x)*(a<.6?a:.6+.26*Math.tanh((a-.6)/.26))}/* techo en .86: queda algo más de 1 dB libre para que no cruja en ningún altavoz */ws.curve=cu;ws.connect(ac.destination);
 const cp=ac.createDynamicsCompressor();cp.threshold.value=-9;cp.knee.value=8;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.14;cp.connect(G1(.52,ws));
 mg=G1(1,cp);bajoF=G1(1,cp);bajoM=G1(1,cp);mu=G1(NIVM.menu,bajoM);nivM='menu';const gr=G1(1,cp);
 rv=ac.createConvolver();rv.connect(G1(1,cp));sala(.7,.5);mg.connect(G1(.16,rv));gr.connect(G1(.42,rv));mu.connect(G1(.14,rv));
 /* cinco posiciones fijas de izquierda a derecha por salida: así una voz no necesita su propio paneo */
 buses=[bajoF,mg,gr].map(s=>[-.6,-.3,0,.3,.6].map(p=>{if(!p||!ac.createStereoPanner)return s;const z=ac.createStereoPanner();z.pan.value=p;z.connect(s);return z}));
 pulso||=setInterval(music,110)}catch{ac=null}}
let pulso=0;
/* sala: eco del sitio donde se juega. d segundos, br brillo */
function sala(d,br){if(P.set.bat)d=Math.min(d,.5);const L=ac.sampleRate*d|0,b=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const z=b.getChannelData(c);let y=0;for(let i=0;i<L;i++){const q=i/L,a=br*(1-q*.75);y+=(Math.random()*2-1-y)*a;z[i]=y*(1-q)**3}}rv.buffer=b}
/* al irse a otra aplicación, silencio y sin gastar batería */
document.addEventListener('visibilitychange',()=>{if(!ac)return;const p=document.hidden?ac.suspend?.():ac.resume?.();p?.catch?.(()=>{})});
/* el primer toque, donde sea, despierta el sonido */
addEventListener('pointerup',()=>{if(ac||P.set.mus||P.set.sfx)audio()},{passive:true});

/* ---- Cocina: con qué se hacen los sonidos ----
   o(onda, Hz al empezar, Hz al acabar, duración, volumen, retraso, extras) · n(duración, volumen, filtro de, a, tipo, q, retraso, extras) · k: cuerda pulsada
   extras: at ataque · su parte que se mantiene antes de caer · fl filtro [tipo,de,a,q] · tr trémolo [Hz,cuánto] · vb vibrato [Hz,centésimas] */
const mesa=c=>{const sal=c.createGain();sal.connect(c.destination);
 const rampa=(p,a,b,z,d)=>{p.setValueAtTime(a,z);if(b!==a)p.exponentialRampToValueAtTime(Math.max(1,b),z+d)};
 const pon=(s,d,v,z,{at=.003,su=0,fl,tr}={})=>{let u=s;const g=c.createGain(),p=g.gain;
  if(fl){const f=c.createBiquadFilter();f.type=fl[0];rampa(f.frequency,fl[1],fl[2]||fl[1],z,d);f.Q.value=fl[3]||.8;u.connect(f);u=f}
  if(tr){const h=c.createGain(),l=c.createOscillator(),q=c.createGain();h.gain.value=1-tr[1]/2;l.frequency.value=tr[0];q.gain.value=tr[1]/2;l.connect(q);q.connect(h.gain);l.start();u.connect(h);u=h}
  p.setValueAtTime(0,z);p.linearRampToValueAtTime(v,z+at);if(su)p.setValueAtTime(v,z+Math.max(at,d*su));p.exponentialRampToValueAtTime(v*.0015,z+d);p.setValueAtTime(0,z+d);u.connect(g);g.connect(sal);s.start(z);s.stop(z+d+.01)};
 const o=(ty,a,b,d,v,z=0,op={})=>{const s=c.createOscillator();s.type=ty;rampa(s.frequency,a,b,z,d);if(op.vb){const l=c.createOscillator(),q=c.createGain();l.frequency.value=op.vb[0];q.gain.value=op.vb[1];l.connect(q);q.connect(s.detune);l.start()}pon(s,d,v,z,op)};
 const n=(d,v,a,b,ty='lowpass',q=.8,z=0,op={})=>{const s=c.createBufferSource();if(!nb){nb=c.createBuffer(1,FM*3,FM);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}s.buffer=nb;s.loop=true;s.loopEnd=3;const st=s.start.bind(s),of=Math.random()*2;s.start=t=>st(t,of);pon(s,d,v,z,{at:.001,...op,fl:[ty,a,b,q]})};
 const k=(f,d,v,z=0,br=.5,op={})=>{const N=FM/f|0,L=d*FM|0,b=c.createBuffer(1,L,FM),x=b.getChannelData(0);let y=0;for(let i=0;i<N;i++)x[i]=y+=(Math.random()*2-1-y)*.55;for(let i=N+1;i<L;i++)x[i]=(x[i-N]*(1-br)+x[i-N-1]*br)*.997;const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=f*(N+br)/FM;pon(s,d*.98,v,z,op)};
 return{o,n,k}};
const cuece=(d,fn,i)=>new Promise((ok,no)=>{const c=new OAC(1,Math.ceil(d*FM),FM);fn(mesa(c),i);c.oncomplete=e=>ok(e.renderedBuffer);c.startRendering()?.catch?.(no)});
/* volumen percibido: quita los graves que un móvil no da y busca los 200 ms más fuertes */
const mideV=x=>{const N=441,B=[];let p=0,a=0,b=0,q=0;for(let i=0;i<x.length;i+=N){let e=0;for(let j=i;j<Math.min(i+N,x.length);j++){const v=x[j];a=.9723*(a+v-p);p=v;b=.9723*(b+a-q);q=a;e+=b*b+.12*v*v}B.push(e)}let m=0,s=0;for(let i=0;i<B.length;i++){s+=B[i]-(B[i-20]||0);m=Math.max(m,s)}return 10*Math.log10(m/(N*20)+1e-12)};

/* ---- Recetas ----
   id:[grupo, duración, variantes, receta, extras] · extras: t=1 es una nota y se cambia de tono para ir con la canción · v dB de más o de menos */
const NO=(o,L,ty='triangle',d=.3,v=.5,pa=.06,z=0,op)=>L.forEach((m,i)=>{o(ty,hz(m),hz(m),d,v,z+i*pa,op);o('sine',hz(m)*2.76,hz(m)*2.76,d*.3,v*.22,z+i*pa)});
const FX={
 /* bola que bota: goma y una burbuja de pintura detrás */
 bote:['fino',.1,5,({o,n},i)=>{const w=[1,1.12,.89,1.26,.79][i];o('sine',560*w,310*w,.03,.5);o('sine',440*w,1020*w,.055,.9,.013);n(.018,.4,2600,900,'bandpass',1.2)}],
 pop:['fino',.08,3,({o,n},i)=>{const w=[1,.93,1.08][i];o('sine',480*w,930*w,.05,.8);n(.014,.25,3200,1500,'bandpass',2)}],
 /* mancha pequeña: chasquido mojado y dos gotas */
 hit1:['fino',.17,5,({o,n},i)=>{const w=[1,1.15,.87,1.3,.94][i];n(.085,.9,2300*w,480,'bandpass',1.1);n(.025,.5,5200,2600,'bandpass',.9);o('sine',310*w,680*w,.06,.6,.014);o('sine',720*w,1420*w,.035,.25,.06+i*.006)}],
 hit:['golpe',.34,3,({o,n},i)=>{const w=[1,.88,1.14][i];n(.16,1,2600*w,380,'bandpass',.9);n(.04,.6,5600,2200,'bandpass',.8);o('triangle',420*w,130*w,.11,.6);[.05,.1,.16].forEach((z,j)=>o('sine',(420+j*170)*w,(860+j*300)*w,.05,.35-j*.08,z))}],
 shot:['tiro',.22,4,({o,n},i)=>{const w=[1,.93,1.07,.97][i];n(.016,.6,5000,2400,'bandpass',.8);o('sine',460*w,120*w,.11,1);o('triangle',690*w,210*w,.06,.5);n(.08,.8,2500,480,'bandpass',.9);n(.15,.4,760*w,320,'bandpass',4,.01)},{v:3.5}],
 tick:['fino',.1,4,({o,n},i)=>{const w=[1,1.1,.92,1.2][i];n(.055,.8,5400*w,2400,'bandpass',1.7);o('triangle',980*w,560*w,.04,.5)},{v:2}],
 /* flecha: cuerda que vibra y aire */
 flecha:['tiro',.3,3,({o,n,k},i)=>{const w=[1,1.09,.93][i];k(233*w,.16,1,0,.42);o('triangle',520*w,390*w,.07,.35);n(.2,.7,4600,1300,'bandpass',2.4,.02,{at:.035})}],
 laser:['tiro',.34,2,({o,n},i)=>{const w=i?.94:1;n(.03,.6,8000,4000,'bandpass',1);o('sawtooth',1900*w,230*w,.28,.45,0,{fl:['lowpass',6000,900,3]});o('square',952*w,116*w,.28,.22,.004,{fl:['lowpass',5000,800,2]});n(.24,.3,6500,1700,'bandpass',2)}],
 zap:['tiro',.28,4,({o,n},i)=>{for(let j=0;j<6;j++)o('sawtooth',rnd(900,2700),rnd(220,600),.035,.5,j*.031+rnd(0,.014),{fl:['bandpass',2600,1300,.9]});n(.2,.55,6800,2800,'bandpass',.9,0,{tr:[47+i*6,.95]})}],
 prisma:['tiro',.55,2,({o,n},i)=>{NO(o,i?[79,81,88]:[79,84,88],'triangle',.34,.5,.045);[79,84,88].forEach((m,j)=>o('sine',hz(m)*1.006,hz(m)*1.006,.42,.25,j*.045));n(.4,.12,3500,9000,'highpass',.8,.03,{at:.1})},{t:1}],
 hechizo:['tiro',.4,3,({o,n},i)=>{[76,81,86].forEach((m,j)=>{const f=hz(m+[0,3,-2][i]);o('sine',f*.8,f*1.5,.13,.6,j*.055);o('triangle',f*1.5,f*1.5,.16,.2,j*.055+.05)});n(.3,.35,1800,6200,'bandpass',1.6,0,{at:.05})},{t:1}],
 /* portal: una bola que se parte en dos voces que se separan */
 dobla:['fino',.26,3,({o,n},i)=>{const w=[1,1.12,.89][i];o('sine',620*w,1240*w,.12,.7,0,{at:.01});o('sine',632*w,830*w,.14,.5,.045,{at:.01});o('triangle',1560*w,2350*w,.1,.2,.07);n(.14,.3,1200,4600,'bandpass',2.4,0,{at:.04})},{v:2}],
 fuego:['tiro',.75,3,({n},i)=>{n(.68,1,480,1250,'bandpass',.8,0,{at:.14,tr:[21+i*4,.75]});n(.55,.45,2100,900,'bandpass',.7,.06,{at:.12,tr:[33-i*3,.85]});for(let j=0;j<5;j++)n(.02,.6,rnd(2200,4200),1500,'bandpass',3,.12+j*.09+rnd(0,.05))},{v:-6}],
 zumbido:['fino',.5,2,({o,n},i)=>{o('sawtooth',196+i*9,204+i*9,.48,.4,0,{at:.05,su:.6,fl:['bandpass',1500,1700,1.6],tr:[38,.6]});n(.46,.5,4300,4900,'bandpass',4,0,{at:.06,su:.5,tr:[38,.5]})}],
 /* golpes */
 die:['golpe',.28,4,({o,n},i)=>{const w=[1,1.12,.9,1.22][i];o('triangle',760*w,230*w,.13,.75);n(.15,.8,2600,460,'bandpass',.9);o('sine',340*w,820*w,.06,.45,.08);o('sine',520*w,1150*w,.045,.3,.14)}],
 break:['golpe',.5,3,({o,n},i)=>{n(.05,1,4200,900,'bandpass',.7);o('triangle',310,82,.18,.8);for(let j=0;j<5;j++){const z=.02+j*.055+rnd(0,.02);n(.05,.7-j*.09,rnd(1100,2900),600,'bandpass',5,z);o('triangle',rnd(320,680),rnd(180,300),.05,.35-j*.04,z)}n(.28,.4,1700,280,'bandpass',.8,.08)},{v:1.5}],
 land:['golpe',.2,3,({o,n},i)=>{const w=[1,.92,1.1][i];o('sine',250*w,92*w,.11,.8);o('triangle',470*w,190*w,.06,.6);n(.1,.8,1500,340,'bandpass',.9);n(.02,.3,4000,2000,'bandpass',1)},{v:-.5}],
 ola:['golpe',.6,2,({o,n},i)=>{n(.5,1,380,2700,'bandpass',.7,0,{at:.12});n(.42,.5,1100,420,'bandpass',.8,.1,{at:.08});for(let j=0;j<5;j++){const f=rnd(380,760);o('sine',f,f*2,.055,.3,.08+j*.075+rnd(0,.03))}},{v:-2}],
 ice:['golpe',.85,2,({o,n},i)=>{n(.05,1,6500,2600,'bandpass',.8);for(let j=0;j<4;j++)n(.018,.6,rnd(3500,7000),3000,'bandpass',4,.03+j*.035);[84,91,96,98].forEach((m,j)=>{const f=hz(m+(i?-2:0));o('sine',f,f*.995,.6-j*.07,.3,.02+j*.04);o('sine',f*1.007,f,.5,.16,.02+j*.04)});n(.5,.14,8000,3500,'bandpass',.8,.05)},{v:-1}],
 /* carta que cae en el campo: aplauso mojado */
 put:['golpe',.22,3,({o,n},i)=>{const w=[1,1.07,.94][i];o('sine',330*w,125*w,.11,.9);o('triangle',380*w,760*w,.075,.45,.01);n(.1,.8,2000,420,'bandpass',.8);o('sine',560*w,1150*w,.05,.4,.055)},{v:1}],
 mecha:['tiro',.2,3,({o,n},i)=>{n(.17,.8,5200,3400,'bandpass',1.3,0,{tr:[60+i*13,.95]});n(.02,.8,2600,1300,'bandpass',3);o('triangle',1180,1010,.04,.5)},{v:2}],
 /* explosiones: golpe seco que se oye en un móvil, cuerpo, y gotas que caen */
 boom:['boom',1,3,({o,n},i)=>{const w=[1,.92,1.09][i];n(.02,1,8000,3000,'bandpass',.6);n(.45,1,3400*w,170,'lowpass',.7);n(.2,.8,1300,380,'bandpass',.8);o('triangle',460*w,58,.24,.95);o('sine',150*w,36,.5,.8);for(let j=0;j<7;j++){const f=rnd(360,900);o('sine',f,f*2.1,.05,.24-j*.02,.16+j*.075+rnd(0,.04))}n(.5,.22,2600,500,'bandpass',.8,.14)}],
 mina:['boom',.6,2,({o,n},i)=>{o('square',1500,1500,.03,.25,0,{fl:['lowpass',4000]});n(.02,1,7000,3000,'bandpass',.7,.02);n(.26,1,3800,240,'lowpass',.7,.02);o('triangle',560,80,.16,.9,.02);o('sine',190,48,.26,.7,.02);n(.2,.3,2400,700,'bandpass',1.5,.1)},{v:-2}],
 /* traca: estallido grande y una cola de petardos cada vez más sueltos */
 traca:['boom',2.4,2,({o,n},i)=>{n(.02,1,8000,3500,'bandpass',.6);n(.7,1,3000,120,'lowpass',.7);n(.25,.9,1200,360,'bandpass',.8);o('triangle',430,48,.32,1);o('sine',130,30,.8,.9);let z=.12;for(let j=0;j<15;j++){z+=rnd(.03,.07)+j*.009;const v=.75-j*.042;if(v<.08)break;n(.035,v,rnd(2600,5200),1100,'bandpass',.9,z);o('triangle',rnd(420,760),130,.045,v*.6,z)}n(1.7,.2,700,180,'bandpass',.7,.3,{at:.1});n(1.2,.1,5000,2400,'bandpass',.8,.5,{at:.1,tr:[27,.9]})},{v:1}],
 caedragon:['carta',1.3,1,({o,n})=>{o('sawtooth',430,88,.85,.7,0,{at:.03,fl:['bandpass',1500,420,1.6],tr:[26,.7]});o('sawtooth',437,82,.85,.4,0,{at:.03,fl:['bandpass',2600,700,2],tr:[31,.6]});for(let j=0;j<4;j++)n(.1,.35,900,300,'bandpass',.9,.12+j*.17,{at:.03});n(.3,1,1700,180,'lowpass',.8,.86);o('triangle',300,62,.22,.9,.86)},{v:4}],
 big:['premio',.7,2,({o,n},i)=>{n(.2,.55,2400,420,'bandpass',.8,.06);NO(o,i?[79,81,88]:[79,84,91],'triangle',.34,.6,.08,.1);NO(o,i?[76,76,84]:[76,79,84],'sine',.3,.25,.08,.1)},{t:1,v:-2}],
 renace:['premio',1,1,({o,n})=>{n(.7,.55,600,4200,'bandpass',.9,0,{at:.25});NO(o,[69,76,81,88],'triangle',.42,.5,.075,.08);[69,76].forEach(m=>o('sawtooth',hz(m),hz(m),.7,.14,.25,{at:.15,fl:['lowpass',700,3200]}))},{t:1,v:-1}],
 /* entrada épica: golpe grave, metal y un acorde que sube */
 epica:['premio',1.1,1,({o,n})=>{n(.02,1,7000,2600,'bandpass',.6);n(.5,.9,1500,110,'lowpass',.8);o('sine',120,34,.55,1);o('triangle',330,60,.2,.7);n(.9,.28,900,6500,'bandpass',1.1,.05,{at:.2});[57,64,69].forEach(m=>o('sawtooth',hz(m),hz(m),.75,.17,.06,{at:.02,fl:['lowpass',2600,500]}));NO(o,[76,81,85,88],'triangle',.4,.34,.06,.12)},{t:1,v:-1}],
 /* menús */
 ui:['toque',.1,2,({o,n},i)=>{const w=i?1.06:1;o('sine',540*w,860*w,.055,.6);o('triangle',1720*w,1480*w,.025,.25);n(.01,.4,3200,1600,'bandpass',1.5)}],
 no:['toque',.26,1,({o,n})=>{for(const z of[0,.11]){o('square',z?196:233,z?165:208,.09,.5,z,{fl:['lowpass',1300,500,1]});o('triangle',z?392:466,z?330:416,.07,.4,z);n(.03,.3,900,400,'bandpass',1,z)}},{v:-1}],
 mana:['toque',.5,2,({o},i)=>{const a=hz(81),b=hz(i?86:88);o('sine',a*.62,a,.045,.6);o('sine',a,a,.2,.5,.03);o('sine',b*.62,b,.045,.6,.09);o('sine',b,b,.36,.55,.12);o('sine',b*2.01,b*2.01,.16,.12,.12)},{t:1}],
 aliado:['toque',.4,1,({o})=>{NO(o,[81,88],'sine',.3,.7,.085);NO(o,[69,76],'triangle',.2,.3,.085)},{t:1,v:1}],
 tapa:['toque',.17,2,({o,n},i)=>{o('triangle',i?250:232,150,.07,.9);o('sine',520,430,.045,.5);n(.05,.8,1100,480,'bandpass',2.5);n(.025,.5,3900,3000,'bandpass',7,.022)},{v:1}],
 buy:['premio',.75,1,({o,n})=>{n(.03,.5,2600,1500,'bandpass',3);[[88,0],[86,.075],[93,.15]].forEach(([m,z],i)=>{const f=hz(m),d=i>1?.5:.22;o('sine',f,f,d,.55,z);o('sine',f*2.41,f*2.4,d*.5,.2,z);o('sine',f*3.9,f*3.9,d*.25,.1,z);n(.012,.4,7000,5000,'bandpass',2,z)})},{t:1,v:-1}],
 level:['premio',1.9,1,({o,n})=>{const L=[[67,0,.2],[74,.11,.2],[72,.22,.2],[79,.33,.3],[84,.5,1.2],[88,.5,1.2],[79,.5,1.2]];for(const[m,z,d]of L){o('triangle',hz(m),hz(m),d,.45,z);o('sawtooth',hz(m),hz(m),d,.2,z,{at:.012,su:.3,fl:['lowpass',2600,900,1]})}NO(o,[91,96,100],'sine',.5,.16,.09,.62);n(1,.12,7500,5500,'highpass',.7,.5);o('sine',hz(48),hz(48),.6,.5,.5)},{t:1}],
 /* cartas y cofres: cuanto más rara, más notas, más cuerpo y más cola */
 cartac:['premio',.45,1,({o,n})=>{n(.08,.6,3400,900,'bandpass',1.6);NO(o,[76,79],'triangle',.26,.5,.07,.03)},{t:1,v:-4}],
 cartar:['premio',.7,1,({o,n})=>{n(.08,.6,3400,900,'bandpass',1.6);NO(o,[74,79,83],'triangle',.36,.5,.075,.03);NO(o,[86],'sine',.4,.3,.1,.26)},{t:1,v:-2.5}],
 cartal:['premio',1.3,1,({o,n})=>{n(.1,.6,3400,900,'bandpass',1.4);NO(o,[72,79,81,88],'triangle',.5,.5,.085,.03);for(const m of[60,67,72,76])o('sawtooth',hz(m),hz(m)*1.002,.85,.13,.3,{at:.04,su:.3,fl:['lowpass',2400,700,1]});n(.8,.13,4200,9000,'highpass',.8,.3,{at:.1})},{t:1,v:-1}],
 cartap:['premio',2.3,1,({o,n})=>{n(.12,.6,2400,5200,'bandpass',1.2);NO(o,[72,79,83,86,91,95,98],'sine',.9,.42,.075,.03);NO(o,[60,67,74],'triangle',1.2,.4,.02,.5);for(const m of[67,74,79,83])for(const q of[.996,1.004])o('sawtooth',hz(m)*q,hz(m)*q,1.6,.07,.5,{at:.08,su:.3,fl:['lowpass',3000,900,1],tr:[7,.35]});n(1.6,.13,5200,9500,'highpass',.8,.45,{at:.15,tr:[11,.6]});o('sine',110,45,.4,.5,.5)},{t:1,v:.5}],
 cofre0:['premio',.9,1,({o,n})=>{o('sawtooth',170,290,.15,.4,0,{fl:['bandpass',800,1500,5],tr:[34,1]});n(.22,.7,700,2400,'bandpass',.9,.12);o('triangle',210,130,.09,.7,.14);NO(o,[72,76,79],'triangle',.34,.5,.075,.2)},{t:1,v:-2}],
 cofre1:['premio',1.1,1,({o,n})=>{n(.03,.8,4200,3200,'bandpass',8);n(.03,.7,3300,2600,'bandpass',8,.06);n(.28,.6,900,3800,'bandpass',.9,.1);o('triangle',240,140,.1,.7,.12);NO(o,[74,79,83,86],'triangle',.42,.5,.075,.18);NO(o,[91],'sine',.5,.3,.1,.48)},{t:1,v:-1}],
 cofre2:['premio',1.8,1,({o,n})=>{n(.03,.8,3600,2600,'bandpass',8);n(.4,.7,700,4600,'bandpass',.8,.06);o('sine',150,50,.35,.8,.12);o('triangle',300,100,.12,.6,.12);for(const m of[60,67,72,76])o('sawtooth',hz(m),hz(m),1.1,.15,.14,{at:.02,su:.35,fl:['lowpass',2800,700,1]});NO(o,[72,79,81,84,88,93],'triangle',.55,.42,.07,.2);n(1,.12,6000,9000,'highpass',.8,.2)},{t:1,v:0}],
 cofre3:['premio',2.9,1,({o,n})=>{n(.03,1,7000,3000,'bandpass',.7);n(.6,.7,500,5200,'bandpass',.8,.02);o('sine',140,38,.6,.9,.03);o('triangle',420,70,.2,.7,.03);for(const m of[55,62,67,71,74])for(const q of[.995,1.005])o('sawtooth',hz(m)*q,hz(m)*q,2.2,.08,.08,{at:.03,su:.35,fl:['lowpass',3400,700,1],tr:[6,.25]});NO(o,[74,79,83,86,91,95,98,103],'sine',.8,.38,.07,.16);NO(o,[91,95,98],'sine',1.1,.2,.16,.95);n(2,.13,5200,9800,'highpass',.8,.25,{at:.2,tr:[9,.6]})},{t:1,v:.5}],
 cofre4:['premio',2.4,1,({o,n})=>{n(.03,1,5000,2200,'bandpass',.8);n(.5,.7,500,3600,'bandpass',.8,.02);o('sine',130,36,.6,1,.02);o('triangle',360,60,.2,.7,.02);for(const m of[48,55,60,63,67])for(const q of[.995,1.005])o('sawtooth',hz(m)*q,hz(m)*q,1.8,.08,.06,{at:.03,su:.35,fl:['lowpass',2600,700,1],tr:[5,.3]});NO(o,[72,75,79,84,87,91],'triangle',.6,.4,.07,.16);n(1.4,.12,5000,9000,'highpass',.8,.2,{at:.15,tr:[9,.6]})},{t:1,v:.5}],
 cartae:['premio',1,1,({o,n})=>{n(.1,.6,3000,900,'bandpass',1.5);o('sine',120,45,.3,.6,.03);NO(o,[72,79,84,87],'triangle',.42,.5,.07,.05);for(const m of[60,67,72])o('sawtooth',hz(m),hz(m),.7,.13,.1,{at:.03,su:.3,fl:['lowpass',2200,700,1]})},{t:1,v:-1.5}],
 /* cada golpe que le das al cofre antes de que se abra */
 gcofre:['toque',.3,3,({o,n},i)=>{const w=[1,.94,1.07][i];o('triangle',300*w,120*w,.12,.9);n(.07,.8,1500*w,500,'bandpass',1.5);n(.2,.4,5200,3600,'bandpass',4,.03,{tr:[40,.9]})},{v:4}],
 /* copas que caen en tu cuenta: metal que sube; al perderlas, dos notas que bajan */
 copas:['premio',.9,1,({o,n})=>{[79,81,84,86,91].forEach((m,i)=>{const f=hz(m),z=i*.07,d=i>3?.5:.16;o('sine',f,f,d,.5,z);o('sine',f*2.31,f*2.3,d*.7,.26,z);o('sine',f*4.1,f*4.1,d*.3,.1,z);n(.01,.3,6000,4000,'bandpass',2,z)})},{t:1,v:-2}],
 copasm:['toque',.6,1,({o})=>{NO(o,[76,72],'triangle',.3,.5,.15);NO(o,[64,60],'sine',.3,.3,.15)},{t:1}],
 /* subida de arena: redoble, tres acordes de metal que suben y campanas */
 arena:['premio',3.2,1,({o,n})=>{for(let j=0;j<9;j++){const z=j*.055,v=.25+j*.06;n(.06,v,900,300,'bandpass',.9,z);o('triangle',210,130,.07,v,z)}
  [[[65,69,72,77],.5,.3],[[67,71,74,79],.82,.3],[[72,76,79,84],1.16,1.7]].forEach(([L,z,d])=>{for(const m of L)for(const q of[.997,1.003])o('sawtooth',hz(m)*q,hz(m)*q,d,.12,z,{at:.015,su:.5,fl:['lowpass',2400,1300,1]});o('sine',hz(L[0]-12),hz(L[0]-12),d,.4,z);o('triangle',220,90,.14,.7,z);n(.08,.5,2400,700,'bandpass',.8,z)});
  n(1.6,.3,7200,4800,'highpass',.7,1.16);NO(o,[84,88,91,96,100],'sine',.6,.2,.085,1.35)},{t:1,v:.5}],
 /* avisos */
 count:['aviso',.24,1,({o,n})=>{const f=hz(79);o('triangle',f,f,.17,.8);o('sine',f*2,f*2,.08,.35);o('sine',f/2,f/2,.14,.4);n(.015,.6,3600,1800,'bandpass',1.5)},{t:1,v:1.5}],
 go:['aviso',.9,1,({o,n})=>{for(const m of[72,76,79,84]){o('triangle',hz(m)*.94,hz(m),.05,.3);o('triangle',hz(m),hz(m),.62,.35,.03);o('sawtooth',hz(m),hz(m),.5,.13,.02,{at:.01,su:.3,fl:['lowpass',3200,900,1]})}n(.6,.25,7000,4500,'highpass',.7);o('triangle',260,90,.14,.8)},{t:1,v:1.5}],
 last:['aviso',.18,1,({o,n})=>{const f=hz(79);o('triangle',f,f,.13,.8);o('sine',f*3,f*3,.04,.3);n(.012,.6,4200,2200,'bandpass',1.5)},{t:1,v:.5}],
 double:['aviso',.95,1,({o,n})=>{NO(o,[76,79,81,84,88],'triangle',.3,.5,.065);[72,79,88].forEach(m=>o('sawtooth',hz(m),hz(m),.5,.16,.33,{at:.02,su:.3,fl:['lowpass',1400,4200,2],tr:[13,.6]}));n(.5,.2,1500,7000,'bandpass',1,0,{at:.3})},{t:1}],
 brava:['aviso',.7,1,({o,n})=>{[62,69,74,81].forEach((m,i)=>{o('sawtooth',hz(m),hz(m)*1.01,.3,.3,i*.05,{at:.01,su:.4,fl:['lowpass',900,4200,2]});o('sine',hz(m+12),hz(m+12),.2,.3,i*.05)});n(.4,.4,800,5200,'bandpass',1.2,0,{at:.2})},{t:1}],
 cerco:['aviso',.55,1,({o,n})=>{[55,59,62,67,71].forEach((m,i)=>o('triangle',hz(m),hz(m+12),.16,.45,i*.045));o('sine',90,220,.3,.6);n(.25,.35,400,2600,'bandpass',1,0)},{t:1}],
 bastion:['aviso',.6,1,({o,n})=>{[60,67,72].forEach((m,i)=>{o('triangle',hz(m),hz(m),.22,.5,i*.07);o('square',hz(m+12),hz(m+12),.12,.12,i*.07,{at:.005,su:.3,fl:['lowpass',1800,800,1]})});o('sine',120,50,.25,.7);n(.12,.3,900,300,'lowpass',1,0)},{t:1}],
 apuro:['aviso',.7,1,({o,n})=>{for(let j=0;j<3;j++){const z=j*.19;for(const[m,v]of[[69,.6],[72,.5]])o('square',hz(m),hz(m),.12,v*.6,z,{at:.006,su:.4,fl:['lowpass',2300,900,1.5]});o('triangle',hz(81),hz(81),.08,.4,z);o('sine',150,70,.1,.5,z)}},{t:1,v:-1.5}],
 boss:['aviso',1.25,1,({o,n})=>{[[52,0,.3],[53,.3,.28],[58,.58,.6]].forEach(([m,z,d])=>{for(const q of[.994,1,1.006])o('sawtooth',hz(m)*q,hz(m)*q,d,.3,z,{at:.02,su:.55,fl:['lowpass',900,2300,1.5]});o('square',hz(m+12),hz(m+12),d,.08,z,{su:.5,fl:['lowpass',2000]});o('triangle',210,70,.16,.8,z);n(.07,.6,1800,500,'bandpass',.8,z)})},{v:-.5}],
 /* tiempo extra: campana de ring y golpe */
 extra:['aviso',1.1,1,({o,n})=>{for(const z of[0,.17]){NO(o,[84],'sine',.5,.6,0,z);o('sine',hz(84)*1.51,hz(84)*1.51,.3,.25,z)}o('triangle',260,60,.3,.9,.4);n(.3,.5,1800,300,'bandpass',.8,.4);for(const m of[48,55,60])o('sawtooth',hz(m),hz(m),.6,.16,.4,{at:.02,su:.4,fl:['lowpass',2400,800,1]})},{t:1}],
 /* público y golpe debajo de la melodía del final (sin notas: las pone la canción) */
 gana:['premio',1.6,1,({o,n})=>{n(.5,.3,400,3000,'bandpass',1,0,{at:.45});o('sine',130,40,.5,.9,.5);n(.06,.8,3000,900,'bandpass',.8,.5);n(1,.3,2500,1800,'bandpass',.6,.5,{at:.05,tr:[17,.5]})}],
 pierde:['premio',1.9,1,({o,n})=>{n(1.2,.5,1800,200,'bandpass',.8);o('sine',110,36,.45,1,1.43);n(.1,.4,700,200,'bandpass',.8,1.43)}],
 /* asalto: tres golpes de tambor y una llamada de cuerno */
 asalto:['aviso',1.7,1,({o,n})=>{[0,.17,.34,.5].forEach((z,i)=>{o('sine',210,72,.22,.8,z);o('triangle',380,140,.09,.6,z);n(.06,.6,1500,400,'bandpass',.9,z)});[[67,.5,.2],[72,.72,.75],[76,.72,.75]].forEach(([m,z,d])=>{for(const q of[.996,1.004])o('sawtooth',hz(m)*q,hz(m)*q,d,.2,z,{at:.035,su:.55,fl:['lowpass',900,2400,1.2],vb:[5.2,9]});o('triangle',hz(m),hz(m),d,.3,z,{at:.03,su:.5})})},{t:1,v:0}],
 /* antes de abrir un cofre: sube y se acelera, y corta justo al abrirse (0,56 s) */
 ...Object.fromEntries([0,1,2,3,4].map(q=>['tension'+q,['aviso',.6,1,({o,n})=>{n(.56,.6+q*.1,320,3200+q*900,'bandpass',1.5,0,{at:.48});o('triangle',220,560+q*110,.56,.5,0,{at:.44,tr:[15,.8]});if(q>1)o('sawtooth',110,440,.56,.3,0,{at:.5,fl:['lowpass',500,3600,3]});if(q>2)for(let j=0;j<8;j++)o('sine',hz(84+j*2),hz(84+j*2),.08,.25,.1+j*.055);[0,.16,.29,.39,.47,.53].forEach(z=>{o('triangle',240,150,.05,.7,z);n(.03,.6,1200,600,'bandpass',3,z)})},{v:-3+q*.6}]]))
};
/* Voz de cada carta al salir: la reconoces sin mirar */
const VOZ={
 brochas:({o,n})=>{[0,.075,.15,.225].forEach((z,i)=>{o('triangle',(560+i*70),(720+i*70),.07,.6,z);n(.03,.35,2600,1400,'bandpass',2,z)})},
 canon:({o,n})=>{n(.03,.8,3400,2400,'bandpass',6);o('triangle',300,170,.1,.8,.02);n(.12,.6,900,420,'bandpass',4,.05);o('square',190,130,.1,.3,.09,{fl:['lowpass',1500,500]})},
 rociador:({o,n})=>{for(let i=0;i<5;i++)n(.05,.8-i*.08,3600+i*350,2200,'bandpass',2,i*.055);o('triangle',420,930,.28,.35,0,{at:.05})},
 dragon:({o,n})=>{o('sawtooth',175,92,.75,.8,0,{at:.07,su:.3,fl:['bandpass',480,1050,1.6],tr:[27,.75]});o('sawtooth',181,96,.7,.5,0,{at:.07,su:.3,fl:['bandpass',1700,900,2],tr:[33,.7]});n(.7,.5,900,2200,'bandpass',.9,.05,{at:.15})},
 rodillo:({o,n})=>{for(let i=0;i<6;i++){n(.045,.7,700+i*70,380,'bandpass',3,i*.07);o('triangle',200+i*18,150+i*14,.06,.6,i*.07)}n(.45,.25,2400,1500,'bandpass',1.2,0,{at:.1})},
 bomba:({o,n})=>{o('sine',1500,420,.62,.6,0,{at:.02,su:.4});o('triangle',1510,425,.62,.2,0,{at:.02,su:.4});n(.2,.25,5200,3600,'bandpass',2)},
 muro:({o,n})=>[0,.065,.13,.195,.26].forEach((z,i)=>{n(.05,.8,1500-i*90,450,'bandpass',2,z);o('triangle',340-i*18,190,.06,.6,z)}),
 ballesta:({o,n,k})=>{for(let i=0;i<4;i++)n(.02,.7,2300+i*260,1700,'bandpass',6,i*.045);k(196,.24,1,.2,.45);o('triangle',392,370,.12,.3,.2)},
 peonza:({o,n})=>{o('triangle',330,1180,.42,.6,0,{at:.03,su:.4,tr:[19,.6]});n(.4,.25,1500,4200,'bandpass',2,0,{at:.1,tr:[19,.7]})},
 laser:({o,n})=>{o('sawtooth',210,1250,.36,.5,0,{at:.2,su:.8,fl:['lowpass',900,4200,3]});n(.34,.3,1500,6500,'bandpass',2,0,{at:.25});o('sine',2100,2100,.1,.3,.34)},
 globo:({o,n})=>{o('sine',250,450,.38,.7,0,{at:.05});o('triangle',500,880,.36,.25,.02,{at:.05});n(.36,.45,800,1700,'bandpass',.9,0,{at:.1})},
 remolino:({o,n})=>{o('sine',180,760,.5,.55,0,{at:.1,vb:[14,90]});n(.5,.5,500,2600,'bandpass',1.6,0,{at:.15})},
 refresco:({o})=>{for(let i=0;i<5;i++)o('sine',520*(1+i*.22),760*(1+i*.22),.09,.45,i*.07)},
 lluvia:({o})=>{for(let i=0;i<8;i++){const f=rnd(700,1250);o('sine',f,f*1.8,.055,.6-i*.03,i*.06+rnd(0,.02))}},
 halcon:({o,n})=>{o('triangle',1650,2450,.11,.5,0,{vb:[38,60]});o('triangle',2450,1300,.24,.5,.11,{vb:[31,70]});n(.12,.3,1400,3200,'bandpass',1.2,.26)},
 mina:({o,n})=>{for(const z of[0,.12]){n(.02,.9,2600,1700,'bandpass',6,z);o('triangle',340,220,.05,.6,z)}o('square',1250,1250,.05,.25,.25,{fl:['lowpass',3000]})},
 hielo:({o,n})=>{[88,93,98].forEach((m,i)=>o('sine',hz(m),hz(m)*1.01,.3,.4,i*.05));n(.32,.3,7500,4200,'bandpass',1,0,{at:.04});for(let i=0;i<4;i++)n(.015,.6,rnd(4000,7000),3000,'bandpass',4,.04+i*.05)},
 gigante:({o,n})=>{for(const z of[0,.26]){o('sine',170,54,.24,.9,z);o('triangle',340,105,.14,.8,z);n(.12,.8,900,240,'bandpass',.8,z)}o('sawtooth',98,82,.4,.35,.08,{at:.08,fl:['bandpass',520,380,1.4],tr:[19,.5]})},
 surtidor:({o,n})=>{for(let i=0;i<5;i++)o('sine',470+i*130,(470+i*130)*1.75,.075,.55,i*.06);n(.36,.25,1400,3600,'bandpass',1.4,0,{at:.1})},
 tesla:({o,n})=>{o('sawtooth',98,880,.32,.35,0,{at:.2,su:.8,fl:['bandpass',700,2600,1.5],tr:[50,.8]});for(let j=0;j<4;j++)o('sawtooth',rnd(1200,2600),400,.03,.5,.3+j*.03,{fl:['bandpass',2600,1600,1]});n(.14,.5,6500,3200,'bandpass',.9,.3)},
 sierra:({o,n})=>{o('sawtooth',150,560,.42,.4,0,{at:.1,su:.5,fl:['bandpass',1200,2600,1.6],tr:[42,.5]});n(.42,.5,3200,5600,'bandpass',4,0,{at:.15,su:.4})},
 colmena:({o,n})=>{for(const[m,z,d]of[[67,0,.1],[67,.12,.07],[72,.21,.26]])o('sawtooth',hz(m),hz(m),d,.45,z,{at:.012,su:.5,fl:['lowpass',2300,1200,1]});n(.04,.5,1500,500,'bandpass',1,0);n(.04,.5,1500,500,'bandpass',1,.21)},
 mortero:({o,n})=>{n(.16,.7,2400,1300,'bandpass',5,0,{tr:[33,1]});o('triangle',250,190,.16,.4,0,{tr:[33,1]});o('triangle',330,120,.12,.8,.18);n(.12,.7,1500,380,'bandpass',.9,.18)},
 huesos:({o,n})=>{[0,.06,.11,.17,.22].forEach((z,i)=>{o('triangle',[1250,980,1420,1100,1600][i],700,.05,.6,z);n(.02,.5,3800,2600,'bandpass',5,z)})},
 tiburon:({o,n})=>{n(.42,.9,500,1900,'bandpass',.9,0,{at:.12});o('sawtooth',hz(38),hz(39),.2,.6,.05,{fl:['lowpass',700,300,1]});o('sawtooth',hz(39),hz(38),.24,.7,.28,{fl:['lowpass',900,300,1]})},
 gelatina:({o})=>{for(let i=0;i<3;i++)o('sine',190+i*70,420+i*110,.16,.7,i*.11,{at:.02});o('sine',620,300,.22,.4,.36,{at:.03})},
 pulpo:({o,n})=>{for(let i=0;i<4;i++)o('sine',210-i*22,340-i*30,.12,.7,i*.075);n(.3,.4,700,1500,'bandpass',2,.1)},
 caracol:({o})=>{o('sine',430,320,.2,.7,0,{at:.03});o('sine',520,400,.26,.6,.17,{at:.03});o('triangle',860,640,.2,.15,.17,{at:.03})},
 portal:({o,n})=>{for(const q of[1,1.5])o('sine',330*q,660*q,.42,.5,0,{at:.1,su:.4,vb:[9,45]});n(.42,.4,900,3800,'bandpass',2.5,0,{at:.18});o('sine',1320,1320,.16,.25,.32)},
 traca:({o,n})=>{n(.03,.8,2600,1500,'bandpass',4);n(.42,.7,4600,5600,'bandpass',1.2,.06,{at:.06,su:.5,tr:[54,.95]});for(let i=0;i<4;i++)n(.02,.6,rnd(1800,3800),1400,'bandpass',4,.12+i*.09)},
 arquera:({o,n,k})=>{k(262,.16,1,0,.4);k(330,.18,.9,.12,.4);n(.12,.3,3800,1700,'bandpass',2,.02,{at:.02});n(.12,.3,4200,1900,'bandpass',2,.14,{at:.02})},
 maga:({o,n})=>{NO(o,[76,81,83,88],'sine',.32,.5,.06);o('sine',440,1320,.35,.25,0,{at:.1,vb:[7,30]});n(.35,.2,3000,7500,'bandpass',1.4,.05,{at:.1})},
 ola:({o,n})=>{n(.8,1,320,2300,'bandpass',.7,0,{at:.35});n(.6,.4,2200,4600,'bandpass',.8,.2,{at:.25});o('sine',190,120,.7,.4,0,{at:.3})},
 prisma:({o})=>{NO(o,[79,83,86,91],'sine',.5,.5,.07);[79,86].forEach(m=>o('triangle',hz(m)*1.005,hz(m)*1.005,.5,.2,.1))},
 fenix:({o,n})=>{o('triangle',680,1750,.3,.5,0,{at:.02,vb:[24,40]});o('triangle',1750,1180,.34,.5,.26,{vb:[24,50]});n(.6,.5,700,3400,'bandpass',.9,0,{at:.25});NO(o,[81,88],'sine',.3,.2,.1,.3)}};
/* Ambiente de cada mundo: pocos sonidos, flojos y al azar */
const AMB=[
 ({o,n},i)=>{for(const z of i?[0,.2,.4]:[0,.28]){n(.05,.7,2500,1100,'bandpass',4,z);o('triangle',1250,1180,.09,.4,z);o('sine',2900,2880,.12,.15,z)}},
 ({n},i)=>{n(3,1,350,1300+i*300,'bandpass',.6,0,{at:1.3});n(2.2,.35,1800,3600,'bandpass',.7,.9,{at:.8})},
 ({o},i)=>{const f=i?2350:1950;for(let j=0;j<4+i;j++)o('sine',f+rnd(-220,220),f+rnd(200,650),.08,.6,j*.12);if(i)for(let j=0;j<3;j++)o('sine',f*.7,f*.62,.12,.3,.9+j*.2)},
 ({o,n},i)=>{o('sine',92,58,1.8,.8,0,{at:.4});n(1.9,1,420,160,'bandpass',.8,0,{at:.5});for(let j=0;j<4;j++){const f=rnd(230,380);o('sine',f,f*1.7,.07,.35,.5+j*.22+rnd(0,.1))}},
 ({n},i)=>{n(3,1,520,1250+i*350,'bandpass',3,0,{at:1.2});n(2.6,.4,1500,2300,'bandpass',5,.3,{at:1.1})},
 ({o},i)=>{const f=i?523:659;o('sine',f,f*1.5,1.6,.5,0,{at:.6,vb:[5,14]});o('sine',f*1.498,f*.99,1.8,.35,.5,{at:.5})},
 ({o},i)=>{(i?[79,83,86,83,79]:[74,79,83,79]).forEach((m,j)=>o('triangle',hz(m),hz(m),.16,.5,j*.14,{tr:[24,.5]}))},
 ({o},i)=>{(i?[98,93,90]:[93,98,102]).forEach((m,j)=>{o('sine',hz(m),hz(m),1.1,.4,j*.17);o('sine',hz(m)*1.008,hz(m)*1.008,1.1,.3,j*.17)})}];

/* ---- Instrumentos ---- id:[nota en que se cocina, duración, sostenido, receta, dB] */
const INS={
 marimba:[74,.8,0,({o,n},f)=>{o('sine',f,f,.62,1);o('sine',f*3.93,f*3.93,.1,.34);o('sine',f*9.4,f*9.4,.03,.14);o('triangle',f,f,.12,.2);n(.012,.35,2600,1500,'bandpass',1.5)}],
 uke:[69,1.2,0,({o,k},f)=>{k(f,1.15,1,0,.5);o('sine',f,f,.2,.16)}],
 kalimba:[74,1.2,0,({o,n},f)=>{o('sine',f,f,1,.9);o('sine',f*2.01,f*2.01,.35,.16);o('sine',f*5.6,f*5.6,.07,.26);n(.01,.4,3200,2000,'bandpass',2)}],
 trompa:[60,1.7,1,({o},f)=>{for(const q of[.996,1.004])o('sawtooth',f*q,f*q,1.68,.4,0,{at:.03,su:.94,fl:['lowpass',f*5.5,f*5.5,1.1]});o('square',f,f,1.68,.14,0,{at:.03,su:.94,fl:['lowpass',f*4]})}],
 campana:[79,1.9,0,({o,n},f)=>{o('sine',f,f,1.8,.8);o('sine',f*2.004,f*2.004,.9,.26);o('sine',f*2.76,f*2.76,.55,.22);o('sine',f*5.43,f*5.43,.2,.12);n(.008,.3,6000,4000,'bandpass',2)}],
 sinte:[72,1.7,1,({o},f)=>{for(const q of[.994,1.006])o('sawtooth',f*q,f*q,1.68,.26,0,{at:.02,su:.94,fl:['lowpass',f*4.2,f*4.2,1.4],vb:[5.1,7]});o('triangle',f,f,1.68,.45,0,{at:.02,su:.94,vb:[5.1,7]})}],
 organillo:[72,1.7,1,({o,n},f)=>{[[1,.6],[2,.34],[3,.2],[4,.16],[6,.07]].forEach(([q,v])=>o('sine',f*q,f*q,1.68,v,0,{at:.018,su:.94,tr:[6.4,.22]}));n(.03,.12,3000,2000,'bandpass',1.5)}],
 cristal:[86,2,0,({o},f)=>{for(const[q,v,d]of[[1,.6,1.8],[1.004,.45,1.9],[2.01,.2,1],[3.02,.13,.6],[4.17,.06,.3]])o('sine',f*q,f*q,d,v,0,{at:q>2?.004:.012})}],
 flauta:[79,1.7,1,({o,n},f)=>{o('sine',f,f,1.68,.8,0,{at:.05,su:.94,vb:[5.4,13]});o('sine',f*2,f*2,1.68,.14,0,{at:.05,su:.94,vb:[5.4,13]});o('sine',f*3,f*3,1.68,.05,0,{at:.06,su:.94});n(1.68,.1,f*2,f*2,'bandpass',3,0,{at:.04,su:.94})}],
 punteo:[69,.5,0,({o},f)=>{o('sawtooth',f,f,.36,.6,0,{fl:['lowpass',f*7,f*1.4,3]});o('square',f*1.003,f*1.003,.3,.25,0,{fl:['lowpass',f*5,f*1.2,2]})}],
 /* los bajos llevan armónicos altos a propósito: un móvil no reproduce lo de abajo */
 bajo:[45,.8,0,({o,n},f)=>{o('triangle',f,f,.6,.9);o('sawtooth',f,f,.5,.42,0,{fl:['lowpass',f*11,f*3.2,1.4]});o('sine',f*2,f*2,.35,.4);n(.012,.3,1800,900,'bandpass',1.5)}],
 bajos:[45,.6,0,({o},f)=>{for(const q of[.997,1.003])o('sawtooth',f*q,f*q,.46,.5,0,{fl:['lowpass',f*16,f*3,3]});o('square',f,f,.4,.3,0,{fl:['lowpass',f*8,f*3]})}],
 colchon:[64,3,1,({o},f)=>{for(const q of[.992,.998,1.003,1.009])o('sawtooth',f*q,f*q,2.98,.2,0,{at:.05,su:.97,fl:['lowpass',f*3.4,f*3.4,.6]})},-1],
 /* percusión */
 bombo:[0,.3,0,({o,n})=>{o('sine',190,50,.22,1);o('triangle',420,95,.06,.8);n(.012,.6,3000,1400,'bandpass',1)},1],
 caja:[0,.22,0,({o,n})=>{n(.15,.9,2600,1500,'bandpass',.7);o('triangle',330,190,.07,.7);n(.05,.4,6500,4500,'highpass',.7)}],
 palmas:[0,.2,0,({n})=>{for(const z of[0,.011,.024])n(.02,.8,1500,1200,'bandpass',1.4,z);n(.13,.7,1400,1100,'bandpass',1.1,.034)}],
 charles:[0,.07,0,({n})=>{n(.045,.9,8500,7500,'highpass',.8)},-5],
 abierto:[0,.3,0,({n})=>{n(.24,.9,8000,7000,'highpass',.8)},-5],
 maraca:[0,.09,0,({n})=>{n(.07,.9,5600,5000,'bandpass',1.2,0,{at:.018})},-5],
 madera:[0,.12,0,({o,n})=>{o('sine',1180,1100,.07,.9);o('sine',2650,2500,.03,.3);n(.008,.4,3000,2000,'bandpass',2)},-2],
 bongo:[0,.22,0,({o,n})=>{o('sine',470,390,.15,.9);o('triangle',900,700,.03,.3);n(.02,.5,2400,1200,'bandpass',1.2)},-1],
 bongob:[0,.28,0,({o,n})=>{o('sine',310,250,.2,.9);o('triangle',600,470,.04,.3);n(.02,.5,1700,900,'bandpass',1.2)},-1],
 yunque:[0,.5,0,({o,n})=>{for(const[f,v]of[[1480,.5],[2230,.4],[3890,.3],[5210,.15]])o('sine',f,f,.4,v);n(.01,.6,5000,3000,'bandpass',1)},-4],
 tambor:[0,.5,0,({o,n})=>{o('sine',215,74,.36,1);o('triangle',430,150,.12,.7);n(.07,.6,1300,380,'bandpass',.9)},1],
 pandereta:[0,.2,0,({o,n})=>{n(.16,.7,7200,6400,'bandpass',1.4,0,{tr:[44,.7]});for(const f of[5200,6900,8300])o('sine',f,f,.12,.14)},-5],
 plato:[0,2,0,({n})=>{n(1.9,.8,5200,6200,'highpass',.7);n(.5,.5,3200,4200,'bandpass',.8)},-3]};

/* ---- Sonidos grabados ---- id: [cuántas variaciones, dB respecto a su grupo, tono en que está hecho]. Son son_<id>.mp3 (y son_<id>_2.mp3…), con los dos puntos cambiados por _.
   Con tono (0 = do), se mueve para ir con la canción; los de menú ya van en el suyo. Si alguno no llega (sin red, formato raro), suena la versión sintetizada.
   Esta lista la escribe herramientas/sonidos/hacer.py */
const GRAB={cofre0:[1,-2],
 tension0:[1,-2],tension1:[1,-1],tension2:[1,0],tension4:[1,1],tension3:[1,1.5],cofre1:[1,.5],cofre2:[1,1.5],cofre4:[1,2.2],cofre3:[1,3],gcofre:[3,1],cartac:[1,-4.5],cartar:[1,-2.5],
 cartae:[1,-1],cartal:[1,.5],cartap:[1,1.5],buy:[1,-.5],mana:[2,0,3],level:[1,1],copas:[1,-1],copasm:[1,-1],arena:[1,.5],ui:[2,0],tapa:[2,.5],no:[1,-1],aliado:[1,0,3],bote:[3,-1],pop:[3,-1],
 tick:[3,.5],hit1:[3,-2],hit:[3,-2],land:[3,-2],put:[3,0],die:[3,-1.5],break:[3,-.5],shot:[3,.5],flecha:[3,0],laser:[2,-1],zap:[3,-2],prisma:[2,-1,0],hechizo:[2,-2,0],dobla:[2,1],fuego:[2,-7],
 zumbido:[2,0],ola:[2,-2.5],ice:[2,-1.5],mecha:[2,.5],boom:[3,-2],mina:[2,-4],traca:[2,-2],caedragon:[1,1.5],big:[2,-1,0],renace:[1,0,0],epica:[1,1,0],count:[1,1.5,0],go:[1,.5,0],
 last:[1,.5,0],double:[1,0,0],extra:[1,0,0],brava:[1,0,0],cerco:[1,0,0],bastion:[1,0,0],apuro:[1,-2,0],boss:[1,-.5],asalto:[1,0,0],gana:[1,-1],pierde:[1,-2],'voz:brochas':[1,-1],
 'voz:canon':[1,0],'voz:rociador':[1,-1],'voz:dragon':[1,0],'voz:rodillo':[1,-1],'voz:bomba':[1,-1],'voz:muro':[1,-1],'voz:ballesta':[1,-1],'voz:peonza':[1,-1],'voz:laser':[1,-1],
 'voz:globo':[1,-1],'voz:remolino':[1,-1],'voz:refresco':[1,-1],'voz:lluvia':[1,-1],'voz:halcon':[1,-1],'voz:mina':[1,-1],'voz:hielo':[1,0],'voz:gigante':[1,-.5],'voz:surtidor':[1,-1],
 'voz:tesla':[1,0],'voz:sierra':[1,-1],'voz:colmena':[1,-1],'voz:mortero':[1,0],'voz:huesos':[1,-1],'voz:tiburon':[1,0],'voz:gelatina':[1,-1],'voz:pulpo':[1,-1],'voz:caracol':[1,-1],
 'voz:portal':[1,-1,0],'voz:traca':[1,-1],'voz:arquera':[1,-1],'voz:maga':[1,-1,0],'voz:ola':[1,0],'voz:prisma':[1,-1,0],'voz:fenix':[1,0,0]};
/* se descodifica sin esperar al primer toque, y se apunta dónde empieza de verdad: hay móviles que dejan el hueco del mp3 delante */
const abreS=d=>new Promise((ok,mal)=>(fab||=new OAC(1,1,FM)).decodeAudioData(d,ok,mal)?.catch?.(mal)),ini=y=>{let i=0;while(i<4410&&Math.abs(y[i])<.008)i++;return i<4410?Math.max(0,i-40)/FM:0};
async function grabado(id){const g=GRAB[id];if(!g)return null;const v=document.querySelector('script[src*="sonido.js"]')?.src.split('?')[1],n=id.replace(':','_');
 const q=(await Promise.all(Array.from({length:g[0]},async(_,i)=>{try{const r=await fetch(`son_${n}${i?'_'+(i+1):''}.mp3`+(v?'?'+v:''));return r.ok?await abreS(await r.arrayBuffer()):null}catch{return null}}))).filter(Boolean);return q.length?q:null}
/* ---- Horno: cocina por orden y guarda ---- */
const hecho={},enHorno={},colaH=[];let cociendo=0;
const grupo=id=>id.startsWith('voz:')?['carta',1,1,VOZ[id.slice(4)]]:id.startsWith('amb')?['ambiente',3.2,2,AMB[+id.slice(3)]]:FX[id];
let fab=null;const corta=(b,y,n)=>{if(n>y.length*.92)return b;const c=(fab||=new OAC(1,1,FM)).createBuffer(1,n,FM);c.getChannelData(0).set(y.subarray(0,n));return c};
async function plato(id){const h={b:[],g:[],d:[]};
 if(id.startsWith('ins:')){const k=id.slice(4),[m,d,so,re,v=0]=INS[k],b=await cuece(d,t=>re(t,hz(m)));h.m=m;h.so=so;
  if(so){/* bucle sin salto: el final se funde con lo que hay antes del principio */const x=b.getChannelData(0),a=d*.3*FM|0,z=(d*.9)*FM|0,q=d*.22*FM|0;for(let i=0;i<q;i++){const w=i/q;x[z-q+i]=x[z-q+i]*Math.sqrt(1-w)+x[a-q+i]*Math.sqrt(w)}h.a=a/FM;h.z=z/FM}
  h.b=[b];h.g=[10**((-24+v-mideV(b.getChannelData(0)))/20)];h.d=[d];return h}
 const[c,d,nv,re,x={}]=grupo(id);h.c=c;h.t=x.t;const mu=await grabado(id);if(mu){const g=GRAB[id];h.gr=1;h.t=g[2]!==undefined;h.t0=g[2]||0;h.o=[];for(const b of mu){const y=b.getChannelData(0),z=ini(y);h.b.push(b);h.g.push(10**((CAT[c].v+g[1]-mideV(y))/20));h.o.push(z);h.d.push(b.duration-z)}return h}for(let i=0;i<nv;i++){const b=await cuece(d,re,i),y=b.getChannelData(0);let f=y.length-1;while(f>0&&Math.abs(y[f])<4e-4)f--;h.b.push(corta(b,y,f+400));h.g.push(10**((CAT[c].v+(x.v||0)-mideV(y))/20));h.d.push(f/FM+.01)}return h}
/* ya: por delante de la cola, porque hace falta ahora mismo */
function hornea(id,ya){if(hecho[id])return Promise.resolve(hecho[id]);if(!OAC||!id.startsWith('ins:')&&!grupo(id)?.[3])return Promise.resolve(null);
 if(!enHorno[id]){let ok;const p=new Promise(r=>ok=r);p.ok=ok;enHorno[id]=p;ya?colaH.unshift(id):colaH.push(id);enciende()}else if(ya){const i=colaH.indexOf(id);if(i>0){colaH.splice(i,1);colaH.unshift(id)}}
 return enHorno[id]}
async function enciende(){if(cociendo>2)return;cociendo++;while(colaH.length){const id=colaH.shift();let h=null;try{h=await plato(id)}catch{}hecho[id]=h||{b:[]};enHorno[id]?.ok(hecho[id]);delete enHorno[id]}cociendo--}
const hornoVacio=async()=>{while(cociendo||colaH.length)await new Promise(r=>setTimeout(r,4))};
const deMusica=z=>[z.l,z.l2,z.bi,z.ai,'colchon',...Object.values(z.d).flatMap(d=>Object.keys(d)),'caja','plato','tambor'];
/* lo de la partida se cocina durante la presentación; lo de los menús, al cargar el juego */
function prepara(){const L=[],pa=mode!=='menu'&&ctx,z=pa?SONG[ctx.ws||0]:MENU;
 if(pa&&P.set.sfx){L.push('count','go','bote','pop','hit1','shot','put','land');if(G)for(const p of G.pl)for(const k of new Set([...p.hand,...p.q]))if(VOZ[k])L.push('voz:'+k);if(eqp(ctx))L.push('aliado','asalto')}
 if(P.set.mus)for(const k of new Set(deMusica(z)))L.push('ins:'+k);
 if(pa&&P.set.sfx){if(G?.boss)L.push('boss');L.push('hit','tick','die','break','boom','big','flecha','laser','zap','dobla','mecha','ice','mana','no','last','double','apuro','bastion','cerco','hechizo','prisma','ola','mina','traca','fuego','zumbido','caedragon','brava','extra','renace','epica','gana','pierde','amb'+(ctx.ws||0));for(let i=0;i<8;i++)if(i!==(ctx.ws||0))delete hecho['amb'+i]}
 for(const k of L)hornea(k)}
addEventListener('load',()=>setTimeout(()=>{if(P.set.sfx)for(const k of['ui','tapa','no','buy','put','cartac','mana'])hornea(k);if(P.set.mus&&mode==='menu')prepara();if(P.set.sfx)for(const k of['count','go','bote','pop','hit1','shot','land','hit','die','break','boom','big','last',...deck().map(k=>'voz:'+k)])hornea(k)},900));
/* lo de los cofres y los premios, cuando ya está todo quieto */
addEventListener('load',()=>setTimeout(()=>{if(P.set.sfx)for(const k of['gcofre','cartar','cartae','cartal','cartap',...[0,1,2,4,3].flatMap(i=>['tension'+i,'cofre'+i]),'level','copas','copasm','arena','aliado'])hornea(k)},2600));

/* ---- Voces ---- */
let voces=[];const lastS={},fat={};
/* tiempo mínimo entre dos iguales; cuando se repite mucho, además se espacia y baja solo */
const GAP={bote:.085,dobla:.09,ola:.12,pop:.075,tick:.07,hit:.075,shot:.075,die:.08,zap:.11,land:.07,flecha:.06,hechizo:.1,fuego:.3,zumbido:.2,prisma:.12,laser:.1,boom:.05,mecha:.1,apuro:6,bastion:.5,cerco:.4};let popN=0,tapN=0,finoT=-9;
const pos5=x=>x==null||!Number.isFinite(+x)?2:clamp(Math.round((x-6)/2.6)+2,0,4);
/* cuánto hay que subir o bajar las notas de los efectos para ir con la canción que suena */
const tonoS=()=>(ctx?SONG[ctx.ws||0]:MENU).M+(ctx&&can?.f?2:0);
const duck=(p,k,h,re)=>{const t=ac.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(k,t,.012);p.setTargetAtTime(1,t+h,re)};
function voz(id,{r=1,v=1,x,z=0}={}){const h=hecho[id],t=Math.max(ac.currentTime+z,.12);/* el compresor tarda un suspiro en arrancar */if(!h){const t0=ac.currentTime;hornea(id,1).then(q=>{if(q?.b.length&&ac&&ac.currentTime-t0<.18)voz(id,{r,v,x,z})});return}if(!h.b.length)return;
 const C1=CAT[h.c];voces=voces.filter(q=>q.f>t);const mia=voces.filter(q=>q.c===h.c),tope=P.set.bat?11:VOCES;
 /* sin sitio: se calla la más vieja de su grupo, o la de menos prioridad. Lo fino, si no cabe, no suena */
 let fuera=null;if(mia.length>=C1.m){if(C1.p<2)return;fuera=mia[0]}else if(voces.length>=tope){fuera=voces.reduce((a,b)=>b.p<a.p?b:a);if(fuera.p>=C1.p)return}
 if(fuera){fuera.g.gain.setTargetAtTime(0,t,.012);try{fuera.s.stop(t+.07)}catch{}voces.splice(voces.indexOf(fuera),1)}
 const i=Math.random()*h.b.length|0,s=ac.createBufferSource(),g=ac.createGain();if(h.t){/* lo grabado se mueve lo justo: nunca más de media octava */const q=tonoS()-(h.t0||0);r*=2**((h.gr?((q+6)%12+12)%12-6:q)/12)}s.buffer=h.b[i];s.playbackRate.value=r;g.gain.value=h.g[i]*v;s.connect(g);g.connect(buses[C1.b][h.c==='ambiente'?Math.random()*5|0:pos5(x)]);s.start(t,h.o?.[i]||0);voces.push({c:h.c,p:C1.p,g,s,f:t+h.d[i]/r});
 if(C1.d){duck(bajoM.gain,C1.d,C1.h,.22);if(h.c==='boom')duck(bajoF.gain,.35,.14,.16)}}
/* el cofre que se está abriendo en pantalla: cuál es y si ya está temblando */
const cofAb=()=>{const z=mode!=='play'&&document.querySelector('.cz:not(.fn):not(.sale)');return z?{t:+(/\bt(\d)/.exec(z.className)?.[1]??1),r:!V.calm&&z.querySelector('.cgr.tiem')}:null};
/* x: posición de 0 (izquierda) a 12 (derecha). Es opcional: sin ella suena en el centro */
function snd(k,v,x){if(!ac||document.hidden)return;if(k==='win'||k==='lose'||k==='juntos'){final(k);return}if(!P.set.sfx)return;
 const t=ac.currentTime,q=t-(lastS[k]??-9),f=(fat[k]||0)*Math.exp(-q/.9);if(q<(GAP[k]||.04)*(1+f*.2))return;
 /* entre los sonidos menudos, siempre un hueco: con cien bolas se oye un goteo y no un siseo */
 if(k==='bote'||k==='pop'||k==='dobla'||k==='tick'||k==='hit'&&v===1){if(t-finoT<.05)return;finoT=t}
 lastS[k]=t;fat[k]=f+1;const a=1/Math.sqrt(1+f*.16),w=rnd(.95,1.055);
 if(k==='put'){voz('put',{r:w,x,v:VOZ[v]?.75:1});if(VOZ[v])voz('voz:'+v,{r:rnd(.98,1.025),x})}
 else if(k==='pop'){popN=q<.35?Math.min(9,popN+1):0;voz('pop',{r:w*(mode==='play'?1:1+popN*.09),v:a*(mode==='play'?1:2),x})}
 else if(k==='bote')voz('bote',{r:w*(v?.84:1),v:a*(v?.6:1),x});
 else if(k==='hit')voz(v===1?'hit1':'hit',{r:w,v:a,x});
 /* al reventar un cofre, los tres golpecitos son su temblor: dura justo hasta que se abre (0,56 s) */
 else if(k==='tapa'&&(CF=cofAb())?.r){if(t-(lastS.tension??-9)>.5){lastS.tension=t;voz('tension'+CF.t)}}
 else if(k==='break'&&cofAb())voz('gcofre',{r:w})
 else if(k==='tapa'){tapN=q<.4?Math.min(4,tapN+1):0;voz('tapa',{r:1+tapN*.16,v:1+tapN*.15})}
 /* la mecha se va afinando cuando se acelera, y el estallido que la sigue es el de la traca */
 else if(k==='mecha'){popM=q<.5?Math.min(9,popM+1):0;voz('mecha',{r:1+popM*.055,v:.8+popM*.05,x})}
 else if(k==='boom')voz(v===3||v===undefined&&popM>4&&t-(lastS.mecha??-9)<.4?'traca':v===1?'mina':'boom',{r:w,x});
 else if(k==='carta')voz('carta'+(v&&'crelp'.includes(v)?v:'c'));
 else if(k==='cofre'||k==='tension')voz(k+clamp(Number.isFinite(v)?v|0:cofAb()?.t??1,0,4));
 /* legendarias y prismáticas: el golpe de siempre y, detrás, la voz de esa carta en grave. Cada una se reconoce de oído */
 else if(k==='epica'){voz('epica',{x});if(VOZ[v])voz('voz:'+v,{r:.8,z:.3,v:.9,x})}
 else if(k==='copas')voz(v<0?'copasm':'copas');
 else if(k==='last')v===0||voz('last',{r:2**(([0,7,4,2][v]||0)/12),v:v<4?1.2:.9});
 else if(FX[k])voz(k,{r:FX[k][4]?.t?1:w,v:CAT[FX[k][0]].p<4?a:1,x})}
let popM=0,CF;

/* ================= Música =================
   Cada compás es una cadena: una letra por paso. '.' sigue la nota anterior, '-' silencio, y 0-9 a-k son grados de la escala (7 = tónica, e = la de una octava más arriba).
   s: segundos por paso · N: pasos por compás · r: nota del grado 0 · e: escala · M: ajuste de tono de los efectos · A y B: temas de 8 compases con sus acordes
   l y l2: instrumentos de la melodía · bi bajo · ai acompañamiento · d: percusión de cada parte (número = fuerza) · eco y sala: del sitio */
const ESC={jonio:[0,2,4,5,7,9,11],dorio:[0,2,3,5,7,9,10],frigio:[0,1,3,5,7,8,10],lidio:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],eolio:[0,2,3,5,7,8,10]};
const SONG=[
 {/* Taller: marimba y silbido, con el yunque a contratiempo */s:.142,N:16,sw:.12,r:60,e:'jonio',M:0,l:'marimba',l2:'flauta',bi:'bajo',ai:'uke',v:.72,sala:[.6,.5],
  ac:[0,2,3,4,0,2,4,0],A:['7.b..9.b..c.9...','6..9..b.a.9.....','a.8.a..c..e.....','d..b..8.........','7.b..9.b..c.9...','6..9..b.c.d.....','d.c.b..8..a.b...','9..b..7.........'],
  bc:[5,3,0,4,5,3,1,4],B:['c.......e...c...','a.......c...a...','b...9...7...9...','8.......b.......','c.......e...g...','e...f...c.......','a...c...f...e...','d.......b...a.8.'],
  ba:['0..0..4.7..4..0.','0.....0.4.....4.'],ar:['..2...4...2...4.','..4.2...4.7...2.'],d:{A:{bombo:'9.....6.9.......',caja:'....7.......7...',charles:'5.3.5.3.5.3.5.3.',madera:'..5..5....5..5..',yunque:'............4...'},B:{bombo:'9.......9..5....',palmas:'....7.......7...',charles:'3.3.3.3.3.3.3.3.'}}},
 {/* Playa: ukelele, maracas y claves */s:.158,N:16,sw:.06,r:53,e:'jonio',M:5,l:'uke',l2:'flauta',bi:'bajo',ai:'marimba',v:.86,sala:[.7,.35],
  ac:[0,3,1,4,0,3,4,0],A:['9..b..e...d.b...','c..e..c.........','a..c..f...e.c...','d..b..8.b.......','9..b..e...d.b...','c..e..g...f.e...','f.e.d...b..d....','e.........b.9...'],
  bc:[5,2,3,0,5,2,1,4],B:['g.....f.e.......','d.....e.d...b...','c...e...h...g...','e.......b.......','g.....f.e.......','d.....g...d.....','f...e...c...a...','b...d...f.......'],
  ba:['0.....4...7.4...','0.....4.....4.0.'],ar:['..2.4...2.4...2.','4...2...4...2...'],d:{A:{bombo:'7.....5.7.....5.',maraca:'5.3.4.3.5.3.4.3.',madera:'6..6..6...6.6...',bongo:'......5.......55'},B:{bombo:'7.....5.7.....5.',maraca:'5.3.4.3.5.3.4.3.',bongob:'....5.......5.5.',palmas:'....4.......4...'}}},
 {/* Selva: kalimba y bongos, escala antigua */s:.136,N:16,sw:.08,r:50,e:'dorio',M:0,l:'kalimba',l2:'flauta',bi:'bajo',ai:'marimba',v:.71,sala:[.9,.3],
  ac:[0,0,3,0,0,6,3,0],A:['e.e..c.b..9.b...','7.9..b.a..9.7...','e.e..c.a..c.e...','b.....9.b.......','e.e..c.b..9.b...','d.d..b.a..8.a...','c.a..c.e..g.e...','f.e..b.9..7.....'],
  bc:[3,0,6,0,3,0,6,0],B:['c.....e.c...a...','b.....9.b.......','d.....f.d...a...','e...........b...','c.....e.h.......','g...e...b.......','d...f...h...f...','e...............'],
  ba:['0..0..7...0.4.7.','0.....4.7.....4.'],ar:['..4...7...4...2.','4.2.4...7.4.2...'],d:{A:{bombo:'8.......6.......',bongo:'6..6.5..6..6.5.6',bongob:'..5....6....5...',maraca:'4.3.4.3.4.3.4.3.'},B:{bombo:'8.....5.8.......',bongob:'6..5..6...6..5..',madera:'....5.......5.5.',maraca:'4...4...4...4...'}}},
 {/* Volcán: metales graves y tambores */s:.122,N:16,r:40,e:'frigio',M:0,l:'trompa',l2:'sinte',bi:'bajos',ai:'punteo',ol:12,v:.6,sala:[1.2,.22],
  ac:[0,0,1,1,3,3,1,0],A:['7...7.8.7...b...','a.9.8...7.......','8...8.9.8...c...','c.b.a...8.......','a...a.b.c...e...','e.d.c...a.......','c.b.a...8...9...','7.......4.......'],
  bc:[3,0,1,0,3,0,1,0],B:['e.....d.c.......','b.....a.9.......','c.....b.a.......','b...............','e.....g.h.......','i.....h.g...e...','f...e...c...8...','7...............'],
  ba:['0..00..00..00.0.','0..0..0.0..0..0.'],ar:['7.4.7.9.7.4.7.9.','0.4.7.4.0.4.7.4.'],d:{A:{tambor:'9..5..9...5.9...',bombo:'9...9...9...9...',yunque:'....5.......5..3',caja:'....6.......6...'},B:{tambor:'9.....6.9.....6.',bombo:'9.......9.......',caja:'....7.......7.45',charles:'4.4.4.4.4.4.4.4.'}}},
 {/* Nieve: campanas en seis por ocho, con mucho aire */s:.165,N:12,r:58,e:'lidio',M:5,l:'campana',l2:'flauta',bi:'bajo',ai:'kalimba',v:.89,sala:[1.4,.55],
  ac:[0,1,0,4,5,1,4,0],A:['9.....b..e..','c.....a..8..','9.....b..g..','f.....d.....','c..e..g.....','f..h..c.....','d..f..b.....','9..b..e.....'],
  bc:[2,5,1,4,2,5,1,0],B:['g.....f..d..','e.....c.....','f.....a..c..','d...........','g.....i..g..','g.....e..c..','c..a..c..f..','e...........'],
  ba:['0.....4.....','0.....7..4..'],ar:['0.2.4.7.4.2.','4.7.9.7.4.2.'],d:{A:{pandereta:'5..3..5..3..',bombo:'6.....4.....'},B:{pandereta:'5..3..5..3..',bombo:'6.....4..3..',madera:'...4.....4..'}}},
 {/* Cosmos: secuencia de sintetizador que no para */s:.128,N:16,r:57,e:'eolio',M:0,l:'sinte',l2:'campana',bi:'bajos',ai:'punteo',v:.69,sala:[1.3,.4],
  ac:[5,6,0,0,5,6,2,4],A:['9.....7.5.......','a.....8.6.......','b.....9.e.......','d.c.b...........','c.....9.c.......','d.....a.d.......','g.....e.d.......','f.......b.......'],
  bc:[3,5,0,6,3,5,6,6],B:['a...c...e...c...','g...e...c.......','b...e...g...e...','f...d...a.......','a...c...e...h...','g.......e.......','f...g...h.......','h.......d.......'],
  ba:['0..0..0.0..0..0.','0.....0.0.....0.'],ar:['0.4.7.4.9.7.4.2.','0.4.7.9.b.9.7.4.'],d:{A:{bombo:'9...9...9...9...',charles:'..6...6...6...6.',palmas:'....6.......6...'},B:{bombo:'9.......9.......',charles:'4.4.4.4.4.4.4.4.',caja:'....6.......6...'}}},
 {/* Feria: organillo a tres por cuatro */s:.118,N:12,r:55,e:'jonio',M:-5,l:'organillo',l2:'campana',bi:'bajo',ai:'marimba',v:.78,sala:[.8,.45],
  ac:[0,0,4,4,1,4,0,0],A:['b...c.b.9...','b...e...g...','f...d.f.d...','b.......8...','a...c...f...','d...c.b.8...','9...b...e...','e...........'],
  bc:[5,2,3,0,1,1,4,4],B:['g.......e...','d...b...9...','c...e...h...','g...........','f...h...f...','c.d.c.a.....','b...d...f...','h...f...d...'],
  ba:['0...........','0.......4...'],ar:['....2...4...','....4.4.2.2.'],ar2:['....4...2...','....7...7...'],d:{A:{bombo:'8...........',caja:'....4...4...',pandereta:'....4...4...'},B:{bombo:'8.......3...',madera:'....5.5.5.5.',pandereta:'....3...3...'}}},
 {/* Prisma: cristal, acentos de tres en tres */s:.132,N:16,r:62,e:'mixo',M:-5,l:'cristal',l2:'sinte',bi:'bajos',ai:'punteo',ol2:-12,v:.8,sala:[1.4,.6],
  ac:[0,6,3,0,5,6,3,0],A:['7..9..b..e..b...','6..8..a..d..a...','a..c..e..h..e...','g..e..b..9......','c..e..g..e..c...','d..f..h..f..d...','h..g..e..c..e...','e...............'],
  bc:[3,0,6,3,3,0,1,6],B:['e.....c.a.......','b.....9.e.......','d.....a.f.......','e...............','c.....e.h.......','g.....e.b.......','f.....c.a.......','d...f...h.......'],
  ba:['0.....0.....0...','0..0..0..0..4...'],ar:['0..2..4..7..4.2.','7.4.2.4.7.9.7.4.'],d:{A:{bombo:'9..5..9..5..9...',charles:'6..4..6..4..6.4.',palmas:'....5.......5...'},B:{bombo:'9.....6.....9...',maraca:'4.3.4.3.4.3.4.3.',caja:'....6.......6...'}}}];
/* Menús: kalimba lenta sobre un fondo suave */
const MENU={s:.2,N:16,sw:.05,r:51,e:'jonio',M:3,l:'kalimba',l2:'flauta',bi:'bajo',ai:'uke',v:.74,sala:[1.1,.4],menu:1,
 ac:[0,2,5,3,1,4,0,0],A:['9...b.......e...','d.......b.......','c...e.......g...','e.......c.......','a...c.......f...','f...d...b.......','e...........9...','........b.......'],
 bc:[3,4,2,5,3,4,0,0],B:['c.......e...h...','f.......d.......','g.......d...b...','c.......e.......','h.......g...e...','f.......b.......','e...............','................'],
 ba:['0.......4.......','0.........4.....'],ar:['....4.......7...','..4...7...4...2.'],d:{A:{maraca:'....2.......2...'},B:{maraca:'2...3...2...3...',madera:'......2.......2.'}}};
/* Orden de las partes: entrada, tema, segundo tema, variación, puente. Después vuelve al tema */
const FORMA=[['I',2],['A',8],['B',8],['V',8],['C',4]];
/* can: canción que suena. f: compás en que empezó el tramo final · pt: pausa */
let can=null;
const parte=n=>{if(n<2)return['I',n];n=(n-2)%28;for(const[k,l]of FORMA.slice(1)){if(n<l)return[k,n];n-=l}};
const gradoM=(z,g)=>z.r+ESC[z.e][(g%7+7)%7]+12*Math.floor(g/7);
function calla(q=.12){if(!can)return;const c=can,t=ac.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,q/3);setTimeout(()=>{try{c.g.disconnect();c.e.disconnect()}catch{}},2500)}
function arranca(id,z){if(can&&can.id===id){can.g.gain.cancelScheduledValues(ac.currentTime);can.g.gain.setTargetAtTime(1,ac.currentTime,.05)}
 else{calla(.5);const g=ac.createGain(),d=ac.createDelay(1),fb=ac.createGain(),lp=ac.createBiquadFilter(),en=ac.createGain();g.gain.value=1;g.connect(mu);d.delayTime.value=Math.min(.9,z.s*3);fb.gain.value=.3;lp.frequency.value=2300;en.gain.value=.26;en.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(g);can={id,z,g,e:en,b:{},f:0,az:Math.random()*4|0,co:eqp(ctx)};ms=0;sala(...z.sala)}
 mt=ac.currentTime+.07;can.on=1}
/* golpe o nota que se apaga sola: una sola pieza de audio por nota, conectada a una salida ya hecha para ese volumen */
function toca(k,v,t,semi=0,pa=0,eco=0){const h=hecho['ins:'+k];if(!h?.b.length)return;v=Math.round(v*24)/24;if(v<=0)return;const c=can,id=k+v+'|'+pa+eco;let g=c.b[id];if(!g){g=c.b[id]=ac.createGain();g.gain.value=v*h.g[0]*c.z.v;let s=c.g;if(pa&&ac.createStereoPanner){s=ac.createStereoPanner();s.pan.value=pa;s.connect(c.g)}g.connect(s);if(eco)g.connect(c.e)}
 const s=ac.createBufferSource();s.buffer=h.b[0];if(h.m)s.playbackRate.value=2**((semi-h.m)/12);s.connect(g);s.start(t);return s}
/* nota sostenida de d segundos */
function sosten(k,v,t,semi,d,pa=0,eco=0,at=.02){const h=hecho['ins:'+k];if(!h?.b.length)return;if(!h.so)return toca(k,v,t,semi,pa,eco);const c=can,s=ac.createBufferSource(),g=ac.createGain(),p=g.gain,V1=v*h.g[0]*c.z.v;s.buffer=h.b[0];s.loop=true;s.loopStart=h.a;s.loopEnd=h.z;s.playbackRate.value=2**((semi-h.m)/12);
 p.setValueAtTime(0,t);p.linearRampToValueAtTime(V1,t+at);p.setValueAtTime(V1,t+Math.max(at,d-.05));p.linearRampToValueAtTime(0,t+d+.06);let o=c.b['s'+pa+eco];if(!o){o=c.b['s'+pa+eco]=ac.createGain();let q=c.g;if(pa&&ac.createStereoPanner){q=ac.createStereoPanner();q.pan.value=pa;q.connect(c.g)}o.connect(q);if(eco)o.connect(c.e)}s.connect(g);g.connect(o);s.start(t);s.stop(t+d+.08)}
const largo=(s,i)=>{let n=1;while(i+n<s.length&&s[i+n]==='.')n++;return n};
/* un paso de la canción z: compás n, paso i, en el instante t */
function paso(z,n,i,t){const c=can,F=c.f,s=z.s*(F?.88:1),up=F?2:0,nf=F?n-F.n:0,rest=F||c.aviso?G?G.left-(t-ac.currentTime):99:99;let[k,m]=F?[nf%8<4?'A':'B',nf%8]:parte(n);
 const cuenta=F&&rest<(z.N*z.s*.88)*2.2,b=k==='C'?m%2:m%8,B1=k==='B',mel=(B1?z.B:z.A)[b],ch=(B1?z.bc:z.ac)[b],alt=(n>>2)+c.az&1,q=g=>gradoM(z,g)+up;
 const vm=()=>rnd(.9,1.08),D=z.d[B1||k==='V'&&alt?'B':'A'],ult=i>=z.N*.75,rell=(k==='I'||k==='C'?m%4===(k==='I'?1:3):b%4===3||c.aviso===n)&&!z.menu;
 /* percusión */
 if(!cuenta){if(k!=='C'||m>1)for(const p in D){if(k==='I'&&m===0&&p!=='bombo'&&p!=='maraca'&&p!=='charles'&&p!=='pandereta')continue;const w=+D[p][i];if(w&&!(rell&&ult&&p!=='bombo'))toca(p,w/9*.62*vm(),t,0,{charles:.25,maraca:-.3,madera:.35,bongo:-.35,bongob:.2,yunque:.4,pandereta:-.25,palmas:.12}[p]||0)}
  if(F&&!z.menu){if(i%2===1||z.N===12&&i%4===2)toca('charles',i%4===3?.42:.28,t,0,.25);if(i%4===0)toca('bombo',.6,t);if(i===0&&nf%4===0)toca('plato',.42,t,0,-.2)}
  else if(i===0&&(k==='A'||k==='B'||k==='V')&&m===0&&!z.menu)toca('plato',.3,t,0,-.2);
  if(rell&&ult)toca(z.N===12||n%8===7||c.aviso===n?'tambor':'caja',(.28+(i-z.N*.75)*.09)*vm(),t);
  if(c.co&&!z.menu&&i%8===4)toca('palmas',.4,t,0,i===4?-.3:.3)}
 else{/* últimos segundos: todo empuja hacia la nota final */const u=clamp(1-rest/4.4,0,1);if(i%2===0||u>.5)toca('caja',.16+u*.4,t);if(i%4===0){toca('bombo',.62,t);toca('tambor',.3+u*.3,t)}if(i%2===0){let a=gradoM(z,4);while(a>51)a-=12;toca(z.bi,.62,t,a+up+(i%4?12:0))};if(i%4===0&&rest>.12){const g=14-Math.ceil(rest/(s*4));sosten(z.l,.62,t,q(g)+(z.ol||0),s*3.6,0,1);toca(z.ai,.4,t,q(g-2)+(z.ol||0),.3)}return}
 /* bajo */
 const gb=z.ba[B1||k==='V'&&alt?1:0][i];if(k==='C'?i===0:gb!=='.'){let a=gradoM(z,ch);while(a>51)a-=12;toca(z.bi,k==='C'?.55:.62*vm(),t,a+up+(k==='C'?0:gradoM(z,ch+ +gb)-gradoM(z,ch)))}
 /* fondo de acordes */
 if(i===0&&(k!=='I'||m))for(const h of[0,2,4]){let a=z.r+ESC[z.e][(ch+h)%7]+up;while(a<55)a+=12;while(a>67)a-=12;sosten('colchon',k==='C'||z.menu?.24:.15,t,a,z.N*s*.98,h-2?(h-2)*.18:0,0,k==='C'||z.menu?.35:.1)}
 /* acompañamiento */
 const pa=z.ar[(B1?1:0)^(alt&&k!=='A'?1:0)],ga=pa[i];if((k!=='I'||m)&&ga!=='.'&&ga!==undefined){let a=q(ch+parseInt(ga,36)+(z.r<48?14:z.r>=57?0:7));while(a>84)a-=12;toca(z.ai,(k==='C'||z.menu?.3:.27)*vm(),t,a,.3,k==='C'?1:0);if(z.ar2){const g2=z.ar2[B1?1:0][i];if(g2!=='.')toca(z.ai,.2,t,q(ch+parseInt(g2,36)+7),-.3)}}
 if(F&&!z.menu&&i%2===1&&z.N===16){let a=q(ch+[7,9,11,9][(i>>1)%4]+(z.r<48?7:0));while(a>86)a-=12;toca(z.ai,.17,t,a,-.35)}
 /* melodía: en el tema la lleva l; en B y en la variación, l2, con l a la tercera */
 if(k==='I')return;const x=mel[i];if(x&&x!=='.'&&x!=='-'){const g=parseInt(x,36),d=Math.min(largo(mel,i),z.N===12?8:9)*s*.95,o1=z.ol||0,o2=z.ol2||0;
  if(c.co){/* en equipo: dos instrumentos que se contestan, uno a cada lado, y al final juntos */const jun=k==='V'||F,yo=n%2===0;if(yo||jun)sosten(z.l,.66,t,q(g)+o1,d,-.35,1);if(!yo||jun)sosten(z.l2===z.l?'marimba':z.l2,jun?.46:.6,t,q(jun?g-2:g)+o2,d,.35,1)}
  else if(k==='C'){if(m<4)sosten(z.l2,.42,t,q(g)-(z.r>=57?12:0)+o1,d,0,1)}
  else{const s2=B1||k==='V',I1=s2?z.l2:z.l,oI=s2?o2+(z.r<48?12:0):o1;sosten(I1,(z.menu?.6:.66)*vm(),t,q(g)+oI,d,0,1);
   if(k==='V'||F)sosten(s2?z.l:z.l2,.32,t,q(g-2)+(s2?o1:o2),d,k==='V'?-.25:.25);
   if(F&&!h12(z,g))toca(z.ai,.24,t,q(g)+12+o1,-.2)}}
 /* adorno: en las repeticiones, a veces, una nota del acorde en el hueco */
 else if((n>28||m>=4)&&i%2===0&&x==='.'&&!z.menu&&Math.random()<.09)toca(z.ai,.3,t,q(ch+pick([7,9,11])+(z.r<48?7:0)-(z.r>60?7:0)),.2,1)}
const h12=(z,g)=>gradoM(z,g)+(z.ol||0)>76;
/* La llama el bucle del juego en partida y un temporizador el resto del tiempo */
function music(){if(!ac)return;const enP=mode==='play'&&G;musNivel(!enP||G.over!==null?'menu':G.left<=10&&G.pre<=0?'final':G.dbl?'doble':'juego');const q=!P.set.mus||document.hidden?null:mode==='menu'?'menu':enP?G.pre>0?null:'p'+G.gid:null,z=mode==='menu'?MENU:SONG[ctx?.ws||0]||SONG[0];
 const pr=mode==='menu'?'menu':enP?'p'+G.gid:null;if(pr&&pr!==preparado){preparado=pr;prepara()}
 if(!q){if(can?.on){can.on=0;calla2()}return}
 if(!can?.on||can.id!==q){if(!hecho['ins:'+z.bi]||!hecho['ins:'+z.l])return;arranca(q,z)}
 const t=ac.currentTime;if(mt<t-.02)mt=t+.03;
 while(mt<t+.3){const N=z.N,i=ms%N,n=ms/N|0;
  if(i===0&&enP&&!can.f&&G.left<200){/* el tramo final empieza en el compás más cercano a los 30 segundos */const r=G.left-(mt-t)-30,L=N*z.s;can.aviso=r>L/2&&r<=L*1.5?n:-1;if(r<=L/2)can.f={n}}
  const sw=(z.sw||0)*z.s*(i&1);paso(z,n,i,mt+sw+rnd(0,.004));ms++;mt+=z.s*(can.f?.88:1)}}
let preparado=null;
/* pausa: baja sin perder el sitio */
const calla2=()=>{const t=ac.currentTime;can.g.gain.cancelScheduledValues(t);can.g.gain.setTargetAtTime(0,t,.05)};
/* Final de partida: la canción se corta y su mismo instrumento remata en el mismo tono. Suena aunque solo esté puesta la música o solo los efectos */
function final(k){if(!P.set.sfx&&!P.set.mus)return;if(can?.id==='fin')calla(.06);if(P.set.sfx)voz(k==='lose'?'pierde':'gana',{z:k==='lose'?0:.285});const z=SONG[ctx?.ws||0]||SONG[0],up=can?.f?2:0;if(can?.on){can.on=0;calla2()}
 const g=ac.createGain(),e=ac.createGain();g.gain.value=.55;g.connect(mg);e.gain.value=.3;e.connect(rv);const an=can;can={id:'fin',z:{...z,v:1},g,e,b:{},f:up?{n:0}:0};
 const T0=72+z.M+up,t0=ac.currentTime+.09,o1=z.l==='campana'||z.l==='cristal'?12:z.l==='trompa'?-12:0,L=z.l,L2=k==='juntos'&&z.l2===z.l?'marimba':z.l2;
 const N1=(ins,v,q,m,d=.2,pa=0)=>sosten(ins,v,t0+q,T0+m,d,pa,1),ac3=(q,L3,d,v=.34)=>L3.forEach((m,i)=>sosten('colchon',v,t0+q,T0-12+m,d,(i-1)*.3,1,.03));
 const go=()=>{if(k==='lose'){const s=.17;/* baja despacio y se queda en suspenso: anima a repetir */
   [[0,4],[2,2],[4,0],[5.5,-1]].forEach(([q,m])=>N1(L,.85,q*s,m+o1,s*1.8));N1(L,.9,8*s,-3+o1,1.5);N1(L2,.4,8*s,Math.min(0,o1),1.5,.2);ac3(0,[5,9,12],s*3.8);ac3(4*s,[7,11,14],s*3.8);ac3(8*s,[9,12,16],1.7);[[0,-7],[4,-5],[8,-15]].forEach(([q,m])=>toca(z.bi,.8,t0+q*s,T0-24+12+m));toca('tambor',.5,t0+8*s);return}
  const s=.115;[[0,'caja',.4],[1,'caja',.3],[1.5,'caja',.3],[3,'tambor',.6],[4.5,'tambor',.6],[5,'caja',.4],[5.5,'caja',.5],[6,'plato',.8],[6,'bombo',.9]].forEach(([q,p,v])=>toca(p,v,t0+q*s));
  [[0,-7],[3,-5],[6,-12]].forEach(([q,m])=>toca(z.bi,.85,t0+q*s,T0-12+m));ac3(0,[5,9,12],s*2.8);ac3(3*s,[7,11,14],s*2.8);ac3(6*s,[12,16,19],1.7,.42);
  if(k==='juntos'){/* uno empieza, el otro contesta y rematan juntos */[[0,-5],[1,0],[2,4]].forEach(([q,m])=>N1(L,.95,q*s,m+o1,s,-.45));[[3,7],[4,9],[5,11]].forEach(([q,m])=>N1(L2,.8,q*s,m,s,.45));N1(L,1,6*s,12+Math.min(0,o1),1.4,-.35);N1(L2,.75,6*s,7,1.4,.35);[[9,7,-1],[10,9,1],[11,12,-1],[12,16,1]].forEach(([q,m,p])=>N1(p<0?L:L2,.7,q*s,m,q>11?.9:s,p*.45));for(const q of[9,10.5,12])toca('palmas',.7,t0+q*s,0,q===10.5?.4:-.4)}
  else{[[0,7],[1.5,4],[3,7],[4,9],[5,11]].forEach(([q,m])=>N1(L,.95,q*s,m+o1,s*1.2));N1(L,1,6*s,12+Math.min(0,o1),1.5);N1(L2,.42,6*s,4,1.5,.25);[12,16,19,24].forEach((m,i)=>toca('campana',.4-i*.05,t0+(7.5+i*.75)*s,T0+m,.3-i*.2,1))}};
 const nec=[L,L2,z.bi,'colchon','caja','tambor','plato','bombo','palmas','campana'].map(k=>'ins:'+k),c0=can,ti=ac.currentTime;
 if(nec.every(i=>hecho[i]))go();else Promise.all(nec.map(i=>hornea(i,1))).then(()=>{if(can===c0&&ac.currentTime-ti<.6)go()});
 setTimeout(()=>{try{an?.g.disconnect();an?.e.disconnect()}catch{}},2500)}

/* ================= Ambiente y criaturas ================= */
let ambT=0,criT=0,vivos=new Map(),gidC=0;
function ambient(dt){if(!ac||!P.set.sfx||mode!=='play'||document.hidden)return;criaturas(dt);if((ambT-=dt)>0)return;ambT=rnd(4,8);if(G.pre<=0)voz('amb'+(ctx.ws||0))}
/* el dragón resopla y la sierra zumba mientras están en el campo; se mira la partida cuatro veces por segundo */
function criaturas(dt){if(!G||(criT-=dt)>0)return;criT=.25;if(gidC!==G.gid){gidC=G.gid;vivos=new Map()}const t=ac.currentTime,ve=new Set();
 for(const e of G.en){if(e.dead||e.k!=='dragon'&&e.k!=='fenix'&&e.k!=='sierra')continue;ve.add(e.i);const c=vivos.get(e.i)||{t:t+.7,k:e.k};c.x=e.x;c.y=e.y;if(t>=c.t){if(e.k==='sierra'){voz('zumbido',{x:e.x});c.t=t+.42}else if(!(e.frz>0)){voz('fuego',{x:e.x,r:e.k==='fenix'?1.25:rnd(.92,1.06),v:e.o?.7:1});c.t=t+rnd(1.3,1.9)}}vivos.set(e.i,c)}
 for(const[i,c]of vivos)if(!ve.has(i)){vivos.delete(i);if(c.k==='dragon'&&!G.en.some(e=>e.k===c.k&&Math.hypot(e.x-c.x,e.y-c.y)<1.5))voz('caedragon',{x:c.x})}}

/* k: qué pasa · v: dato · x: posición de 0 a 12 (opcional) */
ev=(k,v,x)=>{if(mode!=='play')return;if(k==='reac'){if(ctx?.role==='h')oido(k,v);reacEv(v);return}if(k==='evo'){snd('level');say(`${CARDS[v].n}: ¡${EVO[v][0]}!`,1.6);return}if(ctx?.role==='h')oido(k,v,x);snd(k,v,x);if(k==='apuro'&&v===0&&ctx.type!=='2p')say('¡Último aliento!',1.6);if(k==='cerco'&&ctx.type!=='2p'){if(v===0){const n=P.cev=(P.cev|0)+1;prog('cerco',1);const g=x?Math.max(1,Math.round(x/G.N*100)):0;say((n<4?'¡Cercado! Mancha tuya':'¡Cercado!')+(g?` +${g} %`:''),n<4?1.8:1.2)}else if((P.cem|0)<2){P.cem=(P.cem|0)+1;say('¡Te han cercado!',1.8)}}if(k==='barril')setTimeout(()=>{if(mode==='play'&&G?.cg&&G.over===null)say('¡Barril! Rodéalo de tu color',1.8)},1500);if(k==='boss'){say(v,1.9);V.avisa()}if(k==='last'&&v>0&&v<6)cuentaFin(v);if(k==='big'){if(!(G?.pl.length>2)&&(v===0||ctx.type==='2p'))say('¡Menudo manchurrón!',1);react(1,v===0?1:0,.45)}if(k==='double')say('¡Maná doble!');if(k==='extra')say('¡Tiempo extra! 15 segundos más',1.8);if(k==='brava')say(CARDS[v]?.n+' en modo bravo',1.1);if(k==='bastion'&&(ctx.type==='2p'||bsAv(v)))say(ctx.type==='2p'?'¡El bastión cambia de color!':v===0?(P.bsv|0)<6?(P.bsv=(P.bsv|0)+1,'¡Bastión tuyo! Dispara por ti'):'¡Bastión tuyo!':'Has perdido un bastión',1.2);if(k==='go')say('¡A pintar!',1);if(P.set.vib&&(k==='boom'||k==='die'&&Math.random()<.2))try{navigator.vibrate?.(25)}catch{}};
