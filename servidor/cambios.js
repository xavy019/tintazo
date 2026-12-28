/* Copia exacta del bloque "cambios" de ../conexion.js, para que esta carpeta se pueda subir sola. Si tocas una, toca la otra: prueba.mjs avisa si no son iguales. */
'use strict';
const tiene=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function dif(a,b){if(a===b)return;const L=Array.isArray(b);
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===L){const o={};let n=0;
  for(const k in b){const d=tiene(a,k)?dif(a[k],b[k]):[b[k]];if(d!==undefined){o[k]=d;n++}}
  if(L){if(b.length<a.length){o.n=b.length;n++}}else for(const k in a)if(!tiene(b,k)){o[k]=0;n++}
  if(!n)return;return JSON.stringify(o).length<JSON.stringify(b).length+2?o:[b]}
 if(typeof a==='string'&&typeof b==='string'&&a.length===b.length&&b.length>40){const r=[];
  for(let i=0;i<b.length;i++){if(a[i]===b[i])continue;let u=i;for(let j=i+1;j<b.length&&j-u<6;j++)if(a[j]!==b[j])u=j;r.push(i,b.slice(i,u+1));i=u}
  if(JSON.stringify(r).length<b.length)return r}
 return[b]}
function pon(a,o){if(Array.isArray(o)){if(o.length===1)return o[0];if(typeof a!=='string'||!o.length||o.length%2)throw Error('cambio');
  for(let i=0;i<o.length;i+=2){const k=o[i],t=o[i+1];if(!Number.isInteger(k)||k<0||typeof t!=='string'||k+t.length>a.length)throw Error('cambio');a=a.slice(0,k)+t+a.slice(k+t.length)}return a}
 if(!o||typeof o!=='object'||!a||typeof a!=='object')throw Error('cambio');
 if(Array.isArray(a)){const r=tiene(o,'n')?a.slice(0,o.n):a.slice();for(const k in o){if(k==='n')continue;const i=+k;if(!Number.isInteger(i)||i<0||i>r.length)throw Error('cambio');r[i]=pon(r[i],o[k])}return r}
 const r={...a};for(const k in o){if(k==='__proto__')throw Error('cambio');if(o[k]===0)delete r[k];else r[k]=pon(r[k],o[k])}return r}
module.exports={dif,pon};
