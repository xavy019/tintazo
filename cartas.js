/* ================= Ilustraciones de las cartas ================= */
/* Cada carta es una escena propia: cielo, horizonte, suelo, el modelo en 3D en plena acción y efectos por delante, con el marco de su rareza
   dibujado en el mismo lienzo para que el personaje pueda salirse por arriba. Formatos: carta, mano (más baja) y ficha (sin marco). */
const Cartas=(()=>{
const mez=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')},alf=(c,a)=>c+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
/* s: escena · c: [cielo arriba, cielo abajo, suelo] · m: pose para V.recorte · z: alto del modelo respecto a la ventana · x, y: ajuste · v: vuela · f: efectos */
const E={
 brochas:{s:'campo',c:['#f2571e','#ffc85a','#c9372c'],m:{gr:[[-.5,.3,'ataca',5,1,.25],[.5,.34,'anda',4,1,-.2],[0,-.42,'fiesta',9,1.12,0]],ry:.2,el:.1},z:1.18,f:['polvo','gotas']},
 canon:{s:'castillo',c:['#5b2bd0','#ff86b4','#a24a34'],m:{ry:.72,el:.18},z:1,x:-.04,f:['humo','bolas']},
 rociador:{s:'taller',c:['#f0721a','#ffcf5e','#a8431f'],m:{ry:.4,el:.26},z:.98,f:['bolasR','gotas']},
 dragon:{s:'volcan',c:['#4a0a3a','#ff5a1f','#3b1030'],m:{act:['vuela',9],ry:.42,el:.06},z:1.3,x:-.1,v:1,y:-.09,f:['fuego','brasas']},
 rodillo:{s:'campo',c:['#ff8a1c','#ffe27a','#d8402e'],m:{ry:.55,el:.28},z:1.03,y:-.05,f:['estela','gotas']},
 bomba:{s:'noche',c:['#32108a','#ff4f7e','#4a1c60'],m:{ry:.35,el:.14,rz:-.16},z:1.02,f:['onda','chispas']},
 muro:{s:'castillo',c:['#f2701e','#ffd070','#94482c'],m:{ry:.5,el:.2},z:.98,f:['golpe','polvo']},
 ballesta:{s:'bosque',c:['#0c8a62','#f4e266','#245c36'],m:{ry:.78,el:.18,rx:-.12},z:1.04,f:['flecha','chispas']},
 peonza:{s:'taller',c:['#d92a58','#ffb14a','#86203e'],m:{ry:.3,el:.26,rz:.2},z:1.02,y:-.07,f:['giro','gotas']},
 laser:{s:'noche',c:['#160a5a','#b23cff','#2b1468'],m:{ry:.75,el:.2},z:1,y:-.03,f:['laser','chispas']},
 globo:{s:'nubes',c:['#f2452e','#ffb84a','#ff9a5a'],m:{act:['vuela',4],ry:.3,el:-.06},z:1.26,v:1,y:-.06,f:['nubeF','bolasC']},
 lluvia:{s:'tormenta',c:['#2c2466','#a874e8','#3a2f70'],m:{ry:.3,el:.1},z:.76,v:1,y:-.08,f:['lluvia','gotas']},
 halcon:{s:'nubes',c:['#d92e5e','#ff9d4a','#ff8a5a'],m:{act:['vuela',7],ry:.45,el:.04,rz:.1},z:1.12,v:1,y:-.04,f:['viento','nubeF']},
 mina:{s:'cueva',c:['#5c1a12','#ff8420','#521f14'],m:{ry:.3,el:.32},z:.98,y:-.09,f:['alarma','polvo']},
 hielo:{s:'nieve',c:['#5a48c8','#ffc2e6','#b7c9ff'],m:{ry:.3,el:.12},z:.92,f:['copos','brillo']},
 gigante:{s:'castillo',c:['#b0203e','#ffb347','#6e2c2c'],m:{act:['ataca',4],ry:.3,el:-.06},z:1.24,y:.05,f:['polvo','chispas']},
 surtidor:{s:'cueva',c:['#24105c','#e85ad0','#2e1860'],m:{ry:.35,el:.22},z:1,f:['mana','brillo']},
 tesla:{s:'tormenta',c:['#1c1266','#ff7f4a','#2a1c62'],m:{ry:.35,el:.1},z:1.14,f:['rayos','brillo']},
 sierra:{s:'taller',c:['#a01e2a','#ffb03c','#5a1e20'],m:{ry:.5,el:.2},z:1.04,y:-.06,f:['tajo','chispas']},
 colmena:{s:'castillo',c:['#f2562e','#ffd070','#9a4e2c'],m:{ry:.5,el:.14},z:1.18,f:['polvo','brillo']},
 mortero:{s:'volcan',c:['#6a1f4a','#ffab4a','#4a2030'],m:{ry:.72,el:.18},z:.92,f:['bolaG','humo']},
 caracol:{s:'bosque',c:['#e05a14','#ffe070','#5c7420'],m:{act:['anda',9],ry:.6,el:.12},z:1.02,f:['estela','brillo']},
 portal:{s:'cueva',c:['#2a1466','#ff7ab8','#3a1c70'],m:{ry:.45,el:.16},z:1.02,y:-.04,f:['doble','brillo']},
 traca:{s:'noche',c:['#240a62','#ff6a3c','#42185a'],m:{ry:.35,el:.16},z:1.02,f:['fiesta','chispas']},
 arquera:{s:'bosque',c:['#c4532e','#ffe08c','#4f6a34'],m:{gr:[[-.5,.2,'ataca',5,1,.1],[.52,-.16,'ataca',3,1.08,-.1]],ry:.45,el:.06},z:1.02,f:['flecha','hojas']},
 maga:{s:'noche',c:['#3a0e92','#ff6aa8','#34166e'],m:{act:['ataca',9],ry:.4,el:0},z:1.26,y:.04,f:['magia','brillo']},
 ola:{s:'mar',c:['#f2482e','#ffc85a','#ff9a6a'],m:{ry:.42,el:.06},z:1.12,f:['espuma','gotas']},
 prisma:{s:'cueva',c:['#1d0a4a','#7a2fe0','#241052'],m:{ry:.5,el:.14},z:1.1,f:['arco','brillo']},
 fenix:{s:'volcan',c:['#120f66','#d42a86','#26144e'],m:{act:['vuela',3],ry:.5,el:.02},z:1.24,v:1,y:-.06,f:['brasas','brillo']},
 huesos:{s:'noche',c:['#0c2a66','#2fc48e','#1f4a4a'],m:{gr:[[-.48,.24,'ataca',6,1,.2],[.48,.3,'anda',3,1,-.2],[0,-.4,'fiesta',7,1.1,0]],ry:.25,el:.08},z:1.16,f:['niebla','gotas']},
 tiburon:{s:'mar',c:['#e82a55','#ffa94a','#ff8a5c'],m:{act:['ataca',8],ry:.55,el:.02,rx:-.32},z:1.2,f:['espuma','gotas']},
 pulpo:{s:'mar',c:['#f23c24','#ffb84e','#e8553f'],m:{act:['ataca',6],ry:.22,el:.06},z:1.12,f:['tinta','burbujas']},
 gelatina:{s:'taller',c:['#ff4f98','#ffd98a','#b04a86'],m:{ry:.22,el:.12},z:1.1,y:-.02,f:['burbujas','brillo']}};
/* azar fijo por carta: la misma siempre sale igual */
const dado=k=>{let s=7;for(const c of k)s=(s*31+c.charCodeAt(0))%2147483647;return(a=0,b=1)=>a+(s=(s*16807+11)%2147483647)/2147483647*(b-a)};
const ovalo=(x,cx,cy,rx,ry,a=0)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,a,0,TAU);x.fill()},gra=(x,y0,y1,...c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g},rad=(x,cx,cy,r,...c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g};
const nube=(x,cx,cy,r,c)=>{x.fillStyle=c;x.beginPath();for(const[a,b,q]of[[-1.15,.12,.55],[-.5,-.22,.78],[.25,-.34,.92],[.95,0,.66],[1.5,.2,.42]]){x.moveTo(cx+a*r+q*r,cy+b*r);x.ellipse(cx+a*r,cy+b*r,q*r,q*r*.86,0,0,TAU)}x.fill()};
const monte=(x,W,y,h,n,r,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(-9,y+h);for(let i=0;i<=n;i++){const a=i/n*W;x.lineTo(a-W/n*.5,y+r(.1,.5)*h);x.lineTo(a,y-r(.2,1)*h)}x.lineTo(W+9,y+h);x.fill()};
const torre=(x,a,y,w,h,c)=>{x.fillStyle=c;x.fillRect(a,y-h,w,h+4);for(let i=0;i<3;i++)x.fillRect(a-w*.14+i*w*.5,y-h-w*.3,w*.28,w*.36);x.fillRect(a-w*.14,y-h-w*.04,w*1.28,w*.22)};
/* suelo de casillas en perspectiva, con manchas de los dos colores: es de lo que va el juego */
function suelo(x,W,H,h,c,r,ink,casillas){x.fillStyle=gra(x,h,H,mez(c,'#ffffff',.22),c,mez(c,'#1a0b2e',.42));x.fillRect(0,h,W,H-h);if(casillas){const f=[W*.5,h-H*.1];x.lineWidth=1.5;x.strokeStyle='#ffffff2b';for(let i=-9;i<=9;i++){x.beginPath();x.moveTo(f[0]+i*W*.05,h);x.lineTo(f[0]+i*W*.27,H);x.stroke()}for(let i=0,y=h;y<H;i++){y=h+(H-h)*(i/7)**1.7;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}}
 x.fillStyle=ink.m;const cy=h+(H-h)*.62;for(let i=0;i<15;i++){const a=r(0,TAU),d=r(.2,1);ovalo(x,W*.5+Math.cos(a)*W*.36*d,cy+Math.sin(a)*(H-h)*.3*d,W*r(.05,.13),(H-h)*r(.05,.12))}ovalo(x,W*.5,cy,W*.37,(H-h)*.3);x.fillStyle=alf(ink.l,.55);ovalo(x,W*.36,cy-(H-h)*.12,W*.13,(H-h)*.045)}
