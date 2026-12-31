const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
const sets=['striker','fauna'];
const files=['rooms','roads','pair','arms','breath','abyss','techniques',...sets.flatMap(set=>Array.from({length:16},(_,i)=>set+'/frames/frame-'+String(i).padStart(2,'0')))];
const origins=sets.map(set=>JSON.parse(read('art/'+set+'/animation.json')).frames.map(f=>f.sheet_origin));
const urls=files.map(f=>'data:image/png;base64,'+fs.readFileSync('art/'+f+'.png').toString('base64'));
const sounds={};
for(const file of fs.readdirSync('audio').filter(f=>f.endsWith('.wav')).sort()){
  const wav=fs.readFileSync('audio/'+file);
  if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,16)!=='WAVEfmt '||
     wav.readUInt32LE(16)!==16||wav.readUInt16LE(20)!==1||wav.readUInt16LE(22)!==1||
     wav.readUInt32LE(24)!==32000||wav.readUInt16LE(34)!==16||wav.toString('ascii',36,40)!=='data'||
     wav.readUInt32LE(40)!==wav.length-44||wav.length%2)throw Error('Expected 32k mono PCM16: '+file);
  sounds[file.slice(0,-4)]=wav.toString('base64');
}
let game=read('game.template.html');
for(const f of ['sound.js','sprites.js','codex.js','gear.js','theme.css','effects.js','terrain.js','combat.js','awakening.js'])game=game.replace('/* '+f+' */',()=>read(f));
game=game.replace('/* SOUND */ {}',JSON.stringify(sounds));
game=game.replace('/* ORIGINS */ []',JSON.stringify(origins)).replace('/* ASSETS */ []',JSON.stringify(urls));
for(const s of game.matchAll(/<script>([^]*?)<\/script>/g))new Function(s[1]);
fs.writeFileSync('9004.html',game);
