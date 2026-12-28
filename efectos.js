/* Efectos: humo, fuego, chispas, destellos, ondas y manchas. Todo son cuadraditos con dibujo que van juntos en una sola llamada al móvil.
   q() pinta uno solo en este fotograma; p() suelta uno que vive por su cuenta. suelo=1 lo tumba en el campo; luz=1 suma brillo en vez de tapar. */
const Fx=(()=>{const T3=THREE,MAX=1000,TAU=Math.PI*2,SUAVE=0,HUMO=1,CHISPA=2,ONDA=3,LLAMA=4,MANCHA=5,RAYO=6,MAGIA=7;
let malla=null,geo,aP,aS,aC,n=0,vivas=[],poco=false;const cache={},rgb=h=>cache[h]||(cache[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)),ale=(a,b)=>a+Math.random()*(b-a);
function atlas(){const N=128,c=document.createElement('canvas');c.width=N*4;c.height=N*2;const x=c.getContext('2d');let sd=77;const r=()=>(sd=(sd*16807+11)%2147483647)/2147483647;
 const en=(i,f)=>{x.save();x.beginPath();x.rect(i%4*N,(i>>2)*N,N,N);x.clip();x.translate(i%4*N+64,(i>>2)*N+64);f();x.restore()},rad=(R,L,a=0,b=0)=>{const g=x.createRadialGradient(a,b,0,a,b,R);L.forEach(([q,c])=>g.addColorStop(q,c));return g};
 en(SUAVE,()=>{x.fillStyle=rad(62,[[0,'#fff'],[.25,'#ffffffb0'],[.6,'#ffffff30'],[1,'#fff0']]);x.fillRect(-64,-64,128,128)});
 /* nube con volumen: bolas claras arriba a la izquierda y sombra abajo */
 en(HUMO,()=>{const B=[[0,0,34],[-22,8,24],[22,6,25],[-10,-20,24],[14,-18,23],[0,24,23]];for(const[a,b,q]of B){x.fillStyle='#c3c8d6';x.beginPath();x.arc(a,b+3,q,0,TAU);x.fill()}for(const[a,b,q]of B){x.fillStyle=rad(q,[[0,'#fff'],[.65,'#fff'],[1,'#e8ebf300']],a-3,b-4);x.beginPath();x.arc(a-2,b-3,q,0,TAU);x.fill()}});
 en(CHISPA,()=>{x.fillStyle=rad(26,[[0,'#fff'],[.4,'#ffffff80'],[1,'#fff0']]);x.fillRect(-64,-64,128,128);x.fillStyle='#fff';for(const[L,W]of[[60,6],[34,5]]){x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+(L<50?TAU/8:0),q=i%2?W:L;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.fill()}});
 en(ONDA,()=>{x.fillStyle=rad(63,[[0,'#fff0'],[.6,'#fff0'],[.8,'#ffffff55'],[.9,'#fff'],[.95,'#fff'],[1,'#fff0']]);x.fillRect(-64,-64,128,128)});
 en(LLAMA,()=>{const g=(s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,-60*s);x.bezierCurveTo(10*s,-30*s,42*s,-10*s,36*s,24*s);x.bezierCurveTo(30*s,58*s,-30*s,58*s,-36*s,24*s);x.bezierCurveTo(-40*s,0,-14*s,-14*s,0,-60*s);x.fill()};x.filter='blur(3px)';g(1,'#9a9a9a');x.translate(0,8);g(.72,'#d8d8d8');x.translate(0,8);g(.42,'#fff')});
 en(MANCHA,()=>{x.fillStyle='#fff';const P=[];for(let i=0;i<22;i++){const a=i*TAU/22,q=i%2?30+r()*6:40+r()*16;P.push([Math.cos(a)*q,Math.sin(a)*q])}x.beginPath();P.forEach((p,i)=>{const z=P[(i+1)%22],m=[(p[0]+z[0])/2,(p[1]+z[1])/2];i?x.quadraticCurveTo(...p,...m):x.moveTo(...m)});x.closePath();x.fill();for(let i=0;i<9;i++){const a=r()*TAU,q=46+r()*12;x.beginPath();x.arc(Math.cos(a)*q,Math.sin(a)*q,2+r()*4,0,TAU);x.fill()}});
 en(RAYO,()=>{const g=x.createLinearGradient(0,-64,0,64);g.addColorStop(0,'#fff0');g.addColorStop(.3,'#ffffff40');g.addColorStop(.46,'#fff');g.addColorStop(.54,'#fff');g.addColorStop(.7,'#ffffff40');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(-64,-64,128,128);x.globalCompositeOperation='destination-in';const h=x.createLinearGradient(-64,0,64,0);h.addColorStop(0,'#fff0');h.addColorStop(.12,'#fff');h.addColorStop(.88,'#fff');h.addColorStop(1,'#fff0');x.fillStyle=h;x.fillRect(-64,-64,128,128)});
 en(MAGIA,()=>{x.strokeStyle='#fff';for(const[q,w]of[[56,3],[47,1.6],[24,2]]){x.lineWidth=w;x.beginPath();x.arc(0,0,q,0,TAU);x.stroke()}x.lineWidth=2;for(const o of[0,TAU/8]){x.beginPath();for(let i=0;i<4;i++)x[i?'lineTo':'moveTo'](Math.cos(o+i*TAU/4)*47,Math.sin(o+i*TAU/4)*47);x.closePath();x.stroke()}});
 const t=new T3.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T3.LinearMipmapLinearFilter;t.flipY=false;return t}
function init(sc){geo=new T3.InstancedBufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));geo.setIndex([0,1,2,0,2,3]);const at=k=>{const a=new T3.InstancedBufferAttribute(new Float32Array(MAX*4),4);a.setUsage(T3.DynamicDrawUsage);geo.setAttribute(k,a);return a};aP=at('aP');aS=at('aS');aC=at('aC');geo.instanceCount=0;
 const m=new T3.ShaderMaterial({uniforms:{tA:{value:atlas()}},transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendEquation:T3.AddEquation,
  vertexShader:`attribute vec4 aP,aS,aC;varying vec2 vU;varying vec4 vC;varying float vL;
   void main(){float cel=mod(aS.z,8.),su=step(8.,mod(aS.z,16.));vL=step(16.,aS.z);vC=aC;vec2 q=position.xy*aS.xy;float c=cos(aP.w),s=sin(aP.w);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
    vec2 k=vec2(position.x+.5,.5-position.y);if(su>.5)k.y=position.y+.5;k=clamp(k,.02,.98);vU=(vec2(mod(cel,4.),floor(cel/4.))+k)/vec2(4.,2.);
    vec3 w=aP.xyz;if(su>.5)w+=vec3(q.x,0.,q.y);else{vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w+=R*q.x+U*q.y+normalize(cameraPosition-w)*min(.7,max(aS.x,aS.y)*.5);}
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform sampler2D tA;varying vec2 vU;varying vec4 vC;varying float vL;void main(){vec4 t=texture2D(tA,vU);float a=t.a*vC.a;if(a<.004)discard;gl_FragColor=vec4(t.rgb*vC.rgb*a,a*(1.-vL*.3));}`});
 malla=new T3.Mesh(geo,m);malla.frustumCulled=false;malla.renderOrder=4;sc.add(malla)}