const ES={
 campo(x,W,H,h,c,r){for(let i=0;i<3;i++)nube(x,W*r(.05,.95),h*r(.15,.5),W*r(.07,.12),'#ffffff59');monte(x,W,h*.98,h*.26,5,r,mez(c[1],c[2],.35));monte(x,W,h*1.02,h*.14,8,r,mez(c[1],c[2],.62));return 1},
 castillo(x,W,H,h,c,r){nube(x,W*.2,h*.3,W*.09,'#ffffff40');nube(x,W*.84,h*.2,W*.1,'#ffffff4d');const q=mez(c[1],c[2],.45),p=mez(c[1],c[2],.72);torre(x,W*.04,h+3,W*.13,h*.5,q);torre(x,W*.78,h+3,W*.16,h*.66,q);torre(x,W*.24,h+3,W*.1,h*.32,q);x.fillStyle=p;x.fillRect(0,h-h*.13,W,h*.14);for(let i=0;i<9;i++)x.fillRect(i*W/8.5,h-h*.2,W*.07,h*.09);return 1},
 taller(x,W,H,h,c,r){x.strokeStyle='#5a1a1030';x.lineWidth=3;for(let j=0;j<9;j++){const y=j*h/8;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke();for(let i=0;i<6;i++){const a=(i+(j%2)/2)*W/5;x.beginPath();x.moveTo(a,y);x.lineTo(a,y+h/8);x.stroke()}}x.fillStyle=mez(c[1],c[2],.7);x.fillRect(0,h*.36,W*.27,h*.045);x.fillRect(W*.76,h*.5,W*.26,h*.045);for(const[a,b,q,z]of[[.04,.36,.09,.17],[.15,.36,.07,.11],[.8,.5,.08,.2],[.9,.5,.08,.13]]){x.fillStyle=mez(c[1],c[2],.55);x.fillRect(W*a,h*(b-z),W*q,h*z);x.fillStyle='#ffffff40';x.fillRect(W*(a+.012),h*(b-z+.02),W*.015,h*(z-.05))}return 1},
 bosque(x,W,H,h,c,r){for(const[n,q,t]of[[6,.3,.05],[5,.62,.08]]){x.fillStyle=mez(c[1],c[2],q);for(let i=0;i<n;i++){const a=(i+r(.1,.8))*W/n,w=W*t*r(.7,1.2);x.fillRect(a,0,w,h+2);ovalo(x,a+w/2,h*r(.02,.18),w*2.6,h*.2)}}monte(x,W,h*1.03,h*.07,16,r,mez(c[1],c[2],.86));return 0},
 volcan(x,W,H,h,c,r){x.fillStyle=mez(c[0],c[2],.4);x.beginPath();x.moveTo(-W*.1,h);x.lineTo(W*.13,h*.33);x.lineTo(W*.29,h*.33);x.lineTo(W*.56,h);x.fill();x.fillStyle=rad(x,W*.21,h*.33,W*.2,'#ffe45c','#ff7a1ccc','#ff3c1c00');ovalo(x,W*.21,h*.33,W*.2,W*.2);x.lineCap='round';for(const[a,q,l]of[[.17,-.05,.4],[.21,.01,.55],[.25,.05,.34]]){x.strokeStyle=gra(x,h*.33,h*(.33+l),'#fff0a0','#ff8a1c','#ff3c1c00');x.lineWidth=W*.022;x.beginPath();x.moveTo(W*a,h*.34);x.quadraticCurveTo(W*(a+q*.4),h*(.34+l*.5),W*(a+q),h*(.33+l));x.stroke()}monte(x,W,h*1.02,h*.3,6,r,mez(c[0],c[2],.75));return 0},
 noche(x,W,H,h,c,r){x.fillStyle='#fff';for(let i=0;i<26;i++){x.globalAlpha=r(.3,1);ovalo(x,W*r(),h*r(0,.7),r(1,2.6),r(1,2.6))}x.globalAlpha=1;x.fillStyle=rad(x,W*.8,h*.24,W*.3,'#fff3c4aa','#fff3c400');x.fillRect(0,0,W,h);x.fillStyle='#fff3c4';ovalo(x,W*.8,h*.24,W*.1,W*.1);x.fillStyle=mez(c[0],c[1],.25);ovalo(x,W*.845,h*.215,W*.085,W*.085);monte(x,W,h*.98,h*.24,5,r,mez(c[1],c[2],.6));torre(x,W*.07,h+3,W*.12,h*.42,mez(c[1],c[2],.85));monte(x,W,h*1.03,h*.08,11,r,c[2]);return 1},
 nubes(x,W,H,h,c,r){x.fillStyle=rad(x,W*.5,H*.38,W*.6,'#fffbe0cc','#fffbe000');x.fillRect(0,0,W,H);for(const[a,b,q,o]of[[.12,.24,.12,.4],[.88,.16,.13,.45],[.1,.62,.17,.6],[.95,.58,.18,.65],[.45,.9,.24,.85],[.05,.95,.2,1],[.95,.96,.24,1]])nube(x,W*a,H*b,W*q,alf('#ffffff',o*.85));return-1},
 tormenta(x,W,H,h,c,r){for(let i=0;i<6;i++)nube(x,W*(i/5),h*r(.03,.2),W*r(.13,.19),alf(mez(c[0],'#0d0a2a',.4),.85));x.strokeStyle='#fff6c4';x.lineWidth=3.5;x.lineJoin='round';for(const a of[.13,.9]){x.beginPath();let q=W*a,y=h*.2;x.moveTo(q,y);for(let i=0;i<5;i++){q+=W*r(-.05,.05);y+=h*.14;x.lineTo(q,y)}x.stroke()}monte(x,W,h,h*.22,6,r,mez(c[1],c[2],.7));return 1},
 cueva(x,W,H,h,c,r){x.fillStyle=mez(c[0],'#12061f',.45);for(let i=0;i<8;i++){const a=(i+.5)*W/8+r(-9,9),l=h*(Math.abs(i-3.5)/3.5*.42+r(.06,.2)),w=W*r(.05,.09);x.beginPath();x.moveTo(a-w,-3);x.lineTo(a+w,-3);x.lineTo(a+r(-4,4),l);x.fill()}for(const[a,b,q]of[[.07,1,.3],[.16,1.02,.2],[.9,1,.36],[.8,1.02,.2]]){const w=W*.055,y=h*b,t=y-h*q;x.fillStyle=c[1];x.beginPath();x.moveTo(W*a-w,y);x.lineTo(W*a-w*.8,t+w);x.lineTo(W*a,t);x.lineTo(W*a+w*.8,t+w);x.lineTo(W*a+w,y);x.fill();x.fillStyle='#ffffff66';x.beginPath();x.moveTo(W*a-w*.8,t+w);x.lineTo(W*a,t);x.lineTo(W*a,y);x.lineTo(W*a-w*.5,y);x.fill()}return 0},
 nieve(x,W,H,h,c,r){monte(x,W,h*.92,h*.5,4,r,mez(c[0],c[1],.45));monte(x,W,h*1.0,h*.3,6,r,mez(c[0],c[1],.7));x.fillStyle='#ffffffb0';for(let i=0;i<5;i++)ovalo(x,W*(i/4),h*1.03,W*.2,h*.06);return 0},
 mar(x,W,H,h,c,r){x.fillStyle='#fffbe0';ovalo(x,W*.5,h*.66,W*.2,W*.2);x.fillStyle=rad(x,W*.5,h*.66,W*.55,'#fffbe099','#fffbe000');x.fillRect(0,0,W,h);nube(x,W*.12,h*.26,W*.08,'#ffffff66');nube(x,W*.86,h*.4,W*.09,'#ffffff66');x.fillStyle=mez(c[1],c[2],.7);x.beginPath();x.moveTo(0,h);x.lineTo(W*.1,h*.8);x.lineTo(W*.22,h*.86);x.lineTo(W*.3,h);x.fill();return 2}};
