const [scenery,paving,pair,arms,breath,abyss,...frames]=assets.map(src=>Object.assign(new Image(),{src}));
const [fighters,beasts]=[frames.slice(0,16),frames.slice(16)];
const [bodyOrigins,beastOrigins]=/* ORIGINS */ [];
const portrait=document.querySelector('#hero');
portrait.src=pair.src;
document.querySelector('#xylo-portrait').src=pair.src;
// Socket positions in the original 4x4 sheet (soles, hand, weapon angle).
const joints=[
 [160,313,126,179,.7],[462,311,429,178,.6],[760,311,771,148,2.93],[1088,309,1107,160,3.05],
 [166,530,144,432,.54],[452,621,447,444,-1.18],[764,621,897,402,-.08],[1083,621,1200,539,.47],
 [145,936,254,865,.15],[454,937,537,644,-.77],[759,937,892,722,-.18],[1096,935,1113,644,-1.44],
 [169,1243,134,1083,2.77],[464,1243,478,1084,2.97],[772,1243,709,1037,-2.62],[1094,1243,1070,1097,1.04]
];
const metal=['#d7c8a6','#ffdfaf','#8fdafa','#ff805a','#fff3bc'];
function polygon(c,d,fill,stroke='#100e1a',width=2){
 const path=new Path2D(d); c.fillStyle=fill;c.fill(path);
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
}
// Original weapon atlas: crop, grip relative to crop, length in world pixels.
const blades=[
 [40,9,882,217,180,119,61],[12,227,1228,273,170,136,108],
 [0,473,1254,259,228,131,139],[0,740,1254,200,410,64,221],
 [0,893,1254,361,202,176,135]
];
function weapon(c,n,angle,len=blades[n][6],atTip=false){
 const [x,y,w,h,g,k]=blades[n],s=len/w;
 c.save();c.rotate(angle);
 // Clip the neighboring rows at the short ends of the guard and pennant.
 if(n===1){c.beginPath();c.rect(-g*s,-k*s,352*s,h*s);c.rect((352-g)*s,-84*s,900*s,168*s);c.clip()}
 if(n===2){c.beginPath();c.rect(-g*s,-80*s,380*s,160*s);c.rect((380-g)*s,-k*s,880*s,h*s);c.clip()}
 if(n===3){c.beginPath();c.rect(-g*s,-k*s,w*s,144*s);c.rect((644-g)*s,0,392*s,133*s);c.clip()}
 const left=atTip?-len:-g*s;
 if(n===4){c.beginPath();c.rect(left,-k*s,620*s,h*s);c.rect(left+620*s,-103*s,640*s,206*s);c.clip()}
 c.drawImage(arms,x,y,w,h,left,-k*s,len,h*s);
 c.restore();
}
function fighter(c,i,s,n,t=0,phase=null,progress=0){
 c.save();
 let sprite,sourceX,sourceY,x,y,hx,hy,angle,scale=s;
 if(i===0){
   // 6 painted keys, then reverse to return smoothly to the low shoulder pose.
   const u=t*5.2,frame=[0,1,2,3,4,5,4,3,2,1][Math.floor(u)%10];
   sprite=breath;sourceX=frame%3*512;sourceY=frame>=3?512:0;
   x=282;y=485;hx=222;hy=287;scale=s*.65;
   angle=[.75,.52,.44,.29][n]+Math.sin(u*Math.PI/5)*.045;
   c.drawImage(sprite,sourceX,sourceY,512,512,-x*scale,-y*scale,512*scale,512*scale);
 }else{
   [x,y,hx,hy,angle]=joints[i];sprite=fighters[i];
   const [ox,oy]=bodyOrigins[i];sourceX=-ox;sourceY=-oy;
   c.drawImage(sprite,(ox-x)*s,(oy-y)*s,sprite.width*s,sprite.height*s);
   if(phase&&i!==14&&i!==5){
     const f=Math.max(0,Math.min(1,progress));
     if(phase==='thrust')angle=-.075+.12*f;
     else if(phase==='upper')angle=.12-1.36*f;
     else if(phase==='down')angle=-.97+1.32*f;
     else angle=-.72+1.04*f;
   }else if(n>=2&&angle>0&&angle<1)angle*=.48;
 }
 c.translate((hx-x)*scale,(hy-y)*scale);
 weapon(c,n,angle,blades[n][6]*s/.545);
 // Restore the gripping fingers in front of the handle.
 const radius=i?10:17;
 c.beginPath();c.arc(0,0,radius*scale,0,Math.PI*2);c.clip();
 c.drawImage(sprite,hx+sourceX-radius,hy+sourceY-radius,radius*2,radius*2,-radius*scale,-radius*scale,radius*scale*2,radius*scale*2);
 c.restore();
}

const enemyFeet=[[141,269],[434,269],[719,269],[986,269],[138,578],[432,575],[725,584],[987,585],[135,890],[418,890],[705,893],[970,892],[146,1196],[438,1199],[716,1203],[1015,1202]];
function beast(c,kind,frame,scale=1){
 const row=['faerie','miner','caster','boss'].indexOf(kind),i=row*4+frame;
 const [x,y]=enemyFeet[i],[ox,oy]=beastOrigins[i];
 c.save();const k=[.56,.65,.51,.88][row]*scale;
 c.scale(k,k);c.drawImage(beasts[i],ox-x,oy-y);c.restore();
}
