/* ================= Figuras =================
   Personajes con esqueleto y textura sacados del dibujo de su carta (fig_X.js, hechos con glb2actor.py). Solo para la partida: cartas e iconos siguen igual.
   Cada archivo llega después de arrancar; mientras no está todo listo (malla, movimientos y textura de los dos bandos) sale el modelo de siempre.
   p n u f: puntos, normales, uv y caras · i w: cuatro huesos y pesos por punto · z: 1 = cuernos y púas (cambian con el nivel) · a: articulaciones · m: giro, sitio y tamaño de cada hueso en cada clave */
const Fig=(()=>{const L={},PE={},TX={},T3=THREE,LISTA=['dragon'];
const bytes=z=>{const t=atob(z),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u};
const nums=z=>{const i=z.indexOf('|'),c=parseInt(z.slice(1)),b=bytes(z.slice(i+1)),n=b.length/2/c,r=new Int16Array(n*c);for(let k=0;k<c;k++){const o=k*2*n;let a=0;for(let j=0;j<n;j++){const u=b[o+j]<<8|b[o+n+j];a=(a+(u&1?-(u+1>>1):u>>1))&65535;r[j*c+k]=a}}return r};
const col4=(z,n)=>{const b=bytes(z),r=new Uint8Array(n*4);for(let k=0;k<4;k++)for(let j=0;j<n;j++)r[j*4+k]=b[k*n+j];return r};
function malla(D){const p=nums(D.p),n=p.length/3,P=new Float32Array(n*3),N=Int8Array.from(nums(D.n)),u=nums(D.u),U=new Float32Array(n*2),g=new T3.BufferGeometry();for(let i=0;i<n*3;i++)P[i]=p[i]/32767*D.q;for(let i=0;i<n*2;i++)U[i]=u[i]/4095;
 g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(N,3,true));g.setAttribute('uv',new T3.BufferAttribute(U,2));g.setAttribute('skinIndex',new T3.BufferAttribute(col4(D.i,n),4));g.setAttribute('skinWeight',new T3.BufferAttribute(col4(D.w,n),4,true));g.setIndex(new T3.BufferAttribute(new Uint16Array(nums(D.f).buffer),1));return g}
const esq=(M,z)=>{const x=new T3.DataTexture(M,z,z,T3.RGBAFormat,T3.FloatType);x.needsUpdate=true;return{bones:[],boneInverses:[],boneMatrices:M,boneTexture:x,boneTextureSize:z,frame:-1,update(){},pose(){},computeBoneTexture(){return this},dispose(){}}};
/* todas las posturas, ya calculadas y compartidas: entre clave y clave se gira cada hueso sobre su articulación */
function posturas(D,SUB){const m=nums(D.m),B=D.B,K=m.length/8/B,z=Math.max(4,2**Math.ceil(Math.log2(Math.sqrt(B*4)))),E=[],q=new T3.Quaternion(),r=new T3.Quaternion(),O=new T3.Matrix4(),a=D.a,cl=(z,k,h)=>{const i=(h*K+k)*8;return z.set(m[i],m[i+1],m[i+2],m[i+3]).normalize()};
 for(const[,n0,k0,N,,bu]of Object.values(D.C))for(let t=0,n=n0*SUB;t<n;t++){const M=new Float32Array(z*z*4),u=bu?t/n*N:t/(n-1)*(N-1),i=Math.min(N-1,u|0),j=bu?(i+1)%N:Math.min(N-1,i+1),w=u-i;
  for(let h=0;h<B;h++){O.makeRotationFromQuaternion(cl(q,k0+i,h).slerp(cl(r,k0+j,h),w));const e=O.elements,x=(h*K+k0+i)*8+4,y=(h*K+k0+j)*8+4,s=(m[x+3]*(1-w)+m[y+3]*w)/32767*4;for(let c=0;c<12;c++)e[c]*=s;for(let c=0;c<3;c++)e[12+c]=(m[x+c]*(1-w)+m[y+c]*w)/32767*D.kq-e[c]*a[h*3]-e[4+c]*a[h*3+1]-e[8+c]*a[h*3+2];M.set(e,h*16)}E.push(esq(M,z))}return E}
const hsv=(r,g,b)=>{const m=Math.max(r,g,b),n=m-Math.min(r,g,b);let h=0;if(n)h=m===r?((g-b)/n+6)%6:m===g?(b-r)/n+2:(r-g)/n+4;return[h*60,m?n/m:0,m]},hex=c=>hsv(...[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));
/* la textura con el azul pasado al color del bando. Con el rival, además, las alas van a dorado para que no se fundan con el rojo */
function tinta(im,c){const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);if(c.m===INKS.mandarina.m)return k;const I=x.getImageData(0,0,k.width,k.height),p=I.data,[h0,s0,v0]=hex(c.m),ro=h0<25||h0>335,f=(h,s,v,n)=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};
 for(let i=0;i<p.length;i+=4){let[h,s,v]=hsv(p[i]/255,p[i+1]/255,p[i+2]/255),w=Math.min(1,Math.max(0,(s-.14)/.16));if(h>165&&h<285){h=(h0+(h-212)*(ro?.28:.3)+720)%360;s=Math.min(1,s*s0/.86*(ro?1.3:1));v=Math.min(1,v*(ro?1.02:.55+.5*v0))}else if(ro&&s>.66&&h>6&&h<60){h=Math.min(52,h+12);v=Math.min(1,v*1.04)}else continue;
  const a=[f(h,s,v,5),f(h,s,v,3),f(h,s,v,1)];for(let j=0;j<3;j++)p[i+j]=p[i+j]*(1-w)+a[j]*255*w}x.putImageData(I,0,0);return k}