/* agua con olas, para lo que vive en ella */
function agua(x,W,H,h,ink){for(let j=0;j<5;j++){const y=h+(H-h)*j/5;x.fillStyle=mez(ink.l,ink.d,.12+j*.2);x.beginPath();x.moveTo(-5,H+5);for(let a=-5;a<=W+20;a+=8)x.lineTo(a,y+Math.sin(a*(.055-j*.006)+j*2.1)*(3+j*2.2));x.lineTo(W+20,H+5);x.fill();x.strokeStyle='#ffffff8c';x.lineWidth=1.5+j*.5;x.beginPath();for(let a=-5;a<=W+20;a+=8){const b=y+Math.sin(a*(.055-j*.006)+j*2.1)*(3+j*2.2);a<0?x.moveTo(a,b):x.lineTo(a,b)}x.stroke()}}
/* ---- efectos por delante. b: caja del modelo {x,y,w,h} ---- */
const bolaP=(x,a,b,r,ink)=>{x.fillStyle='#1c2036';ovalo(x,a,b,r+3,r+3);x.fillStyle=rad(x,a-r*.35,b-r*.4,r*1.7,ink.l,ink.m,ink.d);ovalo(x,a,b,r,r);x.fillStyle='#ffffffd9';ovalo(x,a-r*.36,b-r*.42,r*.27,r*.18,-.6)};
const cola=(x,a,b,dx,dy,r,c)=>{const n=Math.hypot(dx,dy),u=-dy/n*r,v=dx/n*r,g=x.createLinearGradient(a,b,a-dx,b-dy);g.addColorStop(0,alf(c,.85));g.addColorStop(1,alf(c,0));x.fillStyle=g;x.beginPath();x.moveTo(a+u,b+v);x.lineTo(a-dx,b-dy);x.lineTo(a-u,b-v);x.fill()};
const estr=(x,a,b,r,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,z=i%2?r*.22:r;x.lineTo(a+Math.cos(q)*z,b+Math.sin(q)*z)}x.fill()};
const zig=(x,a,b,c,d,r,w,col)=>{const P=[];for(let i=0;i<=6;i++){const t=i/6,q=i%6?r(-1,1)*Math.hypot(c-a,d-b)*.1:0;P.push([a+(c-a)*t+q,b+(d-b)*t+q*.6])}for(const[l,s]of[[w*2.6,alf(col,.45)],[w,'#ffffff']]){x.strokeStyle=s;x.lineWidth=l;x.lineJoin=x.lineCap='round';x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke()}};
/* bocanada con volumen: luz arriba, sombra abajo y borde blando */
const puf=(x,a,b,q,c,s,al=1)=>{const g=x.createRadialGradient(a-q*.35,b-q*.45,q*.1,a,b,q);g.addColorStop(0,alf(c,al));g.addColorStop(.55,alf(mez(c,s,.28),al));g.addColorStop(.86,alf(mez(c,s,.75),al*.95));g.addColorStop(1,alf(s,0));x.fillStyle=g;ovalo(x,a,b,q,q)};
const FX={
 gotas(x,W,H,b,r,I){for(let i=0;i<13;i++){const a=(i%2?-Math.PI:0)+(i%2?1:-1)*r(.05,.75),d=r(.4,.56)*W,q=r(3,9);const X=W/2+Math.cos(a)*d,Y=b.y+b.h*.9+Math.sin(a)*d*.55;x.fillStyle=I.m;ovalo(x,X,Y,q,q*1.25,a+1.57);x.fillStyle=alf('#ffffff',.75);ovalo(x,X-q*.3,Y-q*.4,q*.26,q*.26)}},
 bolas(x,W,H,b,r,I){for(const[a,c,q]of[[.86,.3,17],[.94,.52,12],[.73,.15,10]]){cola(x,W*a,H*c,W*.26,-H*.13,q*.8,I.l);bolaP(x,W*a,H*c,q,I)}},
 bolasR(x,W,H,b,r,I){for(const[a,c,q,dx,dy]of[[.1,.3,14,-.2,-.12],[.9,.22,15,.2,-.14],[.93,.6,11,.2,.06],[.08,.62,10,-.2,.06]]){cola(x,W*a,H*c,W*dx,H*dy,q*.8,I.l);bolaP(x,W*a,H*c,q,I)}},
 bolasC(x,W,H,b,r,I){for(const[a,c,q]of[[.3,.8,12],[.7,.86,14]]){cola(x,W*a,H*c,0,H*.2,q*.8,I.l);bolaP(x,W*a,H*c,q,I)}},
 bolaG(x,W,H,b,r,I){cola(x,W*.82,H*.2,W*.42,-H*.3,20,'#ffd24a');bolaP(x,W*.82,H*.2,25,I);estr(x,W*.93,H*.08,15,'#fff3b0')},
 humo(x,W,H,b,r){const L=[];for(let i=0;i<13;i++)L.push([W*r(.64,1.02),H*r(.4,.7),W*r(.035,.085)]);L.sort((p,q)=>p[1]-q[1]);for(const[a,c,q]of L)puf(x,a,c,q,'#ffffff','#a9b1cc',.92)},
 polvo(x,W,H,b,r){for(let i=0;i<16;i++){const q=W*r(.028,.062);puf(x,W*(i%2?r(.68,.99):r(.01,.32)),b.y+b.h*r(.93,1.03),q,'#fff6e2','#c49a78',.95)}},
 /* llamarada: lenguas que se abren, de blanco a rojo, con resplandor y chispas */
 fuego(x,W,H,b,r){const u=b.x+b.w*.8,v=b.y+b.h*.5,an=.42,L=Math.hypot(W*1.12-u,H*.95-v),lengua=(q,l,f,n,a)=>{x.beginPath();x.moveTo(-W*.012,0);const N=22;for(const s of[1,-1])for(let i=s>0?1:N;s>0?i<=N:i>=0;i+=s){const t=i/N,g=W*(.012+.2*t**.82)*q*(1+.2*Math.sin(t*n+f+(s>0?0:2.1))*t),d=L*l*t*(1+(i===N?.04:0));x.lineTo(d,s*g*(t>.9?Math.sqrt(Math.max(0,1-((t-.9)/.1)**2))*.9+.1:1)+a*t*t*W*.05)}x.closePath();x.fill()};
  x.save();x.translate(u,v);x.rotate(an);x.save();x.globalCompositeOperation='lighter';x.fillStyle=rad(x,L*.5,0,L*.62,'#ff7a1c88','#ff3c1c33','#ff3c1c00');x.fillRect(-L*.2,-L*.6,L*1.5,L*1.2);x.restore();
  const gr=(...c)=>{const g=x.createLinearGradient(0,0,L,0);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g};
  x.shadowColor='#ff4a10';x.shadowBlur=W*.035;x.fillStyle=gr('#ff8a1c','#f5431a','#c91a22');lengua(1,1.05,.4,17,1);x.shadowBlur=W*.015;x.shadowColor='#ffb02e';x.fillStyle=gr('#ffc02e','#ff8f1c','#ff6a18e0');lengua(.72,.96,1.7,21,-1);x.shadowBlur=0;x.fillStyle=gr('#fff0a0','#ffd23a','#ffb01cc0');lengua(.46,.84,3.1,19,1);x.fillStyle=gr('#ffffff','#fffbe0','#ffe98a90');lengua(.22,.62,.9,15,-1);
  x.lineCap='round';for(let i=0;i<9;i++){const t=r(.25,.95),d=L*t,h=W*.17*t*r(-1,1);x.strokeStyle=i%2?'#fff3b0c0':'#ffb52ec0';x.lineWidth=W*r(.004,.009);x.beginPath();x.moveTo(d,h);x.quadraticCurveTo(d+W*.05,h*1.25,d+W*r(.06,.11),h*1.2+W*r(-.02,.02));x.stroke()}
  for(let i=0;i<16;i++){const t=r(.2,1),q=W*r(.003,.009);x.fillStyle=['#fff3b0','#ffcf3a','#ff8a1c'][i%3];ovalo(x,L*t,W*(.04+.24*t)*(i%2?1:-1)*r(.7,1.15),q,q)}x.restore()},
 brasas(x,W,H,b,r){for(let i=0;i<22;i++){const q=r(1.5,4.5);x.fillStyle=['#ffe45c','#ff9a2e','#ffcf6a'][i%3];x.globalAlpha=r(.5,1);ovalo(x,W*r(),H*r(),q,q)}x.globalAlpha=1},
 chispas(x,W,H,b,r){for(let i=0;i<8;i++)estr(x,W*(i%2?r(.7,.97):r(.04,.3)),H*r(.08,.72),r(6,15),i%3?'#fff3b0':'#ffffff')},
 brillo(x,W,H,b,r){for(let i=0;i<9;i++){x.globalAlpha=r(.55,1);estr(x,W*(i%2?r(.72,.98):r(.03,.28)),H*r(.06,.8),r(4,12),'#ffffff')}x.globalAlpha=1},
 estela(x,W,H,b,r,I){for(let i=0;i<4;i++){x.strokeStyle=alf('#ffffff',.7-i*.12);x.lineWidth=5-i;x.lineCap='round';x.beginPath();const y=H*(.3+i*.13);x.moveTo(W*.98,y);x.lineTo(W*(.8+i*.03),y+4);x.stroke()}},
 onda(x,W,H,b,r){const a=b.x+b.w*.5,c=b.y+2;x.fillStyle=rad(x,a+b.w*.1,c+6,W*.2,'#fffbe0','#ffb52ecc','#ff7a2e00');ovalo(x,a+b.w*.1,c+6,W*.2,W*.2);for(let i=0;i<9;i++){const q=i*TAU/9;x.strokeStyle='#ffe45c';x.lineWidth=3.5;x.lineCap='round';x.beginPath();x.moveTo(a+b.w*.1+Math.cos(q)*W*.09,c+6+Math.sin(q)*W*.09);x.lineTo(a+b.w*.1+Math.cos(q)*W*.15,c+6+Math.sin(q)*W*.15);x.stroke()}},
 golpe(x,W,H,b,r){x.strokeStyle='#fff3c4';x.lineCap='round';for(let i=0;i<9;i++){const q=-Math.PI*(i+.5)/9;x.lineWidth=i%2?4:7;const a=W*.1+Math.cos(q)*W*.1,c=H*.7+Math.sin(q)*W*.1;x.beginPath();x.moveTo(a,c);x.lineTo(W*.1+Math.cos(q)*W*(i%2?.17:.22),H*.7+Math.sin(q)*W*(i%2?.17:.22));x.stroke()}for(let i=0;i<7;i++){x.fillStyle=i%2?'#8a6a5a':'#c9a78e';x.beginPath();const a=W*r(.02,.36),c=H*r(.46,.74),q=r(5,11);for(let j=0;j<5;j++)x.lineTo(a+Math.cos(j*1.26+i)*q,c+Math.sin(j*1.26+i)*q);x.fill()}},
 flecha(x,W,H,b,r,I,k){for(const[a,c,l]of[[.13,.2,.3],[.1,.46,.2]]){x.save();if(k==='ballesta'){x.translate(W*(1-a+.02),H*(c-.06));x.scale(-1,1);x.rotate(-.12)}else{x.translate(W*a,H*c);x.rotate(.12)}const g=x.createLinearGradient(0,0,W*l*1.5,0);g.addColorStop(0,'#ffffffe6');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,-3,W*l*1.5,6);x.fillStyle='#1c2036';x.beginPath();x.moveTo(-20,0);x.lineTo(5,-12);x.lineTo(5,12);x.fill();x.fillStyle=I.l;x.beginPath();x.moveTo(-14,0);x.lineTo(2,-7);x.lineTo(2,7);x.fill();x.restore()}},
 giro(x,W,H,b,r){x.lineCap='round';for(let i=0;i<3;i++){x.strokeStyle=alf('#ffffff',.85-i*.22);x.lineWidth=7-i*2;for(const q of[.15,1.15]){x.beginPath();x.ellipse(W*.5,b.y+b.h*.6,b.w*(.54+i*.06),b.h*(.36+i*.05),0,Math.PI*q,Math.PI*(q+.5));x.stroke()}}},
 laser(x,W,H,b,r,I){const a=[b.x+b.w*.93,b.y+b.h*.62],c=[W*1.1,b.y+b.h*.86];for(const[w,s]of[[30,alf(I.m,.4)],[17,I.l],[7,'#ffffff']]){x.strokeStyle=s;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(...a);x.lineTo(...c);x.stroke()}estr(x,a[0],a[1],30,'#ffffff')},
 nubeF(x,W,H,b,r){nube(x,W*.08,H*.88,W*.15,'#ffffffeb');nube(x,W*.93,H*.84,W*.17,'#ffffffeb')},
 viento(x,W,H,b,r){x.strokeStyle='#ffffffcc';x.lineCap='round';for(let i=0;i<6;i++){x.lineWidth=r(2.5,5);const y=H*r(.12,.75),a=W*r(.68,.85);x.beginPath();x.moveTo(a,y);x.lineTo(a+W*r(.1,.25),y+H*.05);x.stroke()}},
 lluvia(x,W,H,b,r,I){for(let i=0;i<17;i++){const a=W*r(.05,.95),c=H*r(.5,.9),q=r(4,9);x.strokeStyle='#ffffff66';x.lineWidth=2;x.beginPath();x.moveTo(a+5,c-q*4.6);x.lineTo(a+1,c-q*1.6);x.stroke();x.fillStyle='#1c2036';ovalo(x,a,c,q*.8+2,q*1.2+2);x.fillStyle=I.m;ovalo(x,a,c,q*.8,q*1.2);x.fillStyle='#ffffffb3';ovalo(x,a-q*.25,c-q*.4,q*.2,q*.32)}},
 alarma(x,W,H,b,r){for(let i=0;i<3;i++){x.strokeStyle=alf('#ff3b3b',.9-i*.25);x.lineWidth=6-i;x.beginPath();x.ellipse(W*.5,b.y+b.h*.62,b.w*(.56+i*.12),b.h*(.5+i*.14),0,0,TAU);x.stroke()}},
 copos(x,W,H,b,r){x.strokeStyle='#ffffff';x.lineCap='round';for(let i=0;i<12;i++){const a=W*r(),c=H*r(.04,.9),q=r(4,11);x.lineWidth=q*.26;for(let j=0;j<3;j++){const z=j*Math.PI/3+i;x.beginPath();x.moveTo(a-Math.cos(z)*q,c-Math.sin(z)*q);x.lineTo(a+Math.cos(z)*q,c+Math.sin(z)*q);x.stroke()}}},
 mana(x,W,H,b,r){const M={m:'#e23ab8',l:'#ffb0f0',d:'#8a1276'};for(const[a,c,q]of[[.14,.3,14],[.86,.22,17],[.92,.56,11],[.1,.62,10],[.72,.1,9]]){x.save();x.translate(W*a,H*c);x.beginPath();x.moveTo(0,-q*1.7);x.bezierCurveTo(q*1.5,-q*.1,q,q,0,q);x.bezierCurveTo(-q,q,-q*1.5,-q*.1,0,-q*1.7);x.lineWidth=5;x.strokeStyle='#1c2036';x.stroke();x.fillStyle=rad(x,-q*.3,-q*.2,q*1.7,M.l,M.m,M.d);x.fill();x.fillStyle='#ffffffd9';ovalo(x,-q*.4,0,q*.2,q*.36);x.restore()}},
 rayos(x,W,H,b,r,I){for(const[c,d]of[[.03,.34],[.97,.26],[.05,.72],[.95,.68]])zig(x,W*.5,b.y+b.h*.14,W*c,H*d,r,5,'#8fe8ff')},
 tajo(x,W,H,b,r){for(const[q,w,s]of[[.5,16,'#ffffff40'],[.47,8,'#fffbe0'],[.44,3,'#ffffff']]){x.strokeStyle=s;x.lineWidth=w;x.lineCap='round';x.beginPath();x.arc(W*.48,H*.62,W*q,Math.PI*1.55,Math.PI*1.98);x.stroke()}},
 doble(x,W,H,b,r,I){bolaP(x,W*.92,H*.66,13,I);for(const[a,c]of[[.1,.24],[.07,.5]]){cola(x,W*a,H*c,-W*.3,H*(.44-c)*.5,11,I.l);bolaP(x,W*a,H*c,14,I)}},
 fiesta(x,W,H,b,r){for(const[a,c,q,s]of[[.16,.2,.15,'#ffe45c'],[.85,.3,.17,'#ff7ae0'],[.7,.09,.11,'#7dffef']])for(let i=0;i<12;i++){const z=i*TAU/12;x.strokeStyle=s;x.lineWidth=3.5;x.lineCap='round';x.beginPath();x.moveTo(W*a+Math.cos(z)*W*q*.35,H*c+Math.sin(z)*W*q*.35);x.lineTo(W*a+Math.cos(z)*W*q,H*c+Math.sin(z)*W*q);x.stroke();x.fillStyle='#fff';ovalo(x,W*a+Math.cos(z)*W*q,H*c+Math.sin(z)*W*q,2.6,2.6)}},
 hojas(x,W,H,b,r){for(let i=0;i<11;i++){x.fillStyle=['#ffd24a','#ff8a3c','#a6d84a'][i%3];ovalo(x,W*r(),H*r(.05,.9),r(5,9),r(2.5,4),r(0,3))}},
 magia(x,W,H,b,r,I){const a=W*.17,c=H*.36;x.fillStyle=rad(x,a,c,W*.26,'#ffffff',alf(I.l,.85),alf(I.m,0));ovalo(x,a,c,W*.26,W*.26);for(let i=0;i<3;i++){x.strokeStyle=alf('#ffffff',.9-i*.25);x.lineWidth=3;x.beginPath();x.ellipse(a,c,W*(.12+i*.045),W*(.045+i*.02),.5+i*.7,0,TAU);x.stroke()}for(const[u,v]of[[.36,.14],[.06,.62],[.3,.6]])bolaP(x,W*u,H*v,9,I)},
 espuma(x,W,H,b,r){for(let j=0;j<2;j++)for(let i=0;i<17;i++)puf(x,W*(i/16)+W*r(-.02,.02),b.y+b.h*(j?r(.99,1.05):r(.9,.98)),W*r(.03,.058),'#ffffff','#8cc4ea',1)},
 burbujas(x,W,H,b,r){for(let i=0;i<9;i++){const q=r(4,12),a=W*(i%2?r(.74,.97):r(.03,.26)),c=H*r(.08,.8);x.strokeStyle='#ffffffd9';x.lineWidth=2;x.beginPath();x.arc(a,c,q,0,TAU);x.stroke();x.fillStyle='#ffffff99';ovalo(x,a-q*.35,c-q*.35,q*.25,q*.18)}},
 tinta(x,W,H,b,r,I){for(let i=0;i<8;i++){const q=i*TAU/8+.35,a=W*.5+Math.cos(q)*W*.46,c=H*.5+Math.sin(q)*H*.38;if(c>H*.82)continue;cola(x,a,c,Math.cos(q)*W*.2,Math.sin(q)*H*.16,9,I.l);bolaP(x,a,c,11,I)}},
 arco(x,W,H,b,r){['#ff3c6e','#ffb02e','#5be38a','#2fb4ff','#b05bff'].forEach((s,i)=>{const g=x.createLinearGradient(W*.5,H*.36,W*1.02,H*.1);g.addColorStop(0,alf(s,.95));g.addColorStop(1,alf(s,.15));x.fillStyle=g;x.beginPath();x.moveTo(W*.55,H*.37);x.lineTo(W*1.02,H*(.02+i*.075));x.lineTo(W*1.02,H*(.095+i*.075));x.fill()});const g=x.createLinearGradient(W*.45,0,0,0);g.addColorStop(0,'#ffffffee');g.addColorStop(1,'#ffffff33');x.fillStyle=g;x.beginPath();x.moveTo(W*.46,H*.36);x.lineTo(-4,H*.5);x.lineTo(-4,H*.55);x.fill()},
 aura(x,W,H,b,r){x.fillStyle='#ffd24a55';for(let i=0;i<7;i++){const a=W*(.1+i*.13),q=H*r(.1,.26);x.beginPath();x.moveTo(a-W*.06,H*.92);x.quadraticCurveTo(a-W*.03,H*.92-q*.5,a,H*.92-q);x.quadraticCurveTo(a+W*.04,H*.92-q*.5,a+W*.06,H*.92);x.fill()}},
 niebla(x,W,H,b,r){for(let i=0;i<8;i++){x.fillStyle=alf('#c4ffe0',r(.14,.34));ovalo(x,W*r(),b.y+b.h*r(.86,1.04),W*r(.14,.28),H*r(.02,.045))}}};
