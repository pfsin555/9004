from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True)
    tab=browser.new_page(viewport={"width":1024,"height":576})
    errors=[]
    tab.on("pageerror",lambda e: errors.append(str(e)))
    html=Path('9004.html').read_text(encoding='utf8')
    html=html.replace('master=ctx.createGain()', 'window.output=master=ctx.createGain()')
    start=html.index('  // Main 60fps loop')
    end=html.index('})();',start)
    html=html[:start]+"""
    window.test={swingPose,player,resetRun,enterRoom,mode,styles,render,gear,
       get enemies(){return rooms[roomIndex].enemies},get time(){return time},
       get frames(){return awakening},get over(){return stageCleared},
       step(){update(1/60)}};
    buildStage1Rooms();renderMinimap();
    """+html[end:]
    tab.route('https://game.test/',lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=html))
    tab.goto('https://game.test/')
    tab.click('#btn-start')
    tab.evaluate("""()=>{
      const T=test,p=T.player;
      window.tick=(n=1)=>{for(let i=0;i<n;i++)T.step()};
      window.tap=code=>{for(const event of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(event,{code}))};
      window.clean=()=>{T.resetRun(); T.enemies.splice(0);};
    }""")
    assert tab.evaluate("techniques.naturalWidth>0 && SFX.unlock().state==='running'")
    energy=tab.evaluate("""async()=>{
      const c=SFX.unlock(),meter=c.createAnalyser(),wave=new Float32Array(2048);
      // Observe the actual post-mute signal without adding another speaker path.
      window.output.connect(meter);
      SFX.swing(2,true,.13);
      await new Promise(resolve=>setTimeout(resolve,85));
      meter.getFloatTimeDomainData(wave);
      return Math.max(...wave.map(Math.abs));
    }""")
    assert 0<energy<1,energy
    for n,count in enumerate([5,4,2,3]):
        tab.evaluate('clean()')
        tab.keyboard.press('i')
        tab.locator('#rack button').nth(n).click()
        tab.keyboard.press('Escape')
        result=tab.evaluate("""()=>{
          let starts=[],prev=0,p=test.player,angles=new Set();
          for(let i=0;i<180;i++){
            tap('KeyX');tick();
            if(p.comboStep!==prev&&p.comboStep)starts.push([p.comboStep,i]);
            if(p.comboStep===1){
              const pose=test.swingPose();
              if(pose)angles.add(pose.angle);
              test.render();
            }
            prev=p.comboStep;
          }
          return [test.mode(),test.styles[test.mode()].lock,starts,angles.size]
        }""")
        print(result)
        mode,minimum,starts,angles=result
        assert angles>=6
        assert mode==n and [v[0] for v in starts[:count]]==list(range(1,count+1))
        assert all((b[1]-a[1])/60>=minimum-1e-6 for a,b in zip(starts,starts[1:]))
    air=tab.evaluate("""()=>{
      clean();let p=test.player;
      tap('KeyC');tick(8);tap('KeyX');tick();
      let consumed=p.airUsed;tick(23);
      tap('KeyC');tick(3);
      for(let j=0;j<15;j++){tap('KeyX');tap('KeyA');tick()}
      let air=[consumed,p.z,p.airUsed,p.state,p.mp];
      tick(60);return [...air,p.z,p.airUsed]
    }""")
    print('air',air)
    assert air[0] and air[1]>0 and air[2:] == [True,'jump',300,0,False]
    for boss in (False,True):
        peak=tab.evaluate("""boss=>{
          test.resetRun();if(boss)test.enterRoom(3);
          const e=test.enemies[boss?0:1];
          test.enemies.splice(0,test.enemies.length,e);e.x=330;e.y=440;
          test.player.x=240;test.player.y=440;
          e.aiCd=10;tick(94);tap('KeyZ');let peak=0;
          for(let i=0;i<69;i++){tick();peak=Math.max(peak,e.z);if(i===13)test.render()}
          return [peak,e.z]
        }""",boss)
        print('upper',boss,peak)
        assert peak[0]>(68 if boss else 160) and peak[1]==0
        if not boss:tab.screenshot(path='previews/launcher.png')
    tab.evaluate("test.resetRun();tick(96);tap('KeyQ');tick(139);test.render()")
    tab.screenshot(path='previews/swords.png')
    tab.evaluate('tick(94)')
    assert tab.evaluate("test.frames.strikes===12 && test.frames.finished && !test.frames.active && test.player.z===0")
    assert not errors,errors
    browser.close()
