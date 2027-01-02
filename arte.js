/* ================= Arte del juego =================
   Dibujos hechos de antemano, en paquetes que se añaden solos: arte_a.js (cartas), arte_u.js (iconos) y arte_s.js (aspectos) llegan al arrancar.
   arte_x_*.js (ligas, rivales, gemas, caras y cada isla por su lado) se piden la primera vez que algo los enseña. EXT dice qué trae cada uno: lo que no esté aquí se dibuja como antes.
   El rival usa el mismo dibujo teñido de su color, y lo mismo si tú cambias de tinta. Con gorro, o si el dibujo no ha llegado todavía, se usa el modelo en 3D.
   Paquetes: herramientas/interfaz/arte_kit.py */
const EXT={/*EXT*/isla:'0 1 2 3 4 5 6 7 8 9 10',liga:'0 1 2 3 4 5 6',rival_:'apisona bum gran nube pepa titi tuerca',gemas_:'bote punado',cara_:'enfado guino llora risa sorpresa'/*FIN*/};
/* aspectos con ropa o pintura del bando: esos trozos cambian de color; los demás se quedan como son */
const ASPT=new Set(['gigante_rey','gigante_aurora','pulpo_pirata','maga_cripta','arquera_cripta','tiburon_mecha','canon_oro','globo_calavera']);
const Arte=(()=>{const I={},U={},S={},X={},T={},PE={};let lista=false,esp=[];
const hsv=(r,g,b)=>{const m=Math.max(r,g,b),n=m-Math.min(r,g,b);let h=0;if(n)h=m===r?((g-b)/n+6)%6:m===g?(b-r)/n+2:(r-g)/n+4;return[h*60,m?n/m:0,m]};
const hex=c=>hsv(...[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));
function tinta(im,ink){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data,B=INKS.mandarina,A=[hex(B.m),hex(B.l)],Z=[hex(ink.m),hex(ink.l)];
 for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const[h,s,v]=hsv(p[i]/255,p[i+1]/255,p[i+2]/255);if(s<.2||h<168||h>245)continue;/* del celeste al azul, sin escalón */const t=clamp((h-184)/22,0,1),mz=(k,L)=>L[1][k]*(1-t)+L[0][k]*t;let dh=Z[0][0]-Z[1][0];dh=((dh+540)%360)-180;const H=(Z[1][0]+dh*t+(t===1?(h-A[0][0])*.35:0)+720)%360,q=Math.min(1,(s-.2)/.15),S=clamp(s*mz(1,Z)/mz(1,A),0,1),W=clamp(v*mz(2,Z)/mz(2,A),0,1),f=n=>{const k=(n+H/60)%6;return W-W*S*Math.max(0,Math.min(k,4-k,1))};
  for(const[j,n]of[[0,5],[1,3],[2,1]])p[i+j]=p[i+j]*(1-q)+f(n)*255*q}x.putImageData(d,0,0);return c}
return{get lista(){return lista},hay:k=>!!I[k],
 de(k,o=0){const p=V.aspectoDe(k,o),im=p&&S[p]||I[k];if(!im||o===0&&(V.conGorro(k)||p&&!S[p]))return null;const m=COL[o].m;if(o===0&&m===INKS.mandarina.m||im===S[p]&&!ASPT.has(p))return im;const z=(im===S[p]?p:k)+m;return T[z]||(T[z]=tinta(im,COL[o]))},
 /* para iconos y caras: con su línea oscura alrededor */
 icono(k,o=0){if(this.ext(k))return X[k]&&/^cara_/.test(k)&&COL[o].m!==INKS.mandarina.m?T[k+COL[o].m]||(T[k+COL[o].m]=tinta(X[k],COL[o])):X[k]||null;
  const c=COL[o].m,p=CARDS[k]&&V.aspectoDe(k,o)||'',m=U[k]?c===INKS.mandarina.m||/^(cofre|globot|gema|bandera|mana|espadas|duo|batalla)/.test(k)?U[k]:T['u'+k+c]||(T['u'+k+c]=tinta(U[k],COL[o])):this.de(k,o);if(!m)return null;const id='i'+k+p+c;if(T[id])return T[id];const h=Math.max(300,Math.min(400,Math.max(m.width,m.height))),q=h/Math.max(m.width,m.height),g=6,z=document.createElement('canvas'),w=m.width*q,a=m.height*q;z.width=w+g*2;z.height=a+g*2;const x=z.getContext('2d'),s=document.createElement('canvas');s.width=w;s.height=a;const y=s.getContext('2d');y.imageSmoothingQuality=x.imageSmoothingQuality='high';y.drawImage(m,0,0,w,a);y.globalCompositeOperation='source-in';y.fillStyle='#1b1233';y.fillRect(0,0,w,a);for(let i=0;i<14;i++)x.drawImage(s,g+Math.cos(i*TAU/14)*4.2,g+Math.sin(i*TAU/14)*4.2);x.drawImage(m,g,g,w,a);return T[id]=z},
 /* paquetes que llegan cuando hacen falta. ext: a qué paquete pertenece una clave, si es que está dibujada */
 ext(k){const m=/^(isla|liga|rival_|gemas_|cara_)(.+)$/.exec(k);return m&&EXT[m[1]].split(' ').includes(m[2])?m[1]:''},
 pide(f){return PE[f]||(PE[f]=new Promise(si=>{const s=this.pon(`arte_x_${f.replace('_','')}.js`);s.onload=()=>this.fin.then(si);s.onerror=()=>{/* sin conexión: se dibuja como antes */if(/^isla/.test(f))EXT.isla=EXT.isla.split(' ').filter(z=>z!==f.slice(4)).join(' ');else EXT[f]='';delete PE[f];si();this.avisa()}}))},
 /* lo que aún no ha llegado se apunta y se pinta al llegar */
 luego(k,f){const e=this.ext(k);if(!e||X[k])return false;esp.push([k,f]);this.pide(e==='isla'?k:e);return true},
 avisa(){const L=esp;esp=[];for(const[k,f]of L)if(!this.luego(k,f))f()},
 url(k,o=0){const id='url'+k+COL[o].m;if(T[id])return T[id];const m=this.icono(k,o);return m?T[id]=m.src||m.toDataURL('image/webp',.92):''},fin:Promise.resolve(),
 /* cada paquete se añade a sí mismo; hasta que no están todas sus imágenes listas no se cambia nada, para que no parpadee */
 mete(v,D){const O={a:I,u:U,s:S,x:X}[v],N={};this.fin=Promise.all(Object.keys(D).map(k=>new Promise(si=>{const i=new Image();i.onload=()=>{N[k]=i;si()};i.onerror=()=>si();i.src='data:image/webp;base64,'+D[k]}))).then(()=>{Object.assign(O,N);if(v==='x'){for(const k in D)if(!N[k]){const e=this.ext(k);if(e)EXT[e]=EXT[e].split(' ').filter(z=>e+z!==k).join(' ')}return this.avisa()}if(v==='a')lista=true;if(v==='u')iconosCss();Cartas.limpia();if(mode==='menu')paint(document.body)})},
 pon(a){const v=document.querySelector('script[src^="arte.js"]')?.src.split('?')[1],s=document.createElement('script');s.src=a+(v?'?'+v:'');s.async=true;document.head.append(s);return s},
 carga(){for(const a of['arte_a.js','arte_u.js','arte_s.js'])this.pon(a)}}})();