/* silueta de un color, para el borde y el halo */
const silueta=(m,c)=>{const q=document.createElement('canvas');q.width=m.width;q.height=m.height;const y=q.getContext('2d');y.drawImage(m,0,0);y.globalCompositeOperation='source-in';y.fillStyle=c;y.fillRect(0,0,q.width,q.height);return q};
/* Escena de w x h con el modelo dentro. Devuelve el fondo y, aparte, lo que va por delante, para que el marco quede entre los dos */
function escena(k,o,w,h,pie=0,up=0){const e=E[k],I=COL[o],r=dado(k),H=h-pie,hor=H*.64,z=CARDS[k].z,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},A=mk(),x=A.getContext('2d'),c=e.c;
 x.fillStyle=gra(x,0,hor*1.05,c[0],mez(c[0],c[1],.55),c[1]);x.fillRect(0,0,w,h);const cx=w*(.5+(e.x||0)),cy=H*.46;
 /* rayos desde detrás del personaje: más fuertes cuanto más rara */
 x.save();x.globalAlpha={c:.16,r:.2,e:.27,l:.34,p:.36}[z];x.fillStyle=mez(c[1],'#fff6c0',.45);for(let i=0;i<14;i++){const a=i*TAU/14+.1;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,w*1.3,a,a+TAU/30);x.fill()}x.restore();
 const t=ES[e.s](x,w,H,hor,c,r);if(t===2)agua(x,w,h,hor,I);else if(t>=0)suelo(x,w,h,hor,c[2],r,I,t);
 x.fillStyle=rad(x,cx,cy,w*.55,alf('#fff3b8',.5),alf('#fff3b8',.12),'#fff3b800');x.fillRect(0,0,w,h);
 /* trama de puntos, como de imprenta */
 x.fillStyle='#ffffff';x.globalAlpha=.09;for(let j=0;j<h;j+=11)for(let i=(j/11%2)*5.5;i<w;i+=11){const q=2.6*(1-j/h*.8);ovalo(x,i,j,q,q)}x.globalAlpha=1;
 {const q=mk(),z2=q.getContext('2d');z2.filter='blur('+(w/190).toFixed(1)+'px)';z2.drawImage(A,0,0);x.drawImage(q,0,0)}
 const art=Arte.de(k,o),m=art||V.recorte(k,o,{rim:mez(c[1],'#ffffff',.35),...e.m}),q=Math.min(H*.84*e.z/m.height,w*.93*e.z/m.width),b={w:m.width*q,h:m.height*q};b.x=cx-b.w/2;b.y=e.v?H*(.5+(e.y||0))-b.h/2:H*(.965+(e.y||0))-b.h;
 /* sombra de contacto */
 if(e.v){if(t>=0){x.fillStyle=rad(x,0,0,1,'#12062e80','#12062e00');x.save();x.translate(cx,H*.95);x.scale(b.w*.36,H*.04);x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()}}else{x.save();x.translate(cx+b.w*.05,b.y+b.h*.955);x.scale(b.w*.6,H*.085);x.fillStyle=rad(x,0,0,1,'#12062eb8','#12062e73','#12062e00');x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()}
 const F=mk();F.height=h+up;const y=F.getContext('2d'),gr=Math.max(2,w/130),os=silueta(m,'#1b1233'),cl=silueta(m,'#ffffff');y.imageSmoothingQuality='high';y.translate(0,up);
 if(art){/* dibujo de Blender: resplandor suave detrás y una sola línea limpia */y.save();y.shadowColor=alf(mez(c[1],'#ffffff',.5),.95);y.shadowBlur=w*.05;y.drawImage(m,b.x,b.y,b.w,b.h);y.restore();y.save();y.shadowColor='#12062ea0';y.shadowBlur=w*.02;y.shadowOffsetY=w*.012;y.drawImage(m,b.x,b.y,b.w,b.h);y.restore();for(let i=0;i<16;i++){const a=i*TAU/16;y.drawImage(os,b.x+Math.cos(a)*gr*.72,b.y+Math.sin(a)*gr*.72,b.w,b.h)}y.drawImage(m,b.x,b.y,b.w,b.h)}else{for(let i=0;i<16;i++){const a=i*TAU/16;y.globalAlpha=.32;y.drawImage(cl,b.x+Math.cos(a)*gr*2.3,b.y+Math.sin(a)*gr*2.3,b.w,b.h)}y.globalAlpha=1;for(let i=0;i<12;i++){const a=i*TAU/12;y.drawImage(os,b.x+Math.cos(a)*gr,b.y+Math.sin(a)*gr,b.w,b.h)}y.drawImage(m,b.x,b.y,b.w,b.h)}
 const D=mk(),d=D.getContext('2d');for(const f of e.f)FX[f](d,w,H,b,r,I,k);
 return{A,F,D,b}}