function q(k,x,y,z,sx,sy,rot,c,a,luz=0,suelo=0){if(n>=MAX||a<=.01)return;const i=n++*4,P=aP.array,S=aS.array,K=aC.array;P[i]=x;P[i+1]=y;P[i+2]=z;P[i+3]=rot;S[i]=sx;S[i+1]=sy;S[i+2]=k+(suelo?8:0)+(luz?16:0);S[i+3]=0;K[i]=c[0];K[i+1]=c[1];K[i+2]=c[2];K[i+3]=a}
/* l vida · s0,s1 tamaño al nacer y al morir · vx,vy,vz velocidad · g caída · fr freno · c,c2 color al nacer y al morir · e alarga */
function p(o){if(vivas.length>(poco?130:620))return;vivas.push({t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,fr:0,s0:.3,s1:.3,l:.5,r:0,vr:0,a:1,e:1,luz:0,suelo:0,c:'#ffffff',...o,c0:rgb(o.c||'#ffffff'),c1:rgb(o.c2||o.c||'#ffffff')})}
function pinta(dt,low){poco=low;let j=0;const c=[0,0,0];for(const v of vivas){v.t+=dt;if(v.t>=v.l)continue;vivas[j++]=v;if(v.t<0)continue;const u=v.t/v.l,f=Math.max(0,1-v.fr*dt);v.vx*=f;v.vz*=f;v.vy=v.vy*f-v.g*dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt;if(v.g>0&&v.y<.3){v.y=.3;v.vy*=-.35}v.r+=v.vr*dt;const w=1-(1-u)*(1-u),s=v.s0+(v.s1-v.s0)*w;for(let i=0;i<3;i++)c[i]=v.c0[i]+(v.c1[i]-v.c0[i])*u;q(v.k,v.x,v.y,v.z,s*v.e,s,v.r,c,v.a*(u<.12?u/.12:u>.55?(1-u)/.45:1),v.luz,v.suelo)}vivas.length=j;
 geo.instanceCount=n;for(const a of[aP,aS,aC]){a.updateRange.count=n*4;a.needsUpdate=true}malla.visible=n>0;n=0}
