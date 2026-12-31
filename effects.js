  const impacts=[];
  function contact(e,heavy,crit){
    impacts.push({x:e.x,y:e.y-e.z-(e.isBoss?104:65),dir:Math.sign(e.x-player.x)||1,heavy,crit,age:0});
  }
  function sparks(){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const f of impacts){
      const p=f.age/.23;
      ctx.save();ctx.translate(f.x-camX,f.y);ctx.scale(f.dir,1);
      ctx.globalAlpha=Math.max(0,1-p);
      const flash=f.crit?'#ffc446':metal[mode()+1];
      ctx.shadowColor=flash;ctx.shadowBlur=8;
      for(let j=0;j<10;j++){
        ctx.save();ctx.rotate(Math.sin(j*21)*1.5+(j>7?Math.PI:0));
        const far=(f.heavy?110:72)*(.5+.5*Math.cos(j*5))*(.4+p);
        ctx.beginPath();ctx.moveTo(p*far,0);ctx.lineTo(far,-3);ctx.lineTo(far+28*(1-p),0);ctx.lineTo(far,2);
        ctx.fillStyle=j%2?flash:'#fff';ctx.fill();ctx.restore();
      }
      ctx.scale(1-p,1-p);ctx.rotate(-.55);
      polygon(ctx,'M-55 0L-7 -5L0 -49L5 -6L66 0L6 5L0 51L-6 6Z','#fff6d5',null);
      ctx.restore();
    }
    ctx.restore();
  }
  function bladeTrail(s,p){
    const tint=s.color;
    ctx.globalCompositeOperation='lighter';ctx.shadowColor=tint;ctx.shadowBlur=9;
    ctx.scale(s.reach?(s.reach-8)/(s.type==='thrust'?148:100):1.1,1);
    if(s.type==='thrust'){
      ctx.translate(30*p,0);
      polygon(ctx,'M-36 0L49 -7L125 0L49 6Z',tint,null);
      polygon(ctx,'M-20 0L60 -3L145 0L60 2Z','white',null);return;
    }
    if(s.type==='upper')ctx.scale(1,-1);
    for(let j=0;j<(s.type==='cross'?2:1);j++){
      ctx.save();if(j)ctx.scale(1,-1);
      ctx.rotate((p-.45)*1.25+(s.type==='down'?.38:0));
      polygon(ctx,'M-74 -75 Q94 -92 108 -5 Q109 55 0 96 Q107 30 85 -13 Q67 -62 -74 -75Z',tint,null);
      polygon(ctx,'M-45 -74 Q110 -78 107 0 Q105 55 7 93 Q163 5 56 -53Z','#fffbee',null);
      ctx.restore();
    }
  }