const caja=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
/* metal o plástico de cada marco: luz arriba a la izquierda, sombra abajo */
const MAR={c:{g:['#dfe7f7','#93a3c6','#5c6c94'],p:['#6b7ba3','#3e4a70'],e:0},r:{g:['#c4ecff','#2f93ff','#1450b8'],p:['#2f86f0','#1348a4'],e:1},e:{g:['#f0c9ff','#a93df2','#5a129c'],p:['#9a35e6','#4d0f8c'],e:1},l:{g:['#fff6b8','#ffb921','#a85a00'],p:['#f0a012','#a04e00'],e:2},p:{g:['#ffffff','#ff4fc0','#5b2be0'],p:['#7a2ff0','#2a1080'],e:3}};
function dibuja(k,o,W,H,T){const z=CARDS[k].z,M=MAR[z],C=document.createElement('canvas');C.width=W;C.height=H;const x=C.getContext('2d'),g=W*(z==='c'?.034:z==='r'?.038:.046),m=W*.02,R=W*.09,PL=W*.165,aw=W-m*2,ah=H-T-m*2,S=escena(k,o,Math.round(aw),Math.round(ah),PL*.72,T+m);
 const dentro=f=>{x.save();caja(x,m+g*.6,T+m+g*.6,aw-g*1.2,ah-g*1.2,R*.8);x.clip();f();x.restore()};
 x.fillStyle='#1b1233';caja(x,m*.2,T+m*.2,W-m*.4,H-T-m*.4,R*1.15);x.fill();
 dentro(()=>{x.drawImage(S.A,m,T+m);const v=x.createRadialGradient(W/2,T+ah*.45,W*.32,W/2,T+ah*.5,W*.82);v.addColorStop(0,'#0d052600');v.addColorStop(1,'#1a063a80');x.fillStyle=v;x.fillRect(0,0,W,H)});
 /* marco */
 const gm=z==='p'?x.createLinearGradient(0,T,W,H):x.createLinearGradient(0,T,W*.45,H);if(z==='p')['#ff4f9a','#ffb02e','#5be38a','#2fc4ff','#8a5bff','#ff4fc0'].forEach((c,i)=>gm.addColorStop(i/5,c));else M.g.forEach((c,i)=>gm.addColorStop(i/2,c));
 x.lineWidth=g;x.strokeStyle=gm;caja(x,m+g*.5,T+m+g*.5,aw-g,ah-g,R);x.stroke();x.lineWidth=g*.26;x.strokeStyle='#ffffffb8';caja(x,m+g*.2,T+m+g*.2,aw-g*.4,ah-g*.4,R*1.05);x.save();x.beginPath();x.rect(0,0,W,T+ah*.5);x.clip();caja(x,m+g*.2,T+m+g*.2,aw-g*.4,ah-g*.4,R*1.05);x.stroke();x.restore();
 x.lineWidth=g*.3;x.strokeStyle='#1b123399';caja(x,m+g*1.08,T+m+g*1.08,aw-g*2.16,ah-g*2.16,R*.82);x.stroke();
 /* el personaje: por dentro del marco a los lados y abajo, y por fuera arriba */
 x.save();x.beginPath();x.rect(m+g,0,aw-g*2,T+ah*.45);x.rect(m+g*1.2,T+ah*.4,aw-g*2.4,ah*.6-g*1.2);x.clip();x.drawImage(S.F,m,0);x.restore();
 dentro(()=>{x.save();x.beginPath();x.rect(m+g,T+m+g,aw-g*2,ah-g*2);x.clip();x.drawImage(S.D,m,T+m);x.restore()});
 /* placa del nombre */
 const py=H-m-g*.5-PL,gp=gra(x,py,py+PL,...M.p);dentro(()=>{x.fillStyle=gra(x,py-PL*.6,py,'#1b123300','#1b1233a6');x.fillRect(0,py-PL*.6,W,PL*.6)});x.fillStyle='#1b1233';caja(x,m+g*.35,py-g*.42,aw-g*.7,PL+g*.55,R*.55);x.fill();x.fillStyle=gp;caja(x,m+g*.75,py,aw-g*1.5,PL-g*.15,R*.45);x.fill();x.fillStyle='#ffffff3d';caja(x,m+g*1.2,py+PL*.07,aw-g*2.4,PL*.3,R*.3);x.fill();
 /* remates: más cuanto más rara */
 const joya=(a,b,q,c)=>{x.fillStyle='#1b1233';x.beginPath();x.moveTo(a,b-q*1.4);x.lineTo(a+q*1.4,b);x.lineTo(a,b+q*1.4);x.lineTo(a-q*1.4,b);x.fill();x.fillStyle=c;x.beginPath();x.moveTo(a,b-q);x.lineTo(a+q,b);x.lineTo(a,b+q);x.lineTo(a-q,b);x.fill();x.fillStyle='#ffffffb8';x.beginPath();x.moveTo(a,b-q);x.lineTo(a+q*.4,b-q*.1);x.lineTo(a-q*.6,b-q*.1);x.fill()};
 if(M.e){const q=W*(.018+M.e*.004),c={r:'#8fe0ff',e:'#ff8af0',l:'#ff4a4a',p:'#ffffff'}[z];joya(m+g*.55,T+m+ah*.5,q,c);joya(W-m-g*.55,T+m+ah*.5,q,c)}
 if(M.e>1)joya(W/2,py-g*.1,W*.036,z==='p'?'#7dffef':'#ff4a4a');
 return C}
