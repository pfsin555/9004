const archive=document.querySelector('#archive');
const dossiers=[
 [
 ['賽羅・佛魯巴茲','9004 隊　／　近戰','以短刃連擊與飛刀牽制異形。紅披風下的制服與臂上繃帶，是他在礦坑裡最醒目的標記。','X 武器連段　 Z 挑空　 Shift 後跳',0],
 ['泰奧莉塔','契約女神　／　劍陣','賽羅的契約女神。召喚十二柄聖劍封鎖戰場，讓賽羅在陣內穿梭連斬，以升空一擊收尾。','覺醒蓄滿後按 Q。先靠近敵群，再朝敵人施放。',1],
 ['萊諾・莫爾切特','冒險者　／　懲罰勇者','以懲罰勇者身分活動。關於他的身分，隊伍另有一份封存紀錄。','',null,'魔王現象帕克・普卡寄生在冒險者萊諾・莫爾切特體內，以萊諾的身分行動。']
 ],
 [
 ['十五號','再生型　／　首領','形似蛞蝓，能適應環境並修復傷口。因長期休眠且常在邊境出沒，直到突襲要塞才受到重視。','持續攻擊能阻止再生。遠距離時沿上下方向避開酸液。','boss'],
 ['二十一號・亞巴頓','アバドン　／　指揮官','外形為壯年男性，統領魔王現象。'],
 ['二十三號・阿妮絲','アニス　／　黑冠','外貌如貴婦，能操控冷氣，效忠亞巴頓。'],
 ['三十號・布賈姆','ブージャム　／　血液操控','對人類文化深感興趣，能操縱血液。'],
 ['五十九號・斯普利坎','スプリガン　／　寄生','本體比老鼠還小，擅長偽裝成人類。宿主瀕死時仍可脫離求生。'],
 ['帕克・普卡','パック・プーカ　／　寄生','熱衷於獵殺同族，背叛了魔王陣營。','',null,'以懲罰勇者萊諾的身分行動。'],
 ['恩普莎','エンプサ　／　監視者','魔王現象個體，其任務紀錄涉及後續劇情。','',null,'曾負責監視被俘的賽羅。']
 ],
 [
 ['弗阿','フーア　／　高機動','由青蛙異形化而成，身高接近成人，擅長迅速接近目標。','仰身後向前撲擊。用挑空斬打斷。','faerie'],
 ['巨魔','トロール　／　重裝','猿形的大型雙足異形，硬皮宛如重甲。','舉拳時不容易擊退。離開紅圈，等落拳後反擊。','miner'],
 ['巴格斯特','バーグェスト　／　巨獸','體型足以與大象相比的狼形四足異形。'],
 ['博吉','ボギー　／　小型獸','巴格斯特的近緣小型異形。'],
 ['博加特','ボガート　／　捕獲','外形近似蜘蛛或蜈蚣，擁有硬殼與利牙，能用黏液困住獵物。'],
 ['諾卡','ノッカー　／　礦物侵蝕','由人類異形化而成。紫色礦晶從肩背和四肢破體而出。','斜向接近躲過礦晶，貼身後連擊。','caster']
 ]
];
let selection;
const tabs=document.querySelector('#tabs'),entries=document.querySelector('#entries'),pageInfo=document.querySelector('#page-info');
function openPage(group,n){
 selection=dossiers[group][n];
 const [name,tag,bio,hint,art,spoiler]=selection;
 [...tabs.children].forEach((b,i)=>b.classList.toggle('selected',i===group));
 entries.replaceChildren();
 dossiers[group].forEach(([label],i)=>{
  const b=document.createElement('button');b.textContent=label;b.classList.toggle('selected',i===n);
  b.onclick=()=>openPage(group,i);entries.append(b);
 });
 pageInfo.innerHTML='<small>'+tag+'</small><h2>'+name+'</h2><p>'+bio+'</p>'+
 (hint?'<aside>'+hint+'</aside>':'<aside>本關未登場　／　文字紀錄</aside>')+
 (spoiler?'<details><summary>封存紀錄（含劇透）</summary>'+spoiler+'</details>':'');
}
['人物','魔王現象','異形'].forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name+'　'+dossiers[i].length;b.onclick=()=>openPage(i,0);tabs.append(b);
});
document.querySelector('#codex-btn').onclick=()=>{archive.showModal();openPage(0,0)};
document.querySelector('#back-title').onclick=()=>archive.close();
const artCtx=document.querySelector('#plate').getContext('2d');
function drawEntry(t){
 const c=artCtx,art=selection[4];
 c.clearRect(0,0,430,470);c.save();
 if(typeof art==='number')c.drawImage(pair,art*836,0,836,941,8,0,414,466);
 else if(art){
  c.translate(198,360);
  beast(c,art,[0,0,1,0,2,2,3,0][Math.floor(t/200)%8],{faerie:2,miner:1.6,caster:2,boss:1.03}[art]);
 }else{
  c.translate(215,230);c.strokeStyle='#ab8653';c.lineWidth=2;
  for(let n=0;n<8;n++){c.rotate(Math.PI/16);c.strokeRect(-96,-96,192,192)}
  c.textAlign='center';c.font='bold 50px serif';c.fillStyle='#e1c18b';c.fillText('卷 宗',0,16);
 }
 c.restore();
}