const tex=(k,c)=>{const id=k+c.m;if(TX[id])return TX[id];const t=TX[id]=new T3.CanvasTexture(tinta(L[k].im,c));t.encoding=T3.sRGBEncoding;t.flipY=false;t.anisotropy=4;return t};
/* cuernos y púas según el nivel: hueso, cobre, oro y oro con brillo. 1.2 es la marca de metal ganado (ver stdM en vista.js) */
const NIV=[null,[.85,.3,.08],[1.15,.62,.02],[1.3,.72,.03]];
function geo(k,nv=0){const F=L[k],G=F.G;if(G[nv])return G[nv];const g=new T3.BufferGeometry(),n=F.g.attributes.position.count,C=new Float32Array(n*3).fill(1),R=new Float32Array(n*2),z=F.z;for(const a in F.g.attributes)g.setAttribute(a,F.g.attributes[a]);g.setIndex(F.g.index);for(let i=0;i<n;i++){R[i*2+1]=.5;if(z[i]&&NIV[nv]){C.set(NIV[nv],i*3);R[i*2]=1.2;R[i*2+1]=.25}}g.setAttribute('color',new T3.BufferAttribute(C,3));g.setAttribute('mr',new T3.BufferAttribute(R,2));return G[nv]=g}
const luego=f=>new Promise(si=>setTimeout(()=>{f();si()},30));
return{L,tex,geo,lista:k=>!!L[k]?.ok,
 mete(k,D){const i=new Image(),F={D,G:{},ok:false};i.onload=async()=>{try{F.im=i;await luego(()=>{F.g=malla(D);F.z=bytes(D.z)});await luego(()=>{F.act={A:{B:D.B,h:D.h,C:D.C,boca:D.boca,gorro:D.gorro,fig:1},g:F.g,E:posturas(D,V.SUB)}});L[k]=F;for(const c of COL)await luego(()=>tex(k,c));await luego(()=>V.figura(k));F.ok=true}catch(e){console.warn('figura',k,e)}};i.src='data:image/webp;base64,'+D.t;D.t=''},
 pide(k){if(PE[k])return;PE[k]=1;const s=document.createElement('script');s.src=`fig_${k}.js`+(document.querySelector('script[src^="figuras.js"]')?.src.match(/\?.*/)?.[0]||'');s.async=true;document.head.append(s)},
 carga(){for(const k of LISTA)this.pide(k)},
 /* al cambiar de color se tiñe ya, no con el primer dragón en el campo */
 tinte(){for(const k in L)for(const c of COL)luego(()=>tex(k,c))},
 /* Mezcla de dos posturas: pasa de un movimiento a otro sin saltos. Cada figura tiene su esqueleto de mezcla y solo se usa mientras dura el paso */
 mezcla(m,a,b,w){w=w*w*(3-2*w);let s=w<.01?a:w>.99?b:null;if(!s){s=m.userData.mz=m.userData.mz||esq(new Float32Array(a.boneMatrices.length),a.boneTextureSize);const M=s.boneMatrices,A=a.boneMatrices,B=b.boneMatrices;for(let i=0;i<M.length;i++)M[i]=A[i]+(B[i]-A[i])*w;s.boneTexture.needsUpdate=true}m.skeleton=s;if(m.userData.borde)m.userData.borde.skeleton=s},
 /* base siempre en marcha y encima el ataque: coge aire mientras acaba la recarga (si ya venía disparando), suelta justo con el tiro y vuelve */
 mueve(m,e,u,dt,{base,ata,vel=38,dur=.62,pre=.3,qa=.42}){const S=V.SUB,{A,E}=m.userData.act,B=A.C[base],T=A.C[ata],n=B[1]*S,a=E[B[0]*S+Math.floor(((e.t||0)*vel+(e.i||0)*23)*S)%n];let ob=0;if(u.fi!==e.i){u.fi=e.i;u.at=undefined;u.fw=0}
  if(u.at!==undefined&&u.at<dur){u.at+=dt;u.fq=qa+(1-qa)*Math.min(1,u.at/dur);ob=u.at<dur-.18?1:0}else if(u.at!==undefined&&(u.at+=dt)<2.5&&e.cd>0&&e.cd<pre){u.fq=qa*(1-e.cd/pre);ob=1}
  const w=u.fw||0;u.fw=ob>w?Math.min(1,w+dt*(u.at<dur?22:8)):Math.max(0,w-dt*5.5);this.mezcla(m,a,E[T[0]*S+Math.min(T[1]*S-1,(u.fq||0)*T[1]*S|0)],u.fw)}}})();