/* ficha: la escena a lo ancho, sin marco */
function ficha(k,o,W,H){const S=escena(k,o,W,H,0),x=S.A.getContext('2d');x.drawImage(S.F,0,0);x.drawImage(S.D,0,0);const v=x.createRadialGradient(W/2,H*.45,H*.4,W/2,H*.5,W*.66);v.addColorStop(0,'#0d052600');v.addColorStop(1,'#0d052680');x.fillStyle=v;x.fillRect(0,0,W,H);return S.A}
const FO={carta:[336,404,22],mano:[300,282,14],ficha:[760,470,0]},hechas={};
function de(k,o=0,f='carta'){const id=f+k+'|'+V.claveP(k,o);if(hechas[id])return hechas[id];const[W,H,T]=FO[f];return hechas[id]=f==='ficha'?ficha(k,o,W,H):dibuja(k,o,W,H,T)}
/* ---- mapa de niveles: el suelo de cada mundo con sus cosas alrededor del camino ---- */
const CAM=[[50,66],[63,65],[74,59],[76,53],[70,45],[56,39],[40,36],[27,32],[24,26],[29,19],[40,13],[50,11]],mapas={};
function mapa(w){if(mapas[w])return mapas[w];const T=WORLDS[w],W=520,H=960,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=dado('mapa'+w+T.n),osc=mez(T.bg,'#20103a',.16),cla=mez(T.bg,'#ffffff',.2);
 x.fillStyle=gra(x,0,H,mez(T.b2,'#20103a',.05),T.bg,T.b2);x.fillRect(0,0,W,H);for(let i=0;i<26;i++){x.fillStyle=alf(i%2?osc:cla,r(.25,.6));const a=W*r(-.05,1.05),b=H*r(),q=W*r(.05,.2);ovalo(x,a,b,q,q*r(.35,.6),r(-.3,.3))}
 x.lineCap='round';for(let i=0;i<150;i++){const a=W*r(),b=H*r(),q=r(4,9);x.strokeStyle=alf(i%3?osc:cla,.75);x.lineWidth=r(2,3.4);x.beginPath();x.moveTo(a-q*.6,b-q);x.lineTo(a,b);x.lineTo(a+q*.6,b-q*1.1);x.stroke()}
 /* pisadas de la batalla: manchas de los dos colores */
 for(let i=0;i<9;i++){const I=COL[i%2],a=W*(i%4<2?r(.03,.2):r(.8,.97)),b=H*(i+.5)/9*.74,q=W*r(.035,.07);x.fillStyle=alf(I.d,.75);x.beginPath();for(let j=0;j<7;j++){const u=j*TAU/7,s=q*r(.45,1.15);x.moveTo(a+Math.cos(u)*s+q*.4,b+Math.sin(u)*s*.6+3);x.ellipse(a+Math.cos(u)*s,b+Math.sin(u)*s*.6+3,q*.42,q*.27,0,0,TAU)}x.moveTo(a+q,b);x.ellipse(a,b,q,q*.62,0,0,TAU);x.fill();x.fillStyle=I.m;ovalo(x,a,b-2,q*.9,q*.52);x.fillStyle='#ffffff66';ovalo(x,a-q*.3,b-q*.2,q*.26,q*.1)}
 /* cosas del mundo, lejos del camino, de atrás hacia delante */
 const K=[T.ad,T.ad,...(T.xs||[T.ad])],P=[];for(let i=0;i<400&&P.length<24;i++){const a=r(-.02,1.02)*100,b=r(1,72),s=r(.8,1.35);if(CAM.some(([u,v])=>Math.hypot((u-a)*W/100,(v-b)*H/100)<98)||P.some(p=>Math.hypot((p[0]-a)*W/100,(p[1]-b)*H/100)<64))continue;P.push([a,b,s,K[r()*K.length|0],r()<.5?-1:1])}
 const t=document.createElement('canvas');t.width=220;t.height=176;for(const[a,b,s,k,g]of P.sort((u,v)=>u[1]-v[1])){V.icon(t,k,0);const q=112*s,h=q*.8,X=a*W/100,Y=b*H/100;x.fillStyle='#1a0b2e47';ovalo(x,X+5,Y+h*.42,q*.4,q*.13);x.save();x.translate(X,Y);x.scale(g,1);x.drawImage(t,-q/2,-h/2,q,h);x.restore()}
 x.fillStyle=gra(x,H*.72,H,alf(mez(T.bg,'#20103a',.45),0),alf(mez(T.bg,'#20103a',.45),.85));x.fillRect(0,H*.72,W,H*.28);return mapas[w]=c}
return{de,FO,mapa,pinta(c){if(c.dataset.wm){c.getContext('2d').drawImage(mapa(+c.dataset.wm),0,0);return}const f=c.dataset.f||'carta',p=de(c.dataset.ct,+c.dataset.o||0,f),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(p,0,0,c.width,c.height)},limpia(){for(const k in hechas)delete hechas[k];for(const k in mapas)delete mapas[k]},cola:[],pinta1(c){if(c.dataset.wm&&mapas[c.dataset.wm]){this.pinta(c);return}const k=c.dataset.ct,f=c.dataset.f||'carta';if(hechas[f+k+'|'+V.claveP(k,+c.dataset.o||0)]){this.pinta(c);return}if(this.cola.push(c)===1)requestAnimationFrame(()=>this.sigue())},sigue(){const t=performance.now();while(this.cola.length&&performance.now()-t<9){const c=this.cola.shift();if(c.isConnected)this.pinta(c)}if(this.cola.length)requestAnimationFrame(()=>this.sigue())}}})();