/* recetas */
const mez=c=>'#'+rgb(c).map(v=>Math.round((v*.55+.45)*255).toString(16).padStart(2,'0')).join('');
const vuelta=(N,f)=>{const o=ale(0,TAU);for(let i=0;i<N;i++)f(o+i*TAU/N+ale(-.3,.3),i)},cu=k=>poco?Math.ceil(k/3):k;
const chispas=(x,y,z,N,c,v=4,s0=.3,s=s0*1.7)=>vuelta(cu(N),a=>{const w=ale(.5,1)*v;p({k:CHISPA,x,y,z,vx:Math.cos(a)*w,vz:Math.sin(a)*w,vy:ale(.5,3),g:8,fr:1.5,s0:s*ale(.7,1.3),s1:.04,l:ale(.22,.45),r:ale(0,3),vr:ale(-8,8),c:'#ffffff',c2:c,luz:1})});
const humo=(x,y,z,N,c,s=.5,v=1.2,a=.8)=>vuelta(cu(N),g=>{const w=ale(.4,1)*v;p({k:HUMO,x:x+Math.cos(g)*s*.3,y,z:z+Math.sin(g)*s*.3,vx:Math.cos(g)*w,vz:Math.sin(g)*w,vy:ale(.3,1.1),fr:2.6,s0:s*ale(.45,.7),s1:s*ale(1.1,1.6),l:ale(.4,.75),r:ale(0,6),vr:ale(-1.2,1.2),c:poco?c:mez(c),c2:c,a})});
const destello=(x,y,z,s,c,l=.16)=>{p({k:SUAVE,x,y,z,s0:s*.7,s1:s*1.25,l,c:'#ffffff',c2:c,luz:1});p({k:CHISPA,x,y:y+.05,z,s0:s*.9,s1:s*.3,l,r:ale(0,3),luz:1,c:'#fff6d8'})};
const onda=(x,z,s,c,l=.35,a=.9)=>p({k:ONDA,x,y:.34,z,s0:s*.25,s1:s*2,l,c:'#ffffff',c2:c,a,suelo:1,luz:1});
const mancha=(x,z,s,c,l=.7)=>p({k:MANCHA,x,y:.285,z,s0:s*1.3,s1:s*2,l,c,a:.75,suelo:1,r:ale(0,6)});
/* col: color del bando · clara: el mismo, más claro */
function explota(x,z,s,col,clara){mancha(x,z,s*1.05,clara,.9);humo(x,.5,z,10,col,s*.75,s*2.1,.95);humo(x,.8,z,5,'#ffffff',s*.5,s*1.1,.8);onda(x,z,s*1.35,'#fff2b0',.42,1);p({k:ONDA,t:-.08,x,y:.33,z,s0:s*.2,s1:s*1.9,l:.42,c:clara,c2:col,a:.8,suelo:1});
 vuelta(cu(11),a=>p({k:LLAMA,x,y:.9,z,vx:Math.cos(a)*s*ale(1.6,2.6),vz:Math.sin(a)*s*ale(1.6,2.6),vy:ale(1,3),fr:2.6,s0:s*.95,s1:s*.2,l:ale(.3,.52),r:ale(-.6,.6),c:'#fff2a0',c2:'#ff4a10',luz:1}));p({k:SUAVE,x,y:1,z,s0:s*1.2,s1:s*2.4,l:.3,c:'#fff6c0',c2:'#ff7a1a',luz:1});p({k:CHISPA,x,y:1.2,z,s0:s*2.6,s1:s*.8,l:.2,r:ale(0,3),c:'#ffffff',c2:'#ffe27a',luz:1});chispas(x,.9,z,16,'#ffb52e',s*4,.55)}
