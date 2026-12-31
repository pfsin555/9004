  const bag = document.querySelector('#bag');
  const slots = ['武器','護甲','飾品'];
  const types = ['武器','鎧甲','指環'];
  const affixes = ['傷害','減傷','暴擊率'];
  const rarity = ['普通','稀有','英雄','史詩'];
  const colors = ['#f7eee3','#66caff','#d499ff','#ffb94d'];
  const sets = ['斥候','霜鋼','魔晶','獄炎'];
  const saveKey = '9004.equipment.v1';
  let drops=[], collected=[], storageOK=true;
  let gear={training:0,items:[], worn:[null,null,null]};
  // Each slot has four unique designs. Duplicate finds strengthen that design.
  try {
    const data=JSON.parse(localStorage.getItem(saveKey));
    if(data && Array.isArray(data.items) && data.items.length<=12 &&
      data.items.every((v,i)=>v && Number.isInteger(v.id) && v.id>=0 && v.id<12 &&
        data.items.findIndex(o=>o.id===v.id)===i && Number.isInteger(v.lv) && v.lv>=0 && v.lv<=5) &&
      Array.isArray(data.worn) && data.worn.length===3 &&
      data.worn.every((id,s)=>id===null || (id%3===s && data.items.some(v=>v.id===id))))gear={...data,training:[0,1,2,3].includes(data.training)?data.training:0};
  } catch {storageOK=false}
  function saveGear(){
    try {localStorage.setItem(saveKey,JSON.stringify(gear));storageOK=true}
    catch {storageOK=false}
  }
  function itemName(id){const n=Math.floor(id/3);return sets[n]+(id%3?types[id%3]:styles[n].name)}
  function power(it){return it ? [5,11,18,27][Math.floor(it.id/3)]+it.lv : 0}
  function bonus(s){return power(gear.items.find(it=>it.id===gear.worn[s]))}
  function tier(s){return gear.worn[s]===null?0:1+Math.floor(gear.worn[s]/3)}
  function preview(w=mode()){
    const c=document.querySelector('#fitting').getContext('2d');
    c.clearRect(0,0,510,680);c.save();c.translate(202,530);
    fighter(c,0,w===3?1.04:1.44,w);c.restore();
    const style=styles[w];
    document.querySelector('#weapon-info').textContent=style.note+'　最短間隔 '+Math.round(style.lock*1000)+' ms';
  }
  function syncWeapon(){
    document.querySelector('.char-weapon').textContent=gear.worn[0]===null?'制式'+styles[mode()].name:itemName(gear.worn[0]);
  }
  syncWeapon();
  function dropGear(e){
    const guaranteed=totalKills===1 || e.isBoss || !rooms[roomIndex].enemies.some(m=>m.kind!=='dummy'&&m.hp>0);
    if(!guaranteed && Math.random()>.38)return;
    const roll=Math.random()+roomIndex*.08;
    const tier=e.isBoss?3:roll>1.08?3:roll>.86?2:roll>.52?1:0;
    const id=tier*3+(totalKills===1?0:Math.floor(Math.random()*3));
    drops.push({id,x:Math.max(75,Math.min(1525,e.x)),y:onPath(roomIndex,e.x,e.y),born:time});
  }
  function collect(all){
    if(!drops.length)return;
    const before=drops.length;
    drops=drops.filter(d=>{
      if(!all && (time-d.born<.36 || Math.abs(player.x-d.x)>85 || Math.abs(player.y-d.y)>52))return true;
      const found=gear.items.find(v=>v.id===d.id);
      if(found)found.lv=Math.min(5,found.lv+1);
      else gear.items.push({id:d.id,lv:0});
      collected.push(d.id);
      input.pushFeed('取得 '+itemName(d.id)+(found?' +'+found.lv:'')+'　[I]',true);
      spawnParticles(d.x,d.y,22,colors[Math.floor(d.id/3)],10,120);
      return false;
    });
    if(before!==drops.length){saveGear();SFX.pickup()}
  }
  function drawDrops(){
    ctx.save();
    ctx.textAlign='center';ctx.font='bold 14px sans-serif';
    for(const d of drops){
      const x=d.x-camX,y=d.y-16-Math.sin((time-d.born)*5)*4;
      const c=colors[Math.floor(d.id/3)];
      const beam=ctx.createLinearGradient(x,y-80,x,y);
      beam.addColorStop(0,c+'00');beam.addColorStop(1,c+'ae');
      ctx.fillStyle=beam;ctx.fillRect(x-6,y-80,12,86);
      ctx.fillStyle='#100d18dc';ctx.fillRect(x-39,y-43,78,21);
      ctx.fillStyle=c;ctx.fillText(itemName(d.id),x,y-27);
      ctx.strokeStyle=c;ctx.lineWidth=2;ctx.strokeRect(x-13,y-13,26,26);
      ctx.fillStyle='#1b1125';ctx.fillRect(x-12,y-12,24,24);
      ctx.fillStyle=c;ctx.fillText(['⚔','盾','◈'][d.id%3],x,y+5);
    }
    ctx.restore();
  }
  function renderBag(){
    const rack=document.querySelector('#rack');
    rack.replaceChildren();
    styles.forEach((style,n)=>{
      const b=document.createElement('button');
      b.className='hud-btn';b.textContent=style.name;
      b.classList.toggle('current',mode()===n);b.disabled=weaponLocked();
      b.onclick=()=>chooseWeapon(n);b.onmouseenter=()=>preview(n);b.onmouseleave=()=>preview();rack.append(b);
    });
    preview();
    document.querySelector('#stats').textContent='傷害 +'+bonus(0)+'%　　 減傷 '+bonus(1)+'%　　 暴擊率 '+(24+bonus(2))+'%';
    const worn=document.querySelector('#worn'),items=document.querySelector('#items');
    worn.replaceChildren();items.replaceChildren();
    function tile(it,equipped,s){
      const btn=document.createElement('button');
      btn.className='tile';
      if(!it){btn.disabled=true;btn.textContent=s===0?'制式'+styles[mode()].name:slots[s]+'　未裝備';return btn}
      const tier=Math.floor(it.id/3),diff=power(it)-bonus(s);
      btn.style.color=colors[tier];
      btn.textContent=rarity[tier]+'　'+slots[s]+'\n'+itemName(it.id)+(it.lv?' +'+it.lv:'')+'\n'+affixes[s]+' +'+power(it)+'%\n'+(equipped?'卸下':'裝備　'+(diff>0?'+':'')+diff+'%');
      btn.onmouseenter=()=>{if(s===0)preview(tier)};
      btn.onmouseleave=()=>preview();
      btn.disabled=s===0&&weaponLocked();
      btn.onclick=()=>{
        if(!s)gear.training=tier;
        gear.worn[s]=equipped?null:it.id;
        syncWeapon();saveGear();renderBag();
      };
      return btn;
    }
    gear.worn.forEach((id,s)=>worn.append(tile(gear.items.find(v=>v.id===id),true,s)));
    for(const it of [...gear.items].sort((a,b)=>power(b)-power(a))){
      if(!gear.worn.includes(it.id))items.append(tile(it,false,it.id%3));
    }
    if(!items.children.length)items.textContent='背包目前是空的。擊倒敵人後靠近光柱即可拾取。';
    document.querySelector('#count').textContent='已收集 '+gear.items.length+' / 12';
    document.querySelector('#status').textContent=(weaponLocked()?'落地並收招後可切換武器。':'切換武器自動裝上同類收藏，未取得時使用制式武器。')+'護甲與指環僅加能力。'+(storageOK?'已自動保存在此瀏覽器。':'無法寫入本機，僅本次有效。');
  }
  function toggleBag(){
    if(!gameStarted || paused || (stageCleared && !clearModal.classList.contains('open')))return;
    if(bag.classList.toggle('open')){saveGear();renderBag()}
  }
  for(const id of ['btn-bag','clear-bag','close-bag'])document.getElementById(id).onclick=toggleBag;
  window.addEventListener('keydown',ev=>{
    if(ev.repeat)return;
    if(!gameStarted && !archive.open && ev.code==='Enter' && ev.target.tagName!=='BUTTON'){ev.preventDefault();document.getElementById('btn-start').click()}
    if(ev.code==='KeyI' || (ev.code==='Escape'&&bag.classList.contains('open')))toggleBag();
  });
