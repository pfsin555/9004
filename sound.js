// Self-contained mono PCM16 cues. Build validates the WAV layout before packing.
const SFX=(()=>{
  const files=/* SOUND */ {};
  const swings=['knife','sword','greatsword','spear'];
  const strikes=['stab','slice','cleave','pierce'];
  let ctx,master,bus,muted=false,lastImpact=-1;
  const buffers=new Map();
  function unlock(){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return null;
      ctx=new AC({latencyHint:'interactive'});
      master=ctx.createGain();
      master.gain.value=muted?0:1;
      bus=ctx.createDynamicsCompressor();
      bus.threshold.value=-13;bus.knee.value=9;bus.ratio.value=6;
      bus.attack.value=.002;bus.release.value=.095;
      bus.connect(master).connect(ctx.destination);
      // Unpack synchronously on the first gesture so the first strike is audible offline.
      for(const [key,base64] of Object.entries(files)){
        const wav=atob(base64),count=(wav.length-44)/2;
        const buffer=ctx.createBuffer(1,count,32000),channel=buffer.getChannelData(0);
        for(let i=0,j=44;i<count;i++,j+=2){
          const sample=wav.charCodeAt(j)|(wav.charCodeAt(j+1)<<8);
          channel[i]=(sample<<16)/2147483648;
        }
        buffers.set(key,buffer);
      }
    }
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }
  function play(key,level=1,rate=1,vary=.045){
    if(muted||!unlock())return;
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=buffers.get(key);
    src.playbackRate.value=rate*(1+vary*(2*Math.random()-1));
    gain.gain.value=level;
    src.connect(gain).connect(bus);
    src.start();
  }
  return {
    unlock,
    toggleMute(){
      muted=!muted;
      if(master)master.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.004);
      return muted;
    },
    swing(n,heavy,windup){
      const speed=Math.max(.81,Math.min(1.25,[.034,.055,.14,.064][n]/windup));
      play(swings[n],heavy?.55:.41,speed);
    },
    hit(crit,heavy,n){
      if(muted||!unlock()||ctx.currentTime-lastImpact<.028)return;
      lastImpact=ctx.currentTime;
      play(strikes[n],heavy?.74:.9);
      if(heavy)play('heavy',.71);
      if(crit)play('critical',.82);
    },
    slash(pitch=1){play('flurry',.38,pitch)},
    heavySlash(){play('enemy',.42)},
    pickup(){play('loot',.49)},
    step(){play('step',.135,1,.1)},
    jump(){play('jump',.27)},
    dash(){play('dash',.36)},
    knifeThrow(){play('throw',.52)},
    explode(){play('explosion',.67)},
    shockwave(){play('quake',.8)},
    awakenCutin(){play('awaken',.8,1,0)},
    giantSwordSlam(){play('final',.98,1,0)},
    playerHurt(){play('hurt',.82)},
    roomClear(){play('clear',.65,1,0)},
    bossWarn(){play('warning',.52,1,0)}
  };
})();
