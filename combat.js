// First strike interval, lateral reach, and per-hit timing are in seconds / world pixels.
// Each step is [pose, trail, damage, duration, windup, forward velocity, launch, knockback].
const styles=[
 {name:'短刀',note:'近身五連刺',reach:99,width:42,lock:.15,pitch:1.42,
  moves:[[7,'thrust',38,.16,.033,132,0,38],[11,'cross',38,.16,.035,130,60,45],[9,'arc',46,.18,.04,145,95,50],[7,'thrust',49,.17,.04,125,130,45],[10,'upper',78,.26,.06,170,360,245]]},
 {name:'長劍',note:'四段交叉斬',reach:144,width:57,lock:.21,pitch:1.04,
  moves:[[7,'thrust',56,.22,.05,98,0,76],[10,'upper',61,.23,.06,105,180,72],[11,'cross',74,.26,.065,112,140,86],[8,'down',109,.34,.088,168,290,270]]},
 {name:'大劍',note:'橫掃與破甲重劈',reach:169,width:81,lock:.37,pitch:.68,
  moves:[[9,'arc',134,.43,.135,80,200,98],[8,'down',176,.54,.18,135,385,340]]},
 {name:'長槍',note:'遠距直刺與突進',reach:229,width:34,lock:.25,pitch:1.18,
  moves:[[7,'thrust',70,.27,.063,64,0,90],[11,'thrust',75,.27,.06,70,80,102],[7,'thrust',112,.39,.10,258,180,400]]}
];
function mode(){return gear.worn[0]===null ? gear.training : Math.floor(gear.worn[0]/3)}
function resetCombat(){
 Object.assign(player,{lock:0,airUsed:false,swing:null,startup:0,activeHitbox:null,comboStep:0,comboQueued:false,buffer:null,attackStyle:null,attackPhase:null});
}
function available(){
 return !player.lock && !(player.z>0 && player.airUsed) && !awakening.active && !stageCleared &&
 !['hurt','backstep','skill_flurry'].includes(player.state);
}
function startNormalAttack(act){
 if(player.state==='attack'){
   if(player.comboStep && player.z<=0 && player.comboStep<styles[player.attackStyle].moves.length)player.comboQueued=true;
   return;
 }
 if(!available())return;
 const n=mode();
 if(player.z>0){
   player.airUsed=true;
   const dive=act.downHeld;
   player.vz=dive?-760:Math.max(player.vz,65);
   beginStrike(0,[dive?9:8,dive?'down':n===3?'thrust':'arc',dive?99:78,.31,.05,dive?260:100,dive?0:230,180],dive?'俯衝墜斬':'飛空斬');
 }else if(player.state==='dash'){
   beginStrike(0,[n===2?8:7,n===2?'down':'thrust',n===2?142:94,.36,.07,430,215,268],'疾進強襲');
 }else execComboStep(1);
}
function execComboStep(step){
 const style=styles[mode()];
 beginStrike(step,style.moves[step-1],style.name+'　'+step+' / '+style.moves.length);
}
function beginStrike(step,move,label){
 const [pose,type,dmg,dur,windup,velocity,launch,kb]=move;
 const n=mode(),style=styles[n],heavy=n===2||step===style.moves.length||!step;
 const duration=Math.max(dur,style.lock);
 player.hitIds.clear();
 Object.assign(player,{state:'attack',comboStep:step,comboQueued:false,frame:pose,stateTimer:duration,
  swingDuration:duration,windup,startup:windup,lock:style.lock,attackStyle:n,attackPhase:type,vx:player.facing*velocity,
  activeHitbox:{rx:style.reach,ry:style.width,dmg,kb,launch,heavy,breakArmor:n===2&&step===2,
    until:duration-windup-(n===2?.165:.118)},swing:{type,heavy,n}});
 SFX.swing(n,heavy,windup);
 input.pushFeed(label,heavy);
}
function strikeContact(){
 const {type,n,heavy}=player.swing;
 const style=styles[n],life=heavy?.19:.135;

 slashes.push({x:player.x+player.facing*20,y:player.y,z:player.z+76,facing:player.facing,
    type,life,maxLife:life,color:metal[n+1],reach:style.reach});
 player.swing=null;
 addAfterimage();
}
function chooseWeapon(n){
 if(weaponLocked())return;
 gear.training=n;
 gear.worn[0]=gear.items.find(it=>it.id===n*3)?.id??null;
 syncWeapon();saveGear();renderBag();
}
function weaponLocked(){
 return !stageCleared && (player.z>0||player.lock>0||['attack','skill','skill_flurry','awaken'].includes(player.state));
}

// Signed phase: -1 at windup, 0 at contact, 1 at rest. Freeze during hit stop.
function swingPose(){
 if(player.state==='skill_flurry'){
   const u=((.48-player.stateTimer)/.075)%1;
   return {i:6,angle:(player.flurryHits%2?1:-1)*(.83*Math.sin((u-.5)*Math.PI)),shift:3};
 }
 if(!(player.state==='attack'||(player.state==='skill'&&player.activeHitbox?.launcher)))return null;
 const {windup,swingDuration,stateTimer,attackPhase:type,attackStyle:n}=player;
 const delta=swingDuration-stateTimer-windup;
 const t=Math.min(1,delta/(delta<0?windup:swingDuration-windup));
 const thrust=type==='thrust',up=type==='upper',down=type==='down';
 const ease=x=>x*x*(3-2*x);
 const ready=[.75,.52,.44,.29][n];
 const [back,contact,finish]=thrust?[.26,-.06,.02]:
    up?[.87,-.23,-1.45]:down?[-1.96,-.34,.55]:[-1.12,-.12,.63];
 const follow=n===2?.43:thrust?.24:.34;
 const angle=t<0?back+(contact-back)*(1+t)**2:
   t<follow?contact+(finish-contact)*(1-(1-t/follow)**3):
   finish+(ready-finish)*ease((t-follow)/(1-follow));
 const i=t<-.29?(down?11:up?8:5):t>.79?5:
    t<.09?6:up?9:down?7:thrust?6:player.frame-1;
 const shift=(n===3?13:n===2?9:6)*(t<0?2*(1+t)**2-1:Math.cos(t*Math.PI*.5));
 return {i,angle,shift};
}
