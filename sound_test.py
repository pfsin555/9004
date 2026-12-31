from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, wave, sys

with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    html=Path('9004.html').read_text(encoding='utf8')
    assert 'createOscillator(' not in html and 'noiseBurst(' not in html
    source=html.split('const SFX=',1)[1].split('</script>',1)[0]
    page.evaluate("window.SFX="+source.replace("buffers.set(key,buffer);","buffers.set(key,buffer);window.bank=buffers;"))
    result=page.evaluate("""async()=>{
      let at=0,muted=false;
      const offline=new OfflineAudioContext(1,24000*14,24000);
      Object.defineProperty(offline,'currentTime',{get:()=>at});
      offline.resume=async()=>{}; // startRendering drives the offline clock.
      window.AudioContext=function(){return offline};
      const played=new Set(),create=offline.createBufferSource.bind(offline);
      offline.createBufferSource=()=>{
        const s=create(),start=s.start.bind(s);
        s.start=()=>{
          if(muted||!s.buffer)throw Error('bad playback');
          played.add(s.buffer);start(at);
        };
        return s;
      };
      SFX.unlock();
      if(bank.size!==24)throw Error('incomplete sample bank');
      for(const [key,buf] of bank){
        if(!buf.getChannelData(0).some(v=>Math.abs(v)>.1))throw Error(key);
      }
      SFX.toggleMute();muted=true;SFX.step();SFX.swing(1,false,.05);
      muted=false;SFX.toggleMute();
      for(let n=0;n<4;n++){
        SFX.swing(n,n===2,[.033,.05,.135,.063][n]);
        at+=[.033,.05,.135,.063][n];
        SFX.hit(n===3,n===2,n);
        at+=.72;

      }
      for(const [fn,d] of Object.entries({step:.28,jump:.4,dash:.42,heavySlash:.55,
        knifeThrow:.36,slash:.21,playerHurt:.48,explode:.88,shockwave:.78,
        bossWarn:1.48,awakenCutin:1.3,giantSwordSlam:1.54,pickup:.5,roomClear:.95})){
        SFX[fn]();at+=d;
      }
      const data=(await offline.startRendering()).getChannelData(0);
      let peak=0,pcm=new Int16Array(data.length);
      data.forEach((v,i)=>{peak=Math.max(peak,Math.abs(v));pcm[i]=v*32767});
      let raw='',bytes=new Uint8Array(pcm.buffer);
      for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
      return {count:played.size,peak,pcm:btoa(raw)};
    }""")
    pcm=base64.b64decode(result.pop('pcm'))
    print(result,errors)
    assert not errors and result['count']==24 and .1<result['peak']<1
    if len(sys.argv)>1:
        with wave.open(sys.argv[1],'wb') as out:
            out.setparams((1,2,24000,0,'NONE',''));out.writeframes(pcm)
    browser.close()