function hielo(x,z,s){destello(x,.8,z,s*1.5,'#8fe6ff',.24);onda(x,z,s*1.25,'#8fe6ff',.5);humo(x,.5,z,12,'#c9f1ff',s*.5,s*1.5,.6);vuelta(cu(16),a=>{const w=ale(.3,1)*s*2.3;p({k:CHISPA,x,y:.7,z,vx:Math.cos(a)*w,vz:Math.sin(a)*w,vy:ale(1,3),g:4,fr:1.6,s0:ale(.2,.45),s1:.05,l:ale(.5,.95),vr:ale(-5,5),c:'#ffffff',c2:'#6fd6ff',luz:1})})}
const muere=(x,y,z,s,col)=>{humo(x,y,z,6,col,s*.75,1.5,.85);chispas(x,y+.2,z,6,'#ffe27a',3.6,.26);destello(x,y+.1,z,s*1.1,col,.13)};
const polvo=(x,z,s,c='#e9e2d2')=>vuelta(cu(6),a=>p({k:HUMO,x:x+Math.cos(a)*s*.5,y:.34,z:z+Math.sin(a)*s*.5,vx:Math.cos(a)*2.2*s,vz:Math.sin(a)*2.2*s,vy:.25,fr:4,s0:s*.25,s1:s*.65,l:ale(.28,.45),r:ale(0,6),c:'#ffffff',c2:c,a:.7}));
const linea=(k,x,z,x2,z2,y,w,c,a,luz=1)=>{const l=Math.hypot(x2-x,z2-z);q(k,(x+x2)/2,y,(z+z2)/2,l,w,Math.atan2(z2-z,x2-x),c,a,luz,1)};
return{init,q,p,pinta,rgb,ale,chispas,humo,destello,onda,mancha,explota,hielo,muere,polvo,linea,limpia(){vivas.length=0;n=0;if(geo)geo.instanceCount=0;if(malla)malla.visible=false},get n(){return vivas.length},SUAVE,HUMO,CHISPA,ONDA,LLAMA,MANCHA,RAYO,MAGIA}})();
/* Destellos por encima de los menús: cofres, subidas de carta y de nivel. Un lienzo 2D que se quita solo al acabar. x,y en puntos de pantalla */
const Brillo=(()=>{let cv=null,x=null,L=[],on=false,ant=0;const TAU=Math.PI*2,al=(a,b)=>a+Math.random()*(b-a),dibujos={};
/* cada color se dibuja una vez con su halo y luego se copia */
const luz=c=>{if(dibujos[c])return dibujos[c];const d=document.createElement('canvas');d.width=d.height=64;const g=d.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.22,c);r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return dibujos[c]=d};
const estrella=(q,s,r)=>{x.save();x.translate(q.x,q.y);x.rotate(r);x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,R=i%2?s*.2:s;x.lineTo(Math.cos(a)*R,Math.sin(a)*R)}x.fillStyle='#fff';x.fill();x.restore()};
function paso(n){if(!L.length){cv.remove();cv=null;on=false;return}requestAnimationFrame(paso);const dt=Math.min(.04,(n-ant)/1000);ant=n;x.clearRect(0,0,innerWidth,innerHeight);x.globalCompositeOperation='lighter';
 /* con una ventana delante, los destellos no tapan lo que se lee */const M=document.getElementById('modal'),ven=M&&!M.hidden;L=L.filter(q=>(q.t+=dt)<q.l);for(const q of L){if(q.t<0||ven&&q.onda)continue;const u=q.t/q.l;x.globalAlpha=Math.min(1,(1-u)*1.8)*(ven?.4:1);
  if(q.onda){x.strokeStyle=q.c;x.lineWidth=q.w*(1-u);x.beginPath();x.arc(q.x,q.y,q.onda*(1-(1-u)**3),0,TAU);x.stroke();continue}
  if(q.haz){x.save();x.translate(q.x,q.y);x.rotate(q.r+u*q.vr);const R=q.haz*Math.min(1,u*5),g=x.createLinearGradient(0,0,R,0);g.addColorStop(0,q.c);g.addColorStop(1,q.c+'00');x.globalAlpha=.55*Math.sin(Math.min(1,u*1.15)*Math.PI);x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(R,-R*q.w);x.lineTo(R,R*q.w);x.fill();x.restore();continue}
  if(q.ax!==undefined){const k=u*u;q.x=q.x0+(q.ax-q.x0)*k;q.y=q.y0+(q.ay-q.y0)*k}else{const f=Math.exp(-q.f*dt);q.vx*=f;q.vy=q.vy*f+q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}
  const s=q.s*(1-u*.6);x.drawImage(luz(q.c),q.x-s*1.6,q.y-s*1.6,s*3.2,s*3.2);if(q.e)estrella(q,s*.9,q.r+u*q.vr)}}
