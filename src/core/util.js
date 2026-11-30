"use strict";
/** @type {(id:string)=>any} elemento do index.html pelo id (any: o TypeScript não sabe o tipo de cada id) */
const $=id=>document.getElementById(id);
const _WARNED=new Set();
function warnOnce(k,msg){if(_WARNED.has(k))return;_WARNED.add(k);console.warn("[Forja]",msg||k)}
function safeEntry(tbl,k,tName,fb){
  if(tbl&&k!=null&&Object.prototype.hasOwnProperty.call(tbl,k))return tbl[k];
  warnOnce(tName+":"+k,"Entrada ausente em "+tName+": "+k);
  return fb;
}

