/* ================= Cortar con el dedo =================
   Los cofres y los sobres se abren también de un tajo. zona: dónde se puede empezar · diana(): lo que hay que cruzar · vale(): si aún se puede · golpe(): lo que hace un toque.
   Tocar sigue funcionando igual, y con teclado también. Un mismo trazo de ida y vuelta corta varias veces. */
function cortaDedo(zona,diana,vale,golpe){let P0=[],cv=null,x=null,raf=0,id=null,ult=0,den=0,ent=null,mov=0;
 const TR=130,pinta=()=>{const n=performance.now();P0=P0.filter(p=>n-p.t<TR);if(!cv){raf=0;return}if(!P0.length&&(id===null||!zona.isConnected)){cv.remove();cv=null;raf=0;return}raf=requestAnimationFrame(pinta);x.clearRect(0,0,innerWidth,innerHeight);if(P0.length<2)return;x.lineCap=x.lineJoin='round';
   for(const[w,c]of[[17,COL[0].m],[11,COL[0].l],[5,'#ffffff']])for(let i=1;i<P0.length;i++){const a=P0[i-1],b=P0[i];x.strokeStyle=c;x.lineWidth=Math.max(1,w*(1-(n-b.t)/TR)*(i/P0.length));x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}},
  lienzo=()=>{if(cv||V.calm)return;cv=document.createElement('canvas');cv.className='corcv';cv.setAttribute('aria-hidden','true');const p=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*p;cv.height=innerHeight*p;x=cv.getContext('2d');x.scale(p,p);document.body.append(cv);if(!raf)raf=requestAnimationFrame(pinta)},
  tajo=(r,a,b)=>{if(V.calm)return;const m=document.createElement('i');m.className='tajo';const an=Math.atan2(b.y-a.y,b.x-a.x);m.style.cssText=`left:${(a.x+b.x)/2}px;top:${(a.y+b.y)/2}px;width:${Math.max(r.width,Math.hypot(b.x-a.x,b.y-a.y))*1.25}px;--r:${an}rad`;document.body.append(m);setTimeout(()=>m.remove(),320)};
 const cae=e=>{if(id!==null||!vale())return;id=e.pointerId;mov=0;ent=null;den=0;P0=[{x:e.clientX,y:e.clientY,t:performance.now()}]},
  mueve=e=>{if(e.pointerId!==id)return;const t=performance.now(),p={x:e.clientX,y:e.clientY,t},u=P0[P0.length-1];if(u)mov+=Math.hypot(p.x-u.x,p.y-u.y);P0.push(p);if(mov>12)lienzo();if(mov>12&&vale()){const r=diana()?.getBoundingClientRect();if(!r)return;
    /* cuenta lo recorrido por dentro: un tercio del ancho basta */
    const dentro=p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom;if(dentro){if(!ent)ent=p;den=Math.hypot(p.x-ent.x,p.y-ent.y);if(den>Math.min(r.width,r.height)*.36&&t-ult>170){ult=t;tajo(r,ent,p);ent=p;golpe()}}else ent=null}},
  sube=e=>{if(e.pointerId!==id)return;id=null;if(mov>12)zona.dataset.cor=performance.now()};
 zona.addEventListener('pointerdown',cae);zona.addEventListener('pointermove',mueve);for(const k of['pointerup','pointercancel'])zona.addEventListener(k,sube);
 /* el clic que deja un trazo de ratón no cuenta como otro golpe */
 zona.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-(+zona.dataset.cor||-999)<80){e.stopImmediatePropagation();e.preventDefault()}},true)}
