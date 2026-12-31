// Ring of twelve swords. Player movement, contact events and trails share one timeline.
const slashPeriod=.133, ringStart=.56, finishAt=ringStart+12*slashPeriod;
const unit=x=>Math.max(0,Math.min(1,x));
function startAwakening(label){
  Object.assign(player,{awaken:0,state:'awaken',frame:FRAME.AWAKEN,vx:0,vy:0,vz:0,invuln:3.35,
    comboQueued:false,comboStep:0,activeHitbox:null,startup:0,swing:null,buffer:null});
  player.cds.awaken=SKILL_META.awaken.cd;
  const x=Math.max(camX+446,Math.min(camX+W-446,player.x+player.facing*230));
  const y=433;
  const blades=Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6;
    return {x:x+Math.cos(a)*407,y:y+Math.sin(a)*128,a};
  });
  awakening={active:true,phase:'cutin',timer:0,blades,x,y,origin:player.x,originY:player.y,
    facing:player.facing,strikes:0,finished:false,paths:[]};
  input.pushFeed(label||'覺醒・十二劍輪',true);
  SFX.awakenCutin();triggerShake(5,.18);
}
function ringTarget(e,a){
 return e.kind!=='dummy'&&e.hp>0&&Math.hypot((e.x-a.x)/442,(e.y-a.y)/155)<=1;
}
function updateAwakening(dt){
  const a=awakening;
  a.timer+=dt;
  if(a.phase==='cutin'){
    if(a.timer>=.82){a.phase='ring';a.timer=0;SFX.shockwave()}
    return;
  }
  const t=a.timer;
  if(t<finishAt){
    for(const e of rooms[roomIndex].enemies){
      if(!ringTarget(e,a))continue;
      e.x+=(a.x-e.x)*Math.min(1,dt*3.8);
      e.y=onPath(roomIndex,e.x,e.y+(a.y-e.y)*Math.min(1,dt*4));
      e.vx=e.vy=0;e.state='hurt';e.stateTimer=.2;e.superArmor=false;
    }
  }
  if(t<ringStart){
    const enter=unit((t-.31)/.25);
    player.x=a.origin+(a.blades[0].x-a.origin)*enter;
    player.y=onPath(roomIndex,player.x,a.originY+(a.y-a.originY)*enter);
    if(enter>0){player.frame=FRAME.DASH;player.facing=1;player.z=65*Math.sin(enter*Math.PI);player.vz=0;}
    return;
  }
  const elapsed=t-ringStart;
  const step=Math.min(11,Math.floor(elapsed/slashPeriod)),p=unit(elapsed/slashPeriod-step);
  if(t<finishAt){
    a.phase='rush';
    const from=a.blades[step*5%12],to=a.blades[(step+1)*5%12];
    const f=unit((p-.05)*1.27);
    player.x=from.x+(to.x-from.x)*f;
    player.y=onPath(roomIndex,player.x,from.y+(to.y-from.y)*f);
    player.z=24+Math.sin(f*Math.PI)*48;
    player.vz=0;player.facing=to.x>from.x?1:-1;
    player.frame=[FRAME.ATK1,FRAME.THROW,FRAME.ATK2][step%3];
    if(a.strikes<=step&&p>=.38){
      a.strikes++;
      a.paths.push({from,to,born:t});
      SFX.slash(1+step*.045);triggerShake(3,.055);
      for(const e of rooms[roomIndex].enemies)if(ringTarget(e,a))hitEnemy(e,32,0,155,false,true);
    }
    return;
  }
  const end=t-finishAt;
  a.phase='finish';
  player.facing=a.facing;
  player.x=a.x+407-(407+a.facing*50)*unit(end/.21);
  player.y=onPath(roomIndex,player.x,a.y);
  player.z=0;player.vz=0;
  player.frame=end<.21?FRAME.ATK3:FRAME.UPPER;
  if(end>=.21&&!a.finished){
    a.finished=true;SFX.giantSwordSlam();triggerShake(11,.22);
    for(const e of rooms[roomIndex].enemies)if(ringTarget(e,a))hitEnemy(e,254,200*a.facing,900,true,true,true);
    spawnParticles(a.x,a.y,60,'#ffda70',40,530);
    shockwaves.push({x:a.x,y:a.y,r:20,maxR:426,color:'#ffcc63',life:.44,maxLife:.44});
  }
  if(end>.21){
    const k=unit((end-.21)/.58);
    player.z=4*k*(1-k)*128;player.vz=0;
    player.x=a.x+a.facing*(112*k-50);
  }
  if(end>=.79){
    a.active=false;player.z=0;player.vz=0;player.invuln=.32;
    player.state='idle';player.frame=FRAME.IDLE;player.attackPhase=null;
  }
}
function drawRing(front){
 const a=awakening;
 if(!a.active||a.phase==='cutin')return;
 const t=a.timer,finish=t-finishAt,fade=1-unit((finish-.25)/.5);
 ctx.save();ctx.translate(-camX,0);
 if(!front){
   ctx.fillStyle='rgba(12,6,29,'+(.58*fade)+')';ctx.fillRect(camX,0,W,H);
   ctx.save();ctx.translate(a.x,a.y);ctx.scale(1,.316);
   ctx.globalAlpha=fade*unit(t*6);ctx.strokeStyle='#ffcf80';ctx.shadowColor='#ff9821';ctx.shadowBlur=9;
   for(const radius of [351,387,407]){
     ctx.beginPath();ctx.lineWidth=radius===387?5:2;ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
   }
   ctx.rotate(t*.4);
   for(let i=0;i<60;i++){ctx.rotate(Math.PI/30);ctx.fillStyle='#ffda80';ctx.fillRect(359,-2,i%5?13:25,4)}
   ctx.restore();
   if(t<1)Art.drawTeorittaSprite(ctx,a.x-335,a.y-204,1.04,time,unit((1-t)*3));
 }
 a.blades.forEach((b,i)=>{
   if((b.y>a.y)!==front)return;
   const land=unit((t-.02*(i%6))/.37);
   const lift=unit((finish-.12)/.46);
   ctx.save();ctx.globalAlpha=fade*unit(land*4);
   ctx.translate(b.x,b.y-(1-land)**2*440-lift*lift*580);
   ctx.shadowColor='#ff9e32';ctx.shadowBlur=14;
   weapon(ctx,4,Math.PI/2+Math.cos(b.a)*.26,135+18*Math.sin(b.a),true);
   ctx.restore();
 });
 if(front){
   ctx.globalCompositeOperation='lighter';
   for(const path of a.paths){
     const age=t-path.born;if(age>.38)continue;
     const {from,to}=path;
     ctx.save();ctx.translate(from.x,from.y-92);
     const dx=to.x-from.x,dy=to.y-from.y;
     ctx.rotate(Math.atan2(dy,dx));const len=Math.hypot(dx,dy);
     ctx.globalAlpha=unit(1-age/.38);
     ctx.shadowColor='#ff9624';ctx.shadowBlur=15;
     polygon(ctx,'M0 0 L'+len*.55+' -8 L'+len+' 0 L'+len*.45+' 8Z','#ff7b23',null);
     ctx.fillStyle='#fff9db';ctx.fillRect(0,-1.8,len,3.6);
     ctx.restore();
   }
   if(a.finished){
     const f=unit((finish-.21)/.53);
     ctx.globalAlpha=1-f;ctx.translate(a.x,a.y);ctx.scale(a.facing,1);
     ctx.shadowColor='#ff9a32';ctx.shadowBlur=22;
     polygon(ctx,'M-115 14 Q85 -68 130 -490 Q211 -128 -115 14Z','#ffaf3a',null);
     polygon(ctx,'M-135 20 Q125 -90 130 -490 Q153 -94 -135 20Z','#fff6d3',null);
   }
 }
 ctx.restore();
}