function arranca(){if(!cv){cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none';cv.setAttribute('aria-hidden','true');const p=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*p;cv.height=innerHeight*p;x=cv.getContext('2d');x.scale(p,p);document.body.append(cv)}if(!on){on=true;ant=performance.now();requestAnimationFrame(paso)}}
const no=()=>typeof V!=='undefined'&&V.calm;
/* estallido: n chispas de los colores cs, con fuerza f (1 normal) y haces de luz si es algo grande */
const seis=c=>c.length===4?'#'+[...c.slice(1)].map(z=>z+z).join(''):c;
function estalla(a,b,cs,n=30,f=1,haces=0,sinAro=0){if(no())return;cs=cs.map(seis);for(let i=0;i<n;i++){const g=al(0,TAU),v=al(.25,1)*620*f;L.push({t:-al(0,.06),l:al(.55,1.15),x:a,y:b,vx:Math.cos(g)*v,vy:Math.sin(g)*v-120*f,g:520,f:2.6,s:al(5,15)*Math.sqrt(f),c:cs[i%cs.length],e:i%3===0,r:al(0,3),vr:al(-6,6)})}
 if(!sinAro)L.push({t:0,l:.55,x:a,y:b,onda:210*f,w:20,c:cs[0]},{t:-.1,l:.6,x:a,y:b,onda:290*f,w:9,c:'#ffffff'});L.push({t:0,l:.28,x:a,y:b,vx:0,vy:0,g:0,f:0,s:130*f,c:cs[0],r:0,vr:0});for(let i=0;i<haces;i++)L.push({t:-al(0,.15),l:al(1.1,1.7),x:a,y:b,haz:Math.max(innerWidth,innerHeight)*.7,w:al(.03,.075),r:i*TAU/haces+al(-.15,.15),vr:.5,c:cs[i%cs.length]});arranca()}
/* luces que acuden al centro antes de abrir */
function junta(a,b,cs,s=.55,n=26){if(no())return;cs=cs.map(seis);for(let i=0;i<n;i++){const g=al(0,TAU),R=al(120,260);L.push({t:-al(0,s*.5),l:s*al(.5,.8),x0:a+Math.cos(g)*R,y0:b+Math.sin(g)*R,x:-99,y:-99,ax:a,ay:b,s:al(5,11),c:cs[i%cs.length],e:i%4===0,r:0,vr:5})}arranca()}
const en=(el,f)=>{const r=el?.getBoundingClientRect();if(r&&r.width)f(r.left+r.width/2,r.top+r.height/2)};
return{estalla,junta,en}})();
