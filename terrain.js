// Shared piecewise walkable edges for scenery, actors and drops.
const lanes=[
 [[0,330,560],[340,330,560],[580,330,485],[800,330,485],[985,330,560],[1200,404,560],[1340,404,560],[1600,330,560]],
 [[0,330,560],[230,330,560],[406,386,486],[700,386,486],[860,335,545],[1050,335,545],[1240,382,485],[1360,382,485],[1530,330,560],[1600,330,560]],
 [[0,330,560],[245,330,560],[465,423,560],[590,423,560],[790,330,482],[930,330,464],[1120,410,560],[1230,410,560],[1460,330,560],[1600,330,560]],
 [[0,374,508],[230,374,508],[490,330,560],[1120,330,560],[1370,374,508],[1600,374,508]]
];
function bounds(room,x){
 const pts=lanes[room];
 const i=pts.findIndex((p,k)=>k && p[0]>=Math.min(1600,x));
 const a=pts[i-1],b=pts[i],u=(Math.max(0,x)-a[0])/(b[0]-a[0]);
 return [a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2])];
}
function onPath(room,x,y){
 const [top,bot]=bounds(room,x);
 return Math.max(top,Math.min(y,bot));
}
function landscape(c,r,cam,t){
 c.save();c.translate(-cam,0);
 const hue=['#bd8357','#8e6648','#7743ef','#ff6016'][r];
 const cuts=[2,316,630,943];
 c.drawImage(abyss,0,cuts[r],1254,305,cam*.35,310,1490,410);
 const voidFill=c.createLinearGradient(0,310,0,720);
 voidFill.addColorStop(0,'#07081544');voidFill.addColorStop(.5,'#09071025');voidFill.addColorStop(1,'#080711ce');
 c.fillStyle=voidFill;c.fillRect(0,310,1600,410);
 const points=lanes[r],edge=new Path2D();
 for(const [x,y] of points)edge.lineTo(x,y-20);
 for(const [x,,y] of [...points].reverse())edge.lineTo(x,y+27);
 edge.closePath();
 c.save();c.translate(0,29);c.clip(edge);
 c.drawImage(paving,0,cuts[r],1254,308,0,310,1600,280);
 c.fillStyle='#120d1cb8';c.fill(edge);
 c.strokeStyle='#0d0b11';c.lineWidth=7;c.stroke(edge);c.restore();
 c.save();c.clip(edge);
 c.drawImage(paving,0,cuts[r],1254,308,0,310,1600,280);
 const shade=c.createLinearGradient(0,310,0,595);
 shade.addColorStop(0,'#2113239c');shade.addColorStop(.45,'#110b1c32');shade.addColorStop(1,'#170e20a1');
 c.fillStyle=shade;c.fillRect(0,310,1600,285);c.restore();
 c.lineWidth=3;c.strokeStyle=hue+'ae';c.stroke(edge);
 for(let x=28;x<1600;x+=46){
  const [a,b]=bounds(r,x);
  if(r===1&&x%138===28){
    for(const y of [a-22,b+31]){
      c.fillStyle='#21131a';c.fillRect(x-7,y-19,14,40);c.fillStyle='#866046';c.fillRect(x-5,y-18,4,36);
      c.fillStyle='#c19a6b';c.fillRect(x-7,y-19,14,5);
    }
  }
 }
 c.restore();
}
