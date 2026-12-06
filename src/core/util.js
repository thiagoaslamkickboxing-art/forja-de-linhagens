"use strict";
/** @type {(id:string)=>any} elemento do index.html pelo id (any: o TypeScript não sabe o tipo de cada id) */
const $=id=>document.getElementById(id);
const _WARNED=new Set();
function warnOnce(k,msg){if(_WARNED.has(k))return;_WARNED.add(k);console.warn("[Forja]",msg||k)}
/* Sorteio da partida (06/12/2026, PvP etapa 2a): a lógica da batalha usa rnd(), semeado por G.seed em fresh().
   Mesma semente + mesmos toques nos mesmos passos = mesma partida (repetível no servidor).
   Fora da batalha (G nulo) ou em efeitos só visuais, Math.random continua valendo. */
let MRNG_S=0,MRNG_ON=false;
function rndSeed(s){MRNG_S=((Number(s)||0)|0)^0x5bd1e995;MRNG_ON=true}
/* Matemática determinística da batalha: Math.pow/exp/log/sin… podem diferir no último dígito entre Chrome, Safari,
   Firefox e Node (medido: ~10% das chamadas de pow/exp entre Chrome 153 e Node 22). Soma, multiplicação, divisão e
   Math.sqrt são exatas pela norma IEEE 754, então estas versões dão o mesmo resultado em qualquer aparelho. */
const D_LN2=0.6931471805599453;
function dlog(x){if(!(x>0))return x===0?-Infinity:NaN;if(x===Infinity)return Infinity;let k=0;while(x>1.4142135623730951){x/=2;k++}while(x<0.7071067811865476){x*=2;k--}
  const t=(x-1)/(x+1),t2=t*t;let s=0,p=t;for(let n=1;n<60;n+=2){s+=p/n;p*=t2}return 2*s+k*D_LN2}
function dexp(x){if(x!==x)return NaN;if(x>709)return Infinity;if(x<-745)return 0;const k=Math.round(x/D_LN2),r=x-k*D_LN2;let s=1,term=1;for(let n=1;n<30;n++){term*=r/n;s+=term}
  let m=1;const b=k<0?0.5:2;for(let i=Math.abs(k);i>0;i--)m*=b;return s*m}
function dpow(b,e){if(Number.isInteger(e)&&Math.abs(e)<1e6){let r=1,x=b,n=Math.abs(e);while(n){if(n&1)r*=x;x*=x;n=Math.floor(n/2)}return e<0?1/r:r}
  if(b===0)return e>0?0:Infinity;if(b<0)return NaN;return dexp(e*dlog(b))}
const dhyp=(x,y)=>Math.sqrt(x*x+y*y);
function rnd(){if(!MRNG_ON||typeof G==="undefined"||!G)return Math.random();MRNG_S=MRNG_S+0x6D2B79F5|0;let t=Math.imul(MRNG_S^MRNG_S>>>15,1|MRNG_S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function safeEntry(tbl,k,tName,fb){
  if(tbl&&k!=null&&Object.prototype.hasOwnProperty.call(tbl,k))return tbl[k];
  warnOnce(tName+":"+k,"Entrada ausente em "+tName+": "+k);
  return fb;
}

