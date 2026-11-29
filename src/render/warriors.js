/* ================= desenho dos guerreiros ================= */
const RACES={humano:["#f6cfa6","#d79a6c"],elfo:["#fbe3c6","#e0b48c"],anao:["#eab890","#c58556"],orc:["#9cc46e","#5f8a3e"],goblin:["#bcd96a","#7fa536"],halfling:["#f7d0aa","#d69c70"],morto:["#e6eee7","#a3b0a8"],draconato:["#ee8d6a","#a8452f"]};
const SPR=new Map();
function paintHero(c,L,h,h2,foe,part){
  const Bd=part!==2,Wp=part!==1,t=L.t||1,sk=RACES[L.r]||RACES.humano,ink="#141b18",wood="#8a5a33",steel="#c9d1d6",steelD="#8d979e",hair=L.r==="anao"?"#c8742c":L.r==="elfo"?"#e8d28a":"#5b3a22";
  const cl=foe?`hsl(${h} 30% 40%)`:`hsl(${h} 62% 54%)`,cm=foe?`hsl(${h} 30% 30%)`:`hsl(${h} 58% 42%)`,cd=foe?`hsl(${h} 30% 18%)`:`hsl(${h} 55% 26%)`,acc=foe?`hsl(${h2} 75% 50%)`:`hsl(${h2} 85% 64%)`,accD=foe?`hsl(${h2} 60% 28%)`:`hsl(${h2} 60% 34%)`;
  const bare=L.r==="morto"||L.r==="orc"||L.r==="goblin"||L.r==="draconato";
  c.lineJoin="round";c.lineCap="round";c.lineWidth=0.03;c.strokeStyle=ink;
  const F=col=>{c.fillStyle=col;c.fill();c.stroke()};
  const P=(pts,col)=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();F(col)};
  const O=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,7);F(col)};
  const limb=(x1,y1,x2,y2,w,col)=>{c.lineWidth=w+0.05;c.strokeStyle=ink;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke();c.lineWidth=0.03;c.strokeStyle=ink};
  const shaft=(y1,y2)=>limb(0.29,y1,0.29,y2,0.035,wood);
  const glow=(x,y,r)=>{const g=c.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,`hsl(${h2} 95% 75% / .7)`);g.addColorStop(1,`hsl(${h2} 95% 65% / 0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.4,0,7);c.fill();O(x,y,r,acc);c.fillStyle="#fff";c.beginPath();c.arc(x-r*0.3,y-r*0.3,r*0.3,0,7);c.fill()};
  const shine=(x1,y1,x2,y2)=>{c.strokeStyle="#ffffffaa";c.lineWidth=0.018;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle=ink;c.lineWidth=0.03};
  if(Bd){
    if(t>=4){const g=c.createRadialGradient(0,-0.05,0.05,0,-0.05,0.56);g.addColorStop(0,`hsl(${h2} 95% 70% / .55)`);g.addColorStop(1,`hsl(${h2} 95% 60% / 0)`);c.fillStyle=g;c.beginPath();c.arc(0,-0.05,0.56,0,7);c.fill()}
    c.fillStyle="#0007";c.beginPath();c.ellipse(0,0.45,0.27,0.05,0,0,7);c.fill();
  }
  c.save();
  if(L.r==="anao"){c.translate(0,0.06);c.scale(1.15,0.88)}else if(L.r==="halfling"||L.r==="goblin"){c.translate(0,0.07);c.scale(0.86,0.86)}else if(L.r==="orc")c.scale(1.1,1);
  if(Bd){
    if(t>=2){c.beginPath();c.moveTo(-0.19,0.03);c.quadraticCurveTo(-0.36,0.22,-0.3,0.43);c.lineTo(0.3,0.43);c.quadraticCurveTo(0.36,0.22,0.19,0.03);c.closePath();F(accD)}
    for(const x of[-0.14,0.03]){c.beginPath();c.roundRect?c.roundRect(x,0.38,0.11,0.07,0.02):c.rect(x,0.38,0.11,0.07);F("#2a1f18")}
    const g=c.createLinearGradient(-0.2,0,0.2,0.4);g.addColorStop(0,cl);g.addColorStop(0.55,cm);g.addColorStop(1,cd);
    c.beginPath();c.moveTo(-0.16,0.04);c.lineTo(0.16,0.04);c.lineTo(0.22,0.42);c.lineTo(-0.22,0.42);c.closePath();F(g);
    c.fillStyle=acc;c.beginPath();c.moveTo(-0.212,0.365);c.lineTo(0.212,0.365);c.lineTo(0.22,0.42);c.lineTo(-0.22,0.42);c.closePath();c.fill();c.stroke();
    c.beginPath();c.rect(-0.188,0.2,0.376,0.05);F("#3b2a1c");c.beginPath();c.rect(-0.03,0.195,0.06,0.06);F("#e4b548");
    P([-0.06,0.04,0.06,0.04,0,0.14],cd);
    limb(-0.17,0.09,-0.215,0.17,0.07,cm);
    if(t>=3){for(const s of[-1,1]){c.beginPath();c.arc(s*0.17,0.06,0.075,Math.PI,0);c.closePath();F("#e4b548")}O(0,0.14,0.032,acc)}
  }
  const a=L.a,big=t>=3?1.15:1;
  if(Wp){
    if(a==="cajado"){shaft(0.42,-0.3);P([0.24,-0.3,0.29,-0.36,0.34,-0.3],wood);glow(0.29,-0.38,0.065*big)}
    else if(a==="orbe")glow(0.31,-0.08,0.085*big);
    else if(a==="machado"){shaft(0.42,-0.26);c.beginPath();c.moveTo(0.29,-0.31);c.quadraticCurveTo(0.56,-0.32,0.5,-0.06);c.lineTo(0.29,-0.14);c.closePath();F(steel);shine(0.47,-0.24,0.46,-0.1)}
    else if(a==="martelo"){shaft(0.42,-0.2);c.beginPath();c.rect(0.15,-0.36,0.28,0.17);F(steel);c.beginPath();c.rect(0.15,-0.36,0.06,0.17);F(steelD);shine(0.25,-0.33,0.39,-0.33)}
    else if(a==="maca"){shaft(0.42,-0.2);for(let i=0;i<6;i++){const an=i*1.047;P([0.29+Math.cos(an-0.3)*0.08,-0.28+Math.sin(an-0.3)*0.08,0.29+Math.cos(an)*0.15,-0.28+Math.sin(an)*0.15,0.29+Math.cos(an+0.3)*0.08,-0.28+Math.sin(an+0.3)*0.08],steelD)}O(0.29,-0.28,0.09,steel)}
    else if(a==="espada"){P([0.255,0.12,0.255,-0.32,0.29,-0.42,0.325,-0.32,0.325,0.12],steel);shine(0.29,-0.36,0.29,0.08);c.beginPath();c.rect(0.2,0.09,0.18,0.045);F("#e4b548")}
    else if(a==="adaga"){P([0.26,0.11,0.29,-0.17,0.32,0.11],steel);shine(0.29,-0.1,0.29,0.08)}
    else if(a==="lanca"){shaft(0.42,-0.4);P([0.245,-0.39,0.29,-0.58,0.335,-0.39],steel);shine(0.29,-0.54,0.29,-0.42);c.beginPath();c.rect(0.25,-0.4,0.08,0.03);F(acc)}
    else if(a==="livro"){P([0.19,-0.03,0.41,-0.07,0.41,0.1,0.19,0.14],accD);P([0.21,-0.01,0.39,-0.045,0.39,0.08,0.21,0.115],"#f3ead2");c.lineWidth=0.012;c.beginPath();c.moveTo(0.3,-0.03);c.lineTo(0.3,0.1);c.stroke();c.lineWidth=0.03;glow(0.3,-0.17,0.045*big)}
    else if(a==="foice"){shaft(0.42,-0.3);c.beginPath();c.moveTo(0.29,-0.32);c.quadraticCurveTo(0.02,-0.48,-0.12,-0.24);c.quadraticCurveTo(0.08,-0.33,0.29,-0.23);c.closePath();F(steel)}
    else if(a==="arco"){c.beginPath();c.arc(0.14,0.12,0.3,-1.15,1.15);c.lineWidth=0.075;c.stroke();c.strokeStyle=wood;c.lineWidth=0.035;c.stroke();c.strokeStyle="#eee";c.lineWidth=0.012;c.beginPath();c.moveTo(0.2625,-0.154);c.lineTo(0.2625,0.394);c.stroke();c.strokeStyle=ink;c.lineWidth=0.03;c.beginPath();c.rect(0.405,0.07,0.06,0.1);F(accD)}
    limb(0.17,0.09,0.27,0.14,0.07,cm);
  }
  if(Bd&&a==="adaga")P([-0.3,0.14,-0.27,-0.14,-0.24,0.14],steel);
  if(Bd){
    if(L.r==="elfo"){P([-0.17,-0.19,-0.38,-0.32,-0.18,-0.06],sk[0]);P([0.17,-0.19,0.38,-0.32,0.18,-0.06],sk[0])}
    else if(L.r==="goblin"){P([-0.17,-0.19,-0.44,-0.17,-0.18,-0.06],sk[0]);P([0.17,-0.19,0.44,-0.17,0.18,-0.06],sk[0])}
    else if(L.r==="orc"){P([-0.17,-0.21,-0.28,-0.27,-0.19,-0.1],sk[0]);P([0.17,-0.21,0.28,-0.27,0.19,-0.1],sk[0])}
    else if(L.r==="draconato"){P([-0.15,-0.24,-0.27,-0.44,-0.06,-0.3],"#efe6cf");P([0.15,-0.24,0.27,-0.44,0.06,-0.3],"#efe6cf");P([-0.18,-0.12,-0.28,-0.1,-0.18,-0.04],sk[1]);P([0.18,-0.12,0.28,-0.1,0.18,-0.04],sk[1])}
    if(L.c==="capuz"){P([-0.12,-0.34,0.03,-0.5,0.15,-0.33],cd);O(0,-0.15,0.255,cd)}
    const hg=c.createRadialGradient(-0.07,-0.2,0.02,0,-0.13,0.22);hg.addColorStop(0,sk[0]);hg.addColorStop(1,sk[1]);
    O(0,-0.13,0.19,hg);
    // rosto
    if(L.r==="morto"){c.fillStyle=ink;c.beginPath();c.arc(-0.075,-0.13,0.048,0,7);c.arc(0.075,-0.13,0.048,0,7);c.fill();c.fillStyle=acc;c.beginPath();c.arc(-0.075,-0.13,0.02,0,7);c.arc(0.075,-0.13,0.02,0,7);c.fill();c.lineWidth=0.014;c.beginPath();for(let i=-2;i<=2;i++){c.moveTo(i*0.03,-0.045);c.lineTo(i*0.03,-0.01)}c.stroke();c.lineWidth=0.03}
    else if(foe){c.fillStyle="#fff3";c.beginPath();c.arc(-0.075,-0.13,0.04,0,7);c.arc(0.075,-0.13,0.04,0,7);c.fill();c.fillStyle="#d4281c";c.beginPath();c.arc(-0.075,-0.13,0.028,0,7);c.arc(0.075,-0.13,0.028,0,7);c.fill();c.lineWidth=0.025;c.beginPath();c.moveTo(-0.13,-0.2);c.lineTo(-0.04,-0.17);c.moveTo(0.13,-0.2);c.lineTo(0.04,-0.17);c.stroke();c.lineWidth=0.03}
    else{
      c.fillStyle="#fff";c.beginPath();c.ellipse(-0.075,-0.13,0.042,0.052,0,0,7);c.ellipse(0.075,-0.13,0.042,0.052,0,0,7);c.fill();
      c.fillStyle=ink;c.beginPath();c.arc(-0.065,-0.125,0.027,0,7);c.arc(0.085,-0.125,0.027,0,7);c.fill();
      c.fillStyle="#fff";c.beginPath();c.arc(-0.073,-0.137,0.009,0,7);c.arc(0.077,-0.137,0.009,0,7);c.fill();
      if(!bare){c.fillStyle="#e0606055";c.beginPath();c.arc(-0.125,-0.07,0.03,0,7);c.arc(0.125,-0.07,0.03,0,7);c.fill()}
      if(!L.b){c.lineWidth=0.016;c.beginPath();c.arc(0.005,-0.065,0.04,0.25,Math.PI-0.25);c.stroke();c.lineWidth=0.03}
    }
    if(L.r==="orc"||L.r==="goblin"){c.lineWidth=0.015;P([-0.09,-0.02,-0.07,-0.1,-0.05,-0.02],"#fff");P([0.05,-0.02,0.07,-0.1,0.09,-0.02],"#fff");c.lineWidth=0.03}
    if(L.b){c.beginPath();c.moveTo(-0.185,-0.1);c.quadraticCurveTo(-0.21,0.18,0,0.25);c.quadraticCurveTo(0.21,0.18,0.185,-0.1);c.quadraticCurveTo(0,0.0,-0.185,-0.1);F(L.r==="anao"?"#c8742c":"#efe9da");c.lineWidth=0.012;c.beginPath();c.moveTo(-0.07,0.04);c.lineTo(-0.05,0.18);c.moveTo(0.07,0.04);c.lineTo(0.05,0.18);c.stroke();c.lineWidth=0.03}
    const cap=col=>{c.beginPath();c.arc(0,-0.13,0.19,Math.PI*1.13,Math.PI*1.87);c.closePath();F(col)};
    const k=L.c;
    if(k==="chapeu"){c.beginPath();c.moveTo(-0.19,-0.26);c.quadraticCurveTo(-0.04,-0.5,0.1,-0.66);c.quadraticCurveTo(0.14,-0.45,0.19,-0.26);c.closePath();F(cd);c.beginPath();c.ellipse(0,-0.26,0.32,0.065,0,0,7);F(cm);c.fillStyle=acc;c.beginPath();c.rect(-0.14,-0.37,0.28,0.045);c.fill();c.stroke();O(0.1,-0.65,0.03,acc)}
    else if(k==="elmo"||k==="chifres"){
      if(k==="chifres")for(const s of[-1,1]){c.beginPath();c.moveTo(s*0.17,-0.24);c.quadraticCurveTo(s*0.38,-0.3,s*0.32,-0.5);c.quadraticCurveTo(s*0.25,-0.35,s*0.12,-0.31);c.closePath();F("#efe6cf")}
      const g=c.createLinearGradient(-0.2,-0.36,0.2,-0.16);g.addColorStop(0,"#eef2f4");g.addColorStop(1,steelD);
      c.beginPath();c.arc(0,-0.16,0.205,Math.PI,0);c.closePath();F(g);c.beginPath();c.rect(-0.2,-0.19,0.4,0.04);F(steelD);c.beginPath();c.rect(-0.02,-0.17,0.04,0.1);F(steel)}
    else if(k==="folhas"){if(!bare)cap(hair);for(let i=-2;i<=2;i++){c.beginPath();c.ellipse(i*0.085,-0.31+Math.abs(i)*0.03,0.05,0.09,i*0.35,0,7);F(i%2?"#4f9a3d":"#6fc257")}O(0,-0.3,0.025,"#e0606a")}
    else if(k==="coroa"){if(!bare)cap(hair);P([-0.17,-0.27,-0.19,-0.43,-0.085,-0.34,0,-0.47,0.085,-0.34,0.19,-0.43,0.17,-0.27],"#e4b548");O(0,-0.32,0.025,acc)}
    else if(k==="bandana"){cap(bare?sk[1]:hair);P([0.16,-0.25,0.33,-0.32,0.3,-0.17],acc);c.beginPath();c.rect(-0.168,-0.265,0.336,0.065);F(acc)}
    else if(k==="nenhum"&&!bare)cap(hair);
    if(t>=4){c.strokeStyle="#ffe9a3";c.lineWidth=0.028;c.beginPath();c.ellipse(0,-0.5,0.17,0.045,0,0,7);c.stroke();c.strokeStyle=ink;c.lineWidth=0.03}
  }
  const fist=a==="punhos";
  if(Bd)O(-0.215,0.17,fist?0.09:0.052,fist?acc:sk[0]);
  if(Wp)O(0.29,0.14,fist?0.09:0.052,fist?acc:sk[0]);
  c.restore();
}
let dpr=1;
function sprite(L,h,h2,size,foe,part){
  const S=Math.max(16,Math.round(size*dpr/8)*8),key=L.r+L.c+L.a+(L.b?1:0)+(L.t||1)+"|"+h+"|"+h2+"|"+S+(foe?"f":"")+(part||0);
  let cvs=SPR.get(key);if(cvs)return cvs;
  if(SPR.size>500)SPR.clear();
  cvs=document.createElement("canvas");cvs.width=cvs.height=S;
  const c=cvs.getContext("2d");c.translate(S/2,S*0.58);c.scale(S*0.76,S*0.76);
  paintHero(c,L,h,h2,foe,part||0);SPR.set(key,cvs);return cvs;
}
function icon(cls,size,shadow,rar){
  const el=document.createElement("canvas"),S=size*2;el.className="ico";el.width=el.height=S;el.style.width=el.style.height=size+"px";
  const c=el.getContext("2d");
  const im=typeof artSrc==="function"&&cls.role?artSrc(cls,rar):null;
  if(im){const k=Math.min(S*0.94/im.width,S*0.94/im.height),w=im.width*k,h=im.height*k;const rc=cls.tier===5?"#ffe680":(rar&&RAR[rar]?RAR[rar].c:SCH[cls.s].c);if(cls.tier>=2&&!shadow){c.shadowColor=rc;c.shadowBlur=S*0.06}c.drawImage(im,(S-w)/2,(S-h)/2,w,h);c.shadowBlur=0;
    if(cls.tier>=2&&!shadow){c.font=`700 ${S*0.2}px sans-serif`;c.fillStyle=cls.tier===5?"#fff4b8":(rar&&RAR[rar]?RAR[rar].c:"#ffd24a");c.strokeStyle="#000";c.lineWidth=S*0.03;c.textAlign="right";const mk=cls.tier===5?"✦":"★".repeat(cls.tier-1);c.strokeText(mk,S*0.97,S*0.2);c.fillText(mk,S*0.97,S*0.2)}
    if(shadow){c.globalCompositeOperation="source-in";c.fillStyle="#0a120f";c.fillRect(0,0,S,S)}return el}
  c.save();c.translate(S/2,S*0.58);c.scale(S*0.76,S*0.76);paintHero(c,cls.look,cls.h,cls.h2,false,0);c.restore();
  if(shadow){c.globalCompositeOperation="source-in";c.fillStyle="#0a120f";c.fillRect(0,0,S,S)}
  return el;
}

