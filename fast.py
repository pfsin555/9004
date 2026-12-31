from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True)
 page=b.new_page(viewport={'width':1024,'height':576})
 page.set_default_timeout(5000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)) if len(errors)<3 else None)
 html=Path('9004.html').read_text(encoding='utf8').replace('  // Main 60fps loop','''  window.observe=()=>({player,time,roomIndex,enemies:rooms[roomIndex].enemies,stageCleared,totalKills,maxCombo,hitStop,awakening:awakening.active});
  // Main 60fps loop''')
 html=html.replace('update(dt); render();','for(let n=0;n<12;n++){if(window.bot)window.bot();update(1/60)}render();')
 page.route('https://game.test/',lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=html))
 page.goto('https://game.test/')
 page.click('#btn-start')
 page.evaluate("""mode=>{
 let down=new Set,now=0,previous=1000;
 window.report={rooms:[],hits:0,loss:0,revives:0,skills:{},mode};
 function play(){
  const {player:p,time:t,roomIndex:r,enemies,stageCleared,totalKills,maxCombo,hitStop,awakening}=observe();
  let out=report,keys=new Set;
  out.time=t;out.kills=totalKills;out.combo=maxCombo;out.hp=p.hp;
  if(previous>p.hp){out.hits++;out.loss+=previous-p.hp}
  if(previous<p.hp)out.revives++;
  previous=p.hp;
  if(!out.rooms[r])out.rooms.push([r+1,t,p.hp]);
  const mobs=enemies.filter(e=>e.kind!=='dummy'&&e.hp>0);
  const dist=e=>Math.hypot(e.x-p.x,(e.y-p.y)*1.5);
  const e=mobs.sort((a,b)=>dist(a)-dist(b))[0];
  let dx=(e?e.x:1585)-p.x,dy=(e?e.y:420)-p.y;
  let front=dx*p.facing,range=Math.abs(dx);
  if(!e||range>78||front<-12)keys.add(dx>0?'ArrowRight':'ArrowLeft');
  if(Math.abs(dy)>12)keys.add(dy>0?'ArrowDown':'ArrowUp');
  if(e && !awakening && hitStop<=0 && t>now && Math.abs(dy)<42){
    let action='';
    if(p.state==='attack'&&p.comboStep>0&&p.comboStep<5&&!p.comboQueued)action='X';
    if(['idle','walk','dash'].includes(p.state)&&front>=-12){
     const ready=k=>p.cds[k]<=0;
     if(mode!=='basic'&&p.awaken>=100&&ready('awaken')&&range<460&&(r===2||r===3))action='Q';
     else if(mode!=='basic'&&range<192&&ready('quake'))action='D';
     else if(mode!=='basic'&&range<395&&ready('knife'))action='A';
     else if(mode!=='basic'&&range<300&&ready('vortex'))action='F';
     else if(mode!=='basic'&&range<180&&range>105&&ready('flurry'))action='S';
     else if(range<97)action='X';
    }
    if(action){keys.add('Key'+action);now=t+.11;out.skills[action]=(out.skills[action]||0)+1}
  }
  for(const code of down)if(!keys.has(code))window.dispatchEvent(new KeyboardEvent('keyup',{code}));
  for(const code of keys)if(!down.has(code))window.dispatchEvent(new KeyboardEvent('keydown',{code}));
  down=keys;
  if(stageCleared)window.bot=null;
 }
 window.bot=play
 }""",sys.argv[1] if len(sys.argv)>1 else "skills")
 try:
  page.wait_for_selector('#clear-modal.open',timeout=35000)
  page.screenshot(path='previews/fast.png')
  assert page.evaluate('report.kills===17 && report.rooms.length===4')
 finally:
  print(page.evaluate('[report, observe().player.x,observe().player.state,observe().enemies.map(e=>[e.kind,e.x,e.y,e.hp])]'),errors)
  assert not errors
 b.close()

