  const impacts=[];
  function contact(e,heavy,crit){
    impacts.push({x:e.x,y:e.y-e.z-(e.isBoss?104:65),dir:Math.sign(e.x-player.x)||1,heavy,crit,age:0});
  }
  // Black-backed additive atlas. Inset the cells to avoid edge sampling.
  function effectTile(i,x,y,w,h=w){
    const side=techniques.naturalWidth/4;
    if(!side)return;
    ctx.imageSmoothingEnabled=false;
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(techniques,(i%4)*side+3,(i>>2)*side+3,side-6,side-6,x-w/2,y-h/2,w,h);
  }
  function sparks(){
    for(const f of impacts){
      const p=Math.min(1,f.age/.23),size=(f.crit?170:f.heavy?134:94)*(.68+.72*Math.sqrt(p));
      ctx.save();ctx.translate(f.x-camX,f.y);ctx.scale(f.dir,1);
      ctx.globalAlpha=(1-p)**1.6;
      effectTile(f.crit||f.heavy?11:10,0,0,size);
      ctx.restore();
    }
  }
  function bladeTrail(s,p){
    const reach=s.reach||128,cold=s.color===metal[2]||s.type==='upper';
    if(s.type==='thrust'){
      effectTile(cold?9:8,reach*(.35+.18*p),0,reach,Math.min(124,reach*.77));
      return;
    }
    const frame=Math.min(3,Math.floor(p*6)),lift=s.type==='upper';
    if(lift)ctx.scale(1,-1);
    ctx.translate(reach*.31,(p-.4)*52);
    for(let j=0;j<(s.type==='cross'?2:1);j++){
      ctx.save();
      if(j)ctx.scale(1,-1);
      ctx.rotate((p-.36)*.96+(s.type==='down'?.45:j?.49:0));
      effectTile((cold?0:4)+frame,0,0,reach*1.36,Math.min(254,reach*1.6));
      ctx.restore();
    }
  }
