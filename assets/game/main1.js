
/*
 «Курьер по дну» V4.0 — автономная аркада для «Вестника смены · 2026».
 Один файл, без внешних ресурсов. Интерфейс для газеты: window.CourierSea
   mount(container, options) — встроить в элемент страницы
       options: { onClose, seed, fullscreen:false, audio:{volume,muted,managed} }
   open() / close() / destroy()
   start({seed}) — запустить заезд (по умолчанию фиксированный маршрут газеты)
   pause() / resume() / suspend() / resumeLoop() — пауза при уходе со слайда
   setVolume(v) / setMuted(b) / getVolume() / isMuted()
   setLeaderboard(adapter) — адаптер общей таблицы {submit(entry), list(limit), rename(id,name)}
   getLeaderboard(limit)
   on('ready'|'open'|'start'|'gameover'|'record'|'close', fn)
 Игру можно не запускать автоматически: mount() показывает только стартовый слайд.
*/
(function(){
'use strict';
var VERSION='4.1.0', NS='cw2026sea.', BOARD_VER=4, ROUTE='vesnik2026';
var CFG={CEIL:520,STEP:1/120,G:820,VY_DOWN:520,V0:300,V1:95,VL:9000,LEN:26400,PLAYER_X:100,ITEM_GAP:46,MAX_PARTS:520,
  MAGNET_T:8,COFFEE_T:5,ROCKET_T:2.6,THRUST_DRAIN:0.35,
  O2:[26,36,48,62,78],THRUST:[1560,1760,1960,2160],VUP:[400,420,440,460],MAG:[30,48,66,88],
  TANK_O2:6,POCKET_O2:5,
  DMG:{rock:3,urchin:4,crab:3,coral:4,amphora:4,hull:5,moray:4,jelly:4,puffer:4,anchor:4,net:5}};
var TAU=Math.PI*2;

/* ================= helpers ================= */
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function lerp(a,b,t){return a+(b-a)*t;}
function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function rng32(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);n^=n>>>16;return (n>>>0)/4294967296;}
/* формат целых чисел: разряды через пробел, дробная часть не форматируется */
function fmt(n){n=Math.round(+n||0);var neg=n<0,s=String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');return (neg?'−':'')+s;}
function seedFromString(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* ================= хранилище (те же ключи, что у V2.1/V3) ================= */
var mem={};
var store={
  get:function(k,d){try{var v=window.localStorage.getItem(NS+k);if(v!==null)return JSON.parse(v);}catch(e){}return (k in mem)?mem[k]:d;},
  set:function(k,v){mem[k]=v;try{window.localStorage.setItem(NS+k,JSON.stringify(v));}catch(e){}}
};

/* ================= таблица «Лучшие пловцы» (версия 4) =================
   Правило: доставленный заказ выше незавершённого; затем дистанция; при равенстве — монеты.
   Старые записи V2.1 (очки) несопоставимы и в эту таблицу не переносятся. */
function cmpBoard(a,b){
  var da=!!a.delivered,db=!!b.delivered;
  if(da!==db) return da?-1:1;
  if((b.distance||0)!==(a.distance||0)) return (b.distance||0)-(a.distance||0);
  return (b.coins||0)-(a.coins||0);
}
function LocalBoard(key){this.key=key;}
LocalBoard.prototype.submit=function(e){
  var list=store.get(this.key,[]); if(!Array.isArray(list)) list=[];
  var r={id:'r'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36),name:e.name,distance:e.distance,
    delivered:!!e.delivered,coins:e.coins,date:e.date,track:e.track,gear:e.gear,version:e.version};
  var old=list.find(function(x){return x.name.trim().toLowerCase()===r.name.trim().toLowerCase();});
  if(old){if(cmpBoard(r,old)<0){r.id=old.id;list[list.indexOf(old)]=r;}else r=old;}else list.push(r);
  list.sort(cmpBoard); store.set(this.key,list);
  return Promise.resolve(r);
};
LocalBoard.prototype.rename=function(id,name){
  var list=store.get(this.key,[]),i; if(!Array.isArray(list)) list=[];
  for(i=0;i<list.length;i++) if(list[i].id===id){list[i].name=name;store.set(this.key,list);break;}
  return Promise.resolve();
};
LocalBoard.prototype.list=function(limit){var l=store.get(this.key,[]);if(!Array.isArray(l))l=[];return Promise.resolve(l.slice(0,limit||10));};
var localBoard=new LocalBoard('boardV'+BOARD_VER);
var extBoard=null;
var board={
  submit:function(e){ return extBoard?extBoard.submit(e):localBoard.submit(e); },
  list:function(limit){ return extBoard?extBoard.list(limit||10):localBoard.list(limit); },
  rename:function(id,name){
    if(extBoard&&extBoard.rename) return extBoard.rename(id,name);
    return localBoard.rename(id,name);
  }
};

var apiUrl='https://nbadrvpfplymwjjbylsh.supabase.co', apiKey='sb_publishable_G40DTQCUmQS1Dcs3Ro54sw_RPhh_lOS';
async function api(path,body,token){
 var r=await fetch(apiUrl+path,{signal:window.AbortSignal?.timeout?.(18000),method:body===undefined?'GET':'POST',headers:{apikey:apiKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 var t=await r.text(), d=t?JSON.parse(t):null; if(!r.ok){var e=new Error(d?.message||d?.msg||'HTTP '+r.status);e.code=d?.code;throw e;}return d;
}
var authPending;
async function session(){
 if(authPending)return authPending;
 authPending=(async()=>{var a=store.get('cloudSession',null);if(a&&a.expires_at>Date.now()/1000+60)return a;
 if(a?.refresh_token){a=await api('/auth/v1/token?grant_type=refresh_token',{refresh_token:a.refresh_token});}else{a=await api('/auth/v1/signup',{});}
 if(!a.access_token)throw new Error('Нет сессии');a.expires_at=a.expires_at||Date.now()/1000+a.expires_in;store.set('cloudSession',a);return a;})();
 try{return await authPending;}finally{authPending=null;}
}
function cloudRow(r){return {id:r.player_id,name:r.player_name,distance:r.distance,delivered:r.deliveries>0,coins:r.coins,date:new Date(r.updated_at).toLocaleDateString('ru-RU')};}
extBoard={list:async function(limit){return (await api('/rest/v1/leaderboard?select=player_id,player_name,distance,deliveries,coins,updated_at&order=deliveries.desc,distance.desc,coins.desc,updated_at.asc&limit='+limit)).map(cloudRow);},submit:async function(e){var a=await session();await api('/rest/v1/rpc/save_record',{p_name:e.name,p_distance:e.distance,p_deliveries:e.delivered?1:0,p_coins:e.coins},a.access_token);var rows=await api('/rest/v1/leaderboard?player_id=eq.'+a.user.id,a.access_token===null?{}:undefined,a.access_token);if(!rows.length)throw new Error('Результат не найден');return cloudRow(rows[0]);}};

function migrateBoard(){
  if(store.get('boardMig',0)===BOARD_VER) return;
  /* таблица V4 начинается пустой; накопленные монеты и улучшения не трогаем */
  if(!Array.isArray(store.get('boardV'+BOARD_VER,null))) store.set('boardV'+BOARD_VER,[]);
  store.set('boardMig',BOARD_VER);
}

/* ================= звук (Web Audio, процедурно) ================= */
var A={ctx:null,master:null,sfx:null,mus:null,noiseBuf:null,muted:!!store.get('mute',false),
  vol:clamp(typeof store.get('vol',0.7)==='number'?store.get('vol',0.7):0.7,0,1),next:0,step:0,thrG:null,thrF:null};
function audioInit(){
  if(A.ctx) return true;
  var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
  try{A.ctx=new AC();}catch(e){A.ctx=null;return false;}
  var c=A.ctx,i;
  A.master=c.createGain(); A.master.gain.value=A.muted?0:A.vol;
  var comp=c.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=6;
  A.master.connect(comp); comp.connect(c.destination);
  A.sfx=c.createGain(); A.sfx.gain.value=0.8; A.sfx.connect(A.master);
  var len=Math.floor(c.sampleRate*1.2),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
  for(i=0;i<len;i++) d[i]=Math.random()*2-1;
  A.noiseBuf=buf;
  var src=c.createBufferSource(); src.buffer=buf; src.loop=true;
  var bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=420; bp.Q.value=0.7;
  A.thrG=c.createGain(); A.thrG.gain.value=0;
  src.connect(bp); bp.connect(A.thrG); A.thrG.connect(A.sfx); src.start();
  A.thrF=bp;
  return true;
}
function audioUnlock(){ if(audioInit()&&A.ctx.state==='suspended'&&W.mode!=='pause'&&state.open){ try{A.ctx.resume();}catch(e){} } }
function applyMaster(){ if(A.master){ try{A.master.gain.setTargetAtTime(A.muted?0:A.vol,A.ctx.currentTime,0.02);}catch(e){} } updateSoundUI(); }
function setMuted(m){ A.muted=!!m; store.set('mute',A.muted); applyMaster(); }
function setVolume(v){ A.vol=clamp(+v||0,0,1); store.set('vol',A.vol); if(A.vol>0&&A.muted){A.muted=false;store.set('mute',false);} applyMaster(); }
function sfxOn(){ return A.ctx&&!A.muted&&A.ctx.state==='running'; }
function now(){ return A.ctx?A.ctx.currentTime:0; }
function tone(f,t0,dur,type,vol,o){
  if(!sfxOn()) return; var c=A.ctx; o=o||{};
  var osc=c.createOscillator(),g=c.createGain();
  osc.type=type||'sine'; osc.frequency.setValueAtTime(f,t0);
  if(o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(30,o.to),t0+dur);
  var a=o.a||0.006;
  g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(vol,t0+a); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  osc.connect(g); g.connect(o.dest||A.sfx); osc.start(t0); osc.stop(t0+dur+0.03);
}
function noiseHit(t0,dur,vol,type,freq,q,toFreq,dest){
  if(!sfxOn()) return; var c=A.ctx;
  var s=c.createBufferSource(); s.buffer=A.noiseBuf; s.loop=true;
  var f=c.createBiquadFilter(); f.type=type||'bandpass'; f.frequency.setValueAtTime(freq,t0);
  if(toFreq) f.frequency.exponentialRampToValueAtTime(toFreq,t0+dur);
  f.Q.value=q||1;
  var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(vol,t0+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  s.connect(f); f.connect(g); g.connect(dest||A.sfx); s.start(t0,Math.random()); s.stop(t0+dur+0.03);
}
var PENTA=[0,2,4,7,9,12,14,16,19,21,24];
function sfxCoin(streak){var n=PENTA[(streak||0)%PENTA.length],f=990*Math.pow(2,n/12),t=now();tone(f,t,0.05,'square',0.028);tone(f*1.5,t+0.035,0.09,'triangle',0.06);}
function sfxBubble(){var t=now();tone(300,t,0.22,'sine',0.14,{to:900});tone(450,t+0.08,0.2,'sine',0.1,{to:1300});}
function sfxBonus(){var t=now();[523,659,784,1047].forEach(function(f,i){tone(f,t+i*0.06,0.16,'triangle',0.12);});}
function sfxShield(){var t=now();tone(330,t,0.3,'sine',0.14,{to:990});tone(660,t+0.05,0.3,'triangle',0.08);}
function sfxShieldBreak(){var t=now();noiseHit(t,0.25,0.25,'highpass',1800,0.7,600);tone(700,t,0.22,'sawtooth',0.07,{to:160});}
function sfxLand(v){var t=now();noiseHit(t,0.16,Math.min(0.16,0.04+v*0.0002),'bandpass',700,0.7,300);}
function sfxHit(){var t=now();noiseHit(t,0.4,0.42,'lowpass',900,0.7,90);tone(180,t,0.4,'sawtooth',0.18,{to:45});}
function sfxSmash(){var t=now();noiseHit(t,0.18,0.22,'bandpass',1400,0.8,500);tone(520,t,0.12,'square',0.05,{to:260});}
function sfxEvent(){var t=now();[392,523,659,784,1047,1319,1568].forEach(function(f,i){tone(f,t+i*0.07,0.3,'sine',0.1);});}
function sfxRecord(){var t=now();[523,659,784,1047,1319,1568].forEach(function(f,i){tone(f,t+i*0.09,i===5?0.5:0.18,'triangle',0.13);});}
function sfxWin(){var t=now();[523,659,784,1047,784,1047,1319].forEach(function(f,i){tone(f,t+i*0.12,i===6?0.7:0.2,'triangle',0.13);});}
function sfxBeep(){var t=now();tone(880,t,0.08,'square',0.05);tone(660,t+0.1,0.1,'square',0.05);}
function sfxFirework(){var t=now();noiseHit(t,0.5,0.12,'lowpass',700,0.6,90);for(var i=0;i<5;i++)noiseHit(t+0.12+i*0.05+Math.random()*0.03,0.05,0.04,'highpass',5000,0.7);}
function sfxClick(){var t=now();tone(880,t,0.05,'triangle',0.06);}
/* ================= улучшения ================= */
var UP={
  aq:{name:'Акваланг',prices:[30,50,75,100],levels:[0,1,2,3,4],
    desc:function(a,b){return b==null?('Запас воздуха: '+CFG.O2[a]+' с'):('Запас воздуха: '+CFG.O2[a]+' → '+CFG.O2[b]+' с');}},
  jp:{name:'Реактивный ранец',prices:[25,45,65],levels:[0,1,2,3],
    desc:function(a,b){var f=['тяга слабая','тяга средняя','тяга сильная','тяга турбо'];return b==null?('Управляемость: '+f[a]):('Управляемость: '+f[a]+' → '+f[b]);}},
  mg:{name:'Магнит',prices:[20,35,50],levels:[0,1,2,3],
    desc:function(a,b){return b==null?('Радиус сбора: '+(CFG.MAG[a]/10)+' м'):('Радиус сбора: '+(CFG.MAG[a]/10)+' → '+(CFG.MAG[b]/10)+' м');}}
};
function gearOf(){
  return {aq:clamp(store.get('up_aq',0)|0,0,4),jp:clamp(store.get('up_jp',0)|0,0,3),mg:clamp(store.get('up_mg',0)|0,0,3)};
}
function runGear(){var g=W.g;return {o2:CFG.O2[g.aq],thrust:CFG.THRUST[g.jp],vup:CFG.VUP[g.jp],mag:CFG.MAG[g.mg],magT:CFG.MAGNET_T+g.mg*2};}

/* ================= мир: скорость, зоны, рельеф ================= */
function speedAt(x){return CFG.V0+CFG.V1*(1-Math.exp(-x/CFG.VL));}
function diffAt(x){return 1-Math.exp(-x/16000);}
function zoneAt(x){return clamp(Math.floor(x/4000),0,5);}
function groundAt(x){var a=CFG.LEN-1000,b=CFG.LEN-120;if(x<=a)return 0;if(x>=b)return CFG.CEIL+12;return (CFG.CEIL+12)*(x-a)/(b-a);}
var ZNAME=['Турецкий шельф','Коралловый сад','Амфорный склад','Тёмный каньон','Кладбище кораблей','Новогодняя отмель'];

var W={mode:'menu',p:{x:0,y:0,vy:0,px:0,py:0,onGround:true,ph:0,squash:0,landT:0,collectT:0,rot:0},
  t:0,speed:CFG.V0,thrust:false,rnd:rng32(1),seed:1,trackLabel:'',g:null,rg:null,o2:30,o2max:30,
  obstacles:[],items:[],parts:[],labels:[],fws:[],
  fx:{shield:false,magnet:0,coffee:0,rocket:0,invuln:0},
  st:{coins:0,streak:0,streakT:0,presses:0,holdT:0,wasThrust:false,hits:0},
  gen:null,graceX:0,cause:'',itemId:0,shake:0,flash:0,toastQ:'',zone:0,endT:0,result:null,lastEntryId:'',win:false,overT:0,

  bubAcc:0,thrAcc:0,sandAcc:0,beepT:0,breathT:0,flounderDone:false,flX:0,flY:200,fwAcc:0,shx:0,shy:0};

function resetWorld(seed){
  W.seed=seed>>>0; W.rnd=rng32(W.seed); W.g=gearOf(); W.rg=runGear();
  var p=W.p; p.x=0;p.y=0;p.vy=0;p.px=0;p.py=0;p.onGround=true;p.ph=0;p.squash=0;p.landT=0;p.collectT=0;p.rot=0;
  W.t=0; W.speed=CFG.V0; W.thrust=false; W.o2=W.rg.o2; W.o2max=W.rg.o2;
  W.obstacles.length=0; W.items.length=0; W.parts.length=0; W.labels.length=0; W.fws.length=0;
  var f=W.fx; f.shield=false;f.magnet=0;f.coffee=0;f.rocket=0;f.invuln=0;
  var s=W.st; s.coins=0;s.streak=0;s.streakT=0;s.presses=0;s.holdT=0;s.wasThrust=false;s.hits=0;
  W.gen=newGen(); W.graceX=0; W.cause=''; W.itemId=0; W.shake=0; W.flash=0; W.toastQ=''; W.zone=0; W.endT=0; W.result=null; W.win=false; W.overT=0;
  W.metGeorge=false;
  addItem('shield',1160,117);
  W.bubAcc=0; W.thrAcc=0; W.sandAcc=0; W.beepT=0; W.breathT=0; W.flounderDone=false; W.flX=0; W.fwAcc=0;
  var i,x;
  for(i=0;i<16;i++){x=320+i*CFG.ITEM_GAP;addItem('coin',x,110+Math.sin(x*0.012)*40);}
  for(i=0;i<18;i++){x=CFG.LEN-980+i*46;addItem('coin',x,groundAt(x)+46);}
  generate(CFG.V0*6);
}

/* ================= генератор трассы (детерминированный по seed) =================
   Между препятствиями всегда оставлен «коридор» высотой h. Центр коридора смещается
   не быстрее, чем курьер способен набрать высоту за время перехода. */
function newGen(){return{x:1500,c:150,prevEnd:300,prevC:150,n:0,bonusIndex:0,nextBonus:2600,nextO2:2200,nextPocket:5200,nextTop:1700,lastBonus:'',lastType:'',done:false};}
function generate(until){var g=W.gen,guard=0;while(!g.done&&g.x<until&&guard++<80) genStep();}
function addItem(t,x,y){W.items.push({t:t,x:x,y:y,id:W.itemId++,dead:false,pulled:false});}

var OB_W=[
 {rock:3,urchin:2.6,crab:2,anchor:1.2},
 {coral:3,jelly:2.6,rock:1.4,urchin:1.4,crab:1.2,net:1.2},
 {amphora:3,moray:2.2,anchor:2.2,jelly:1.4,crab:1.2,rock:1},
 {current:2.4,jelly:2.4,net:2.2,puffer:2.2,moray:1.4,rock:1.4,anchor:1.4},
 {hull:3,anchor:2.4,net:2,puffer:2.2,current:1.4,moray:1.4,jelly:1.4},
 {coral:1.4,jelly:2,crab:2.2,urchin:2,rock:2,amphora:1.4,anchor:1}
];
var UNLOCK={rock:0,urchin:500,crab:1200,anchor:1500,net:3000,coral:3600,jelly:4400,amphora:7600,moray:8300,puffer:12400,current:12700,hull:15900};

function genStep(){
  var g=W.gen,rnd=W.rnd,x0=g.x,v=speedAt(x0),d=diffAt(x0),h=lerp(176,124,d),band=h/2,i,o,x1,o2=null,tt=null,t,nextPrev,gapD,side,by;
  if(x0>CFG.LEN-1000){g.done=true;return;}
  if(x0<W.graceX){
    for(i=0;i<4;i++) addItem('coin',x0+i*CFG.ITEM_GAP*1.5,clamp(g.c+Math.sin(x0*0.01+i)*40,50,CFG.CEIL-50));
    g.x=x0+v*0.5; g.prevEnd=g.x; g.prevC=g.c; return;
  }
  if(W.graceX>0){ W.graceX=0; g.x=Math.max(g.x,W.p.x+v*1.4); x0=g.x; g.prevEnd=g.x-v*1.0; }
  var gapT=Math.max(0.3,(x0-g.prevEnd)/v),maxShift=Math.min(170*gapT,230);
  var lo=band+84,hi=CFG.CEIL-band-76;
  var c=clamp(g.prevC+(rnd()*2-1)*maxShift,lo,hi);
  if(rnd()<0.3) c=clamp(g.prevC+(rnd()<0.5?-1:1)*maxShift*rnd(),lo,hi);
  var cands=pickTypes(zoneAt(x0),x0);
  for(i=0;i<cands.length&&!o;i++) o=build(cands[i],x0,c,band,v,d);
  if(o){
    g.lastType=o.type;
    if(o.type!=='current'&&o.type!=='moray'&&d>0.12&&rnd()<0.1+0.32*d) o2=buildCombo(o,x0,c,band,v,d);
    x1=o.x1; if(o2){x1=Math.max(x1,o2.x1);W.obstacles.push(o2);}
    W.obstacles.push(o); g.n++;
  } else x1=x0+60;
  /* гарантированная верхняя опасность: у потолка нельзя пройти весь маршрут,
     коридор при этом остаётся свободным */
  if((!o||o.cls==='floor'||o.type==='current')&&x0>g.nextTop){
    for(i=0;i<4&&!tt;i++){
      t=rnd()<0.55?'anchor':'net';
      tt=build(t,x0+60+rnd()*120,c,band,v,d);
      if(tt&&tt.cls!=='top') tt=null;
    }
    if(tt){ tt.combo=true; W.obstacles.push(tt); x1=Math.max(x1,tt.x1); g.nextTop=x0+v*(2.4+rnd()*2.2)*(1-0.35*d); }
  }
  nextPrev=(o&&o.type==='current')?clamp(c+o.dir*150,lo,hi):c;
  placeItems(g.prevEnd,g.prevC,x0,x1,c,o&&!o2&&!tt?o:null);
  gapD=v*lerp(1.7,1.15,d)*(0.9+rnd()*0.4);
  /* баллон воздуха — рядом с коридором, чтобы его можно было взять без риска */
  if(x0>g.nextO2){
    side=rnd()<0.5?-1:1; by=clamp(c+side*(band*0.55),54,CFG.CEIL-54);
    addItem('tank',x1+gapD*0.62,by); g.nextO2=x0+2600+rnd()*900;
  }
  /* воздушный карман — крупнее и реже, требует подъёма выше коридора */
  if(x0>g.nextPocket&&gapD>360){
    addItem('pocket',x1+gapD*0.4,clamp(c+(rnd()<0.5?-1:1)*(band+26),70,CFG.CEIL-44));
    g.nextPocket=x0+5200+rnd()*1500;
  }
  // Keep the original four RNG draws per slot to preserve the obstacle layout.
  if(x0>g.nextBonus&&g.bonusIndex<4){
    rnd();
    var bt=['magnet','coffee','lamp','rocket'][g.bonusIndex++];
    var offset=(rnd()<.5?-1:1)*(26+rnd()*20);
    addItem(bt,x1+gapD*.3,clamp(c+offset,55,CFG.CEIL-55));
    g.nextBonus=x1+v*(13+rnd()*7);
  }
  g.prevEnd=x1; g.prevC=nextPrev; g.c=nextPrev; g.x=x1+gapD;
}
function pickTypes(z,x){
  var w=OB_W[z],pool=[],out=[],k,i,j,tot;
  for(k in w){ if(x>=UNLOCK[k]) pool.push([k,(k===W.gen.lastType?0.35:1)*w[k]*(['crab','urchin','jelly','moray','puffer'].includes(k)?1.15:1)]); }
  for(i=0;i<4&&pool.length;i++){
    tot=0; for(j=0;j<pool.length;j++) tot+=pool[j][1];
    var r=W.rnd()*tot; for(j=0;j<pool.length;j++){ r-=pool[j][1]; if(r<=0) break; }
    if(j>=pool.length) j=pool.length-1;
    out.push(pool[j][0]); pool.splice(j,1);
  }
  return out;
}

function build(type,x0,c,band,v,d){
  var r=W.rnd,lo=c-band-12,hi=c+band+12,o,w,H,up2,dn2,cu,cd,ab,y2,bot,rad,amp,ext,drift,freq,ph,peak,xw;
  switch(type){
    case 'rock': w=74+r()*60; H=56+r()*96; if(H>lo) return null;
      return {type:'rock',cls:'floor',x:x0,x1:x0+w,w:w,H:H,ph:r()*TAU,risk:{xa:x0+w*0.3,xb:x0+w*0.7,y:H+34}};
    case 'urchin': w=46; H=42+r()*16; if(H>lo) return null;
      return {type:'urchin',cls:'floor',x:x0,x1:x0+w,w:w,H:H,ph:r()*TAU,risk:{xa:x0+4,xb:x0+w-4,y:H+30}};
    case 'crab': w=52; H=38; if(H>lo) return null;
      return {type:'crab',cls:'floor',x:x0,x1:x0+w+110,w:w,H:H,ph:r()*TAU,walk:110,risk:null};
    case 'coral': w=50+r()*34; H=110+r()*150; if(H>lo) return null;
      return {type:'coral',cls:'floor',x:x0,x1:x0+w,w:w,H:H,ph:r()*TAU,risk:{xa:x0+w*0.2,xb:x0+w*0.8,y:H+34}};
    case 'amphora': w=84+r()*50; H=76+r()*90; if(H>lo) return null;
      return {type:'amphora',cls:'floor',x:x0,x1:x0+w,w:w,H:H,ph:r()*TAU,risk:{xa:x0+w*0.3,xb:x0+w*0.7,y:H+34}};
    case 'hull': w=190+r()*90; H=104+r()*80; if(H>lo) return null;
      return {type:'hull',cls:'floor',x:x0,x1:x0+w,w:w,H:H,ph:r()*TAU,risk:{xa:x0+w*0.25,xb:x0+w*0.75,y:H+36}};
    case 'moray':
      peak=lo-26; if(peak<90) return null;
      xw=x0+0.15*v;
      return {type:'moray',cls:'floor',x:x0,xw:xw,x1:xw+30,peak:peak*(0.7+0.3*r()),T:1.05,trig:false,done:false,act:false,t0:0,vt:v,hx:xw,hy:0,ph:r()*TAU,risk:{xa:x0,xb:x0+50,y:peak+44}};
    case 'jelly':
      rad=24; amp=26+r()*30; ext=rad+amp+6; drift=r()*40; freq=1.2+r()*0.9; ph=r()*TAU;
      up2=hi+ext; dn2=lo-ext; cu=(up2+ext<=CFG.CEIL-20); cd=(dn2-ext>=46);
      if(!cu&&!cd) return null;
      ab=cu&&(!cd||r()<0.55); y2=ab?up2:dn2;
      o={type:'jelly',cls:'mid',x:x0,x1:x0+rad*2+drift+(d>0.25&&r()<0.4?84:0),n:1,sp:84,y:y2,rad:rad,amp:amp,ext:ext,freq:freq,ph:ph,drift:drift,tRef:tAt2(x0),risk:null};
      if(o.x1-x0>rad*2+drift+40) o.n=2;
      if(ab){ if(y2+ext+28<=CFG.CEIL-24) o.risk={xa:x0,xb:x0+(o.n-1)*o.sp,y:y2+ext+28}; }
      else { if(y2-ext-28>=40) o.risk={xa:x0,xb:x0+(o.n-1)*o.sp,y:y2-ext-28}; }
      return o;
    case 'puffer':
      up2=hi+50; dn2=lo-50; cu=(up2+50<=CFG.CEIL-16); cd=(dn2-50>=40);
      if(!cu&&!cd) return null;
      ab=cu&&(!cd||r()<0.5); y2=ab?up2:dn2;
      return {type:'puffer',cls:'mid',x:x0,x1:x0+88,w:88,y:y2,ph:r()*TAU,infl:0,risk:null};
    case 'anchor':
      bot=hi+10; if(CFG.CEIL-bot<60) return null;
      return {type:'anchor',cls:'top',x:x0,x1:x0+52,w:52,bot:bot,ph:r()*TAU,risk:{xa:x0+4,xb:x0+48,y:bot-36}};
    case 'net':
      w=170+r()*110; bot=hi+10; if(CFG.CEIL-bot<70) return null;
      return {type:'net',cls:'top',x:x0,x1:x0+w,w:w,bot:bot,ph:r()*TAU,risk:{xa:x0+w*0.2,xb:x0+w*0.8,y:bot-38}};
    case 'current':
      if(c<210&&c>310) return null;
      return {type:'current',cls:'flow',x:x0,x1:x0+250+r()*120,w:0,dir:c<260?1:-1,ph:r()*TAU,risk:null};
  }
  return null;
}
/* время прохождения до точки x — нужно медузам для синхронизации дрейфа */
function tAt2(x){var Aa=CFG.V0+CFG.V1,B=CFG.V1;return (CFG.VL/Aa)*Math.log((Aa*Math.exp(x/CFG.VL)-B)/(Aa-B));}
function buildCombo(o,x0,c,band,v,d){
  var cands=pickTypes(zoneAt(x0),x0),k,t,o2;
  for(k=0;k<cands.length;k++){
    t=cands[k]; if(t===o.type||t==='current'||t==='moray') continue;
    o2=build(t,x0+(o.x1-x0)*(0.2+0.6*W.rnd()),c,band,v,d);
    if(o2&&o2.cls!==o.cls){ if(o2.type==='current') o2.w=o2.x1-o2.x; o2.combo=true; return o2; }
  }
  return null;
}
function placeItems(xa,ya,x0,x1,c,o){
  var rnd=W.rnd,L1=Math.max(1,x0-xa),total=L1+Math.max(0,x1-x0),n=Math.floor(total/CFG.ITEM_GAP);
  if(n<3) return;
  var r=rnd(),i,x,len,s0;
  function pathY(px){var t=clamp((px-xa)/L1,0,1);return clamp(lerp(ya,c,smooth(t)),44,CFG.CEIL-44);}
  len=Math.min(n,6+Math.floor(rnd()*9)); s0=Math.floor(rnd()*(n-len+1));
  if(o&&o.risk&&r<0.62){
    /* награда за риск: монеты над опасным препятствием */
    var rl=o.risk,span=rl.xb-rl.xa,cnt=Math.max(1,Math.min(3+Math.floor(rnd()*3),Math.floor(span/34)+1));
    for(i=0;i<cnt;i++) addItem('coin',lerp(rl.xa,rl.xb,cnt===1?0.5:i/(cnt-1)),rl.y);
    if(rnd()<0.5) len=Math.min(len,3);
  } else if(r<0.18) return;
  for(i=0;i<len;i++){ x=xa+(s0+i)*CFG.ITEM_GAP+CFG.ITEM_GAP/2; addItem('coin',x,pathY(x)); }
}

/* ================= физика и правила (фиксированный шаг) ================= */
function compact(a){var j=0;for(var i=0;i<a.length;i++){if(!a[i].dead)a[j++]=a[i];}a.length=j;}
function cRect(cx,cy,r,x,y,w,h){var nx=clamp(cx,x,x+w),ny=clamp(cy,y,y+h),dx=cx-nx,dy=cy-ny;return dx*dx+dy*dy<r*r;}
function cCir(ax,ay,ar,bx,by,br){var dx=ax-bx,dy=ay-by,rr=ar+br;return dx*dx+dy*dy<rr*rr;}
function currentAt(x){var o=W.obstacles;for(var i=0;i<o.length;i++){if(o[i].type==='current'&&x>=o[i].x&&x<=o[i].x1)return o[i].dir;}return 0;}

function step(dt){
  var p=W.p,fx=W.fx,rg=W.rg,i,it,o,ground,shore,thrust,acc,st=W.st,hx,hy,dx,dy,mr,pull,m,tg,hit,z;
  W.t+=dt;
  var sp=speedAt(p.x)*(fx.coffee>0?1.3:1)*(fx.rocket>0?1.5:1);
  W.speed+=(sp-W.speed)*(1-Math.exp(-dt*5));
  p.px=p.x; p.py=p.y; p.x+=W.speed*dt;
  ground=groundAt(p.x); shore=p.x>CFG.LEN-220;
  thrust=W.thrust&&!shore;
  acc=thrust?rg.thrust:-CFG.G;
  if(thrust&&p.y>CFG.CEIL-50) acc=-CFG.G+(rg.thrust+CFG.G)*clamp((CFG.CEIL-p.y)/50,0,1);
  acc+=currentAt(p.x)*650;
  p.vy+=acc*dt;
  if(p.vy>rg.vup) p.vy=rg.vup;
  if(p.vy<-CFG.VY_DOWN) p.vy=-CFG.VY_DOWN;
  p.y+=p.vy*dt;
  if(p.y>CFG.CEIL){ p.y=CFG.CEIL; if(p.vy>0) p.vy=0; }
  if(p.y<=ground){
    if(!p.onGround){ if(p.vy<-180){ sfxLand(-p.vy); sandBurst(p.x,ground,Math.min(12,4-p.vy/60)); } p.squash=Math.min(1,-p.vy/520); }
    p.y=ground; p.vy=0; p.onGround=true;
  } else p.onGround=false;

  /* кислород — единственный ресурс жизни; работающий ранец расходует его быстрее */
  if(!shore) W.o2-=dt*(thrust?1+CFG.THRUST_DRAIN:1);
  for(var k in fx){ if(typeof fx[k]==='number'&&fx[k]>0){ fx[k]-=dt; if(fx[k]<=0){ fx[k]=0; if(k==='rocket') W.toastQ='Буст закончился — берегите воздух'; } } }
  if(thrust){ st.holdT+=dt; if(!st.wasThrust) st.presses++; }
  st.wasThrust=thrust;
  if(st.streak>0){ st.streakT-=dt; if(st.streakT<=0) st.streak=0; }

  if(!W.metGeorge&&p.x>=12600){
    W.metGeorge=true;W.toastQ='Дело №120 · Георгий на двух линиях. Ещё шесть рук свободны!';
  }
  generate(p.x+1500);

  var items=W.items; hx=p.x; hy=p.y+24; mr=rg.mag+(fx.magnet>0?150:0); pull=fx.magnet>0||rg.mag>36;
  for(i=0;i<items.length;i++){
    it=items[i]; if(it.dead) continue;
    dx=it.x-hx; dy=it.y-hy;
    if(pull&&it.t==='coin'&&dx>-40&&dx<mr&&dx*dx+dy*dy<mr*mr){
      it.pulled=true; m=1-Math.exp(-dt*9); it.x-=dx*m; it.y-=dy*m; dx=it.x-hx; dy=it.y-hy;
    }
    if(dx*dx+dy*dy<(it.t==='pocket'?1936:1024)){ collect(it); it.dead=true; continue; }
    if(dx<-90) it.dead=true;
  }
  compact(items);

  var obs=W.obstacles;
  for(i=0;i<obs.length;i++){
    o=obs[i]; if(o.dead) continue;
    if(o.zapT&&W.t>=o.zapT){ zapFx(o); o.dead=true; continue; }
    if(o.type==='moray') updateMoray(o);
    else if(o.type==='puffer'){ tg=(o.x-p.x<250&&o.x-p.x>-60)?1:0; o.infl+=(tg-o.infl)*(1-Math.exp(-dt*6)); }
    if(o.x1<p.x-220){ o.dead=true; continue; }
    if(o.x>p.x+60) continue;
    hit=hitObstacle(o);
    if(hit){ hurt(o); if(W.mode!=='play'){ compact(obs); return; } }
  }
  compact(obs);

  z=zoneAt(p.x);
  if(z!==W.zone){ W.zone=z; showZone(ZNAME[z]); }
  if(W.o2<8){ W.beepT-=dt; if(W.beepT<=0){ sfxBeep(); W.beepT=W.o2<4?0.5:1; } }
  if(W.o2<=0){ W.o2=0; endRun('o2'); return; }
  if(p.x>=CFG.LEN){ winRun(); return; }
}
function o2Gain(v){
  W.o2=Math.min(W.o2max+8,W.o2+v);
  var e=$('cs-o2'); if(e){ e.classList.remove('cs-gain'); void e.offsetWidth; e.classList.add('cs-gain'); }
}
function collect(it){
  var fx=W.fx,st=W.st,p=W.p;
  switch(it.t){
    case 'coin':
      st.coins++; st.streak++; st.streakT=1.6; sfxCoin(st.streak); fxBurst(it.x,it.y,'coin'); p.collectT=0.12;
      var cp=$('cs-coinpill'); if(cp){ cp.classList.remove('cs-pop'); void cp.offsetWidth; cp.classList.add('cs-pop'); }
      break;
    case 'tank':
      o2Gain(CFG.TANK_O2); sfxBubble(); fxBurst(it.x,it.y,'bubble'); label('+'+CFG.TANK_O2+' с воздуха',p.x,p.y+74,'#8ff0ff');
      break;
    case 'pocket':
      o2Gain(CFG.POCKET_O2); sfxBubble(); fxBurst(it.x,it.y,'bubble'); label('Воздушный карман +'+CFG.POCKET_O2+' с',p.x,p.y+74,'#8ff0ff');
      break;
    case 'magnet': fx.magnet=W.rg.magT; sfxBonus(); fxBurst(it.x,it.y,'bonus'); label('Магнит',p.x,p.y+74,'#ff8a8a'); break;
    case 'shield': fx.shield=true; sfxShield(); fxBurst(it.x,it.y,'bonus'); label('Ставка на любовь · защита от удара',p.x,p.y+74,'#7fd8ff'); break;
    case 'coffee': fx.coffee=CFG.COFFEE_T; sfxBonus(); fxBurst(it.x,it.y,'bonus'); label('Кофе! Вперёд!',p.x,p.y+74,'#ffb347'); W.toastQ='Кофеман на линии! Скорость +30% на 5 с'; break;
    case 'rocket': startRocket(); break;
    case 'lamp': startLamp(); break;
  }
}
function updateMoray(o){
  var p=W.p;
  if(!o.trig){
    if(p.x>=o.xw-0.75*W.speed){ o.trig=true; o.t0=W.t; o.vt=W.speed; sandBurst(o.xw,0,8); }
    else if(p.x>o.xw+80) o.done=true;
    return;
  }
  if(o.done) return;
  var s=(W.t-o.t0)/o.T;
  if(s>=1){ o.done=true; o.act=false; return; }
  o.act=true; o.hx=o.xw-0.3*o.vt*s; o.hy=o.peak*4*s*(1-s);
}
function hitObstacle(o){
  var p=W.p,t=W.t,cx=p.x,y1=p.y+15,y2=p.y+32,r1=12,r2=11,i,gx,gy,w,H,rr;
  switch(o.type){
    case 'rock': w=o.w;H=o.H;
      return cRect(cx,y1,r1,o.x+8,0,w-16,H*0.55)||cRect(cx,y2,r2,o.x+8,0,w-16,H*0.55)||cRect(cx,y1,r1,o.x+w*0.25,H*0.55,w*0.5,H*0.45-6)||cRect(cx,y2,r2,o.x+w*0.25,H*0.55,w*0.5,H*0.45-6);
    case 'urchin': return cCir(cx,y1,r1,o.x+o.w/2,o.H*0.5,o.w*0.4)||cCir(cx,y2,r2,o.x+o.w/2,o.H*0.5,o.w*0.4);
    case 'crab': gx=o.x+o.w/2+(0.5+0.5*Math.sin(t*1.4+o.ph))*o.walk;
      return cRect(cx,y1,r1,gx-20,0,40,30)||cRect(cx,y2,r2,gx-20,0,40,30);
    case 'coral': w=o.w;H=o.H;
      return cRect(cx,y1,r1,o.x+w*0.28,0,w*0.44,H*0.6)||cRect(cx,y2,r2,o.x+w*0.28,0,w*0.44,H*0.6)||cRect(cx,y1,r1,o.x+2,H*0.6,w-4,H*0.4-6)||cRect(cx,y2,r2,o.x+2,H*0.6,w-4,H*0.4-6);
    case 'amphora': w=o.w;H=o.H;
      return cRect(cx,y1,r1,o.x+4,0,w-8,H*0.5)||cRect(cx,y2,r2,o.x+4,0,w-8,H*0.5)||cRect(cx,y1,r1,o.x+w*0.25,H*0.5,w*0.5,H*0.5-6)||cRect(cx,y2,r2,o.x+w*0.25,H*0.5,w*0.5,H*0.5-6);
    case 'hull': w=o.w;H=o.H;
      return cRect(cx,y1,r1,o.x+12,0,w-24,H*0.6)||cRect(cx,y2,r2,o.x+12,0,w-24,H*0.6)||cRect(cx,y1,r1,o.x+w*0.22,H*0.6,w*0.56,H*0.4-6)||cRect(cx,y2,r2,o.x+w*0.22,H*0.6,w*0.56,H*0.4-6);
    case 'moray': if(!o.act) return false;
      return cCir(cx,y1,r1,o.hx,o.hy,15)||cCir(cx,y2,r2,o.hx,o.hy,15)||cCir(cx,y1,r1,(o.xw+o.hx)/2,o.hy/2,11)||cCir(cx,y2,r2,(o.xw+o.hx)/2,o.hy/2,11);
    case 'jelly':
      for(i=0;i<o.n;i++){
        gx=o.x+o.rad+i*o.sp-o.drift*(t-o.tRef); gy=o.y+Math.sin(t*o.freq+o.ph+i)*o.amp;
        if(cCir(cx,y1,r1,gx,gy,o.rad-3)||cCir(cx,y2,r2,gx,gy,o.rad-3)||cRect(cx,y1,r1,gx-9,gy-54,18,50)||cRect(cx,y2,r2,gx-9,gy-54,18,50)) return true;
      }
      return false;
    case 'puffer': rr=20+22*o.infl-2;
      return cCir(cx,y1,r1,o.x+o.w/2,o.y,rr)||cCir(cx,y2,r2,o.x+o.w/2,o.y,rr);
    case 'anchor':
      return cRect(cx,y1,r1,o.x+o.w/2-4,o.bot+36,8,CFG.CEIL-o.bot-36)||cRect(cx,y2,r2,o.x+o.w/2-4,o.bot+36,8,CFG.CEIL-o.bot-36)||cCir(cx,y1,r1,o.x+o.w/2,o.bot+22,21)||cCir(cx,y2,r2,o.x+o.w/2,o.bot+22,21);
    case 'net':
      return cRect(cx,y1,r1,o.x,o.bot+4,o.w,CFG.CEIL-o.bot)||cRect(cx,y2,r2,o.x,o.bot+4,o.w,CFG.CEIL-o.bot);
  }
  return false;
}
/* один контакт — один урон. Ни один бонус, кроме короткой ракеты, не даёт неуязвимости. */
function hurt(o){
  var fx=W.fx,p=W.p,dmg;
  if(o.hit) return;
  if(fx.rocket>0){ o.hit=true; smash(o); return; }
  if(fx.invuln>0) return;
  o.hit=true;
  if(fx.shield){ fx.shield=false; fx.invuln=1.0; smash(o); sfxShieldBreak(); label('Сердце спасло!',p.x,p.y+74,'#7fd8ff'); return; }
  dmg=CFG.DMG[o.type]||4;
  W.o2-=dmg; fx.invuln=1.1; W.st.hits++; W.shake=11; W.flash=0.34; sfxHit();
  label('−'+dmg+' с воздуха',p.x,p.y+74,'#ff8a8a');
  var e=$('cs-o2'); if(e){ e.classList.remove('cs-hit'); void e.offsetWidth; e.classList.add('cs-hit'); }
  if(o.cls==='floor'){ p.vy=280; p.onGround=false; }
  else if(o.cls==='top'){ p.vy=Math.min(p.vy,-220); }
  else { p.vy=(p.y<o.y?-1:1)*220; }
  if(W.o2<=0){ W.o2=0; endRun('hit'); }
}
function smash(o){ o.dead=true; zapFx(o); sfxSmash(); W.shake=5; }
function zapFx(o){
  var x=(o.x+o.x1)/2,y=o.cls==='top'?o.bot+40:((o.type==='jelly'||o.type==='puffer')?o.y:(o.type==='moray'?20:o.H*0.6)),i,a,sp;
  for(i=0;i<14;i++){a=Math.random()*TAU;sp=60+Math.random()*190;P(x,y,Math.cos(a)*sp,Math.sin(a)*sp,80,0.45+Math.random()*0.3,1.6+Math.random()*2,'255,224,138',true,0);}
  P(x,y,0,0,0,0.35,10,'255,241,184',true,2);
}
function clearAhead(dist){
  var p=W.p.x,i,o,n=0;
  for(i=0;i<W.obstacles.length;i++){o=W.obstacles[i];if(!o.dead&&!o.zapT&&o.x>p-60&&o.x<p+dist)o.zapT=W.t+0.1+(n++)*0.05;}
}
function startRocket(){
  W.fx.rocket=CFG.ROCKET_T; W.graceX=W.p.x+W.speed*CFG.ROCKET_T*1.3+200;
  sfxBonus(); fxBurst(W.p.x,W.p.y+30,'bonus'); label('Реактивный буст!',W.p.x,W.p.y+74,'#ff9f43');
  W.toastQ='98 звонков за день! Включаем турборежим';
}
function startLamp(){
  clearAhead(760); W.flash=0.25;
  label('Баллада о Тамаре',W.p.x,W.p.y+74,'#ffe9a8'); W.toastQ='Баллада о Тамаре · стихи сметают преграды!'; sfxEvent();
}
function endRun(cause){
  if(W.mode!=='play') return;
  queueBest({distance:Math.min(CFG.LEN/10,Math.floor(W.p.x/10)),delivered:false,coins:W.st.coins}); W.mode='ending'; W.cause=cause; W.thrust=false; W.endT=0; W.p.rot=0; resetInput();
  showToast(cause==='o2'?'Кислород кончился — всплываем!':'Столкновение съело последний воздух');
  if(cause==='o2') sfxBubble(); else sfxHit();
}
function winRun(){
  queueBest({distance:CFG.LEN/10,delivered:true,coins:W.st.coins}); setMode('winning'); W.thrust=false; W.endT=0; W.win=true; W.fwAcc=0; resetInput(); sfxWin();
  hideToast(); $('cs-zone').classList.remove('cs-on');
}
function endingStep(dt){
  var p=W.p; W.endT+=dt; W.t+=dt;
  W.speed*=Math.exp(-dt*2.2); p.px=p.x; p.py=p.y; p.x+=W.speed*dt;
  p.vy+=(230-p.vy)*(1-Math.exp(-dt*3)); p.y+=p.vy*dt;
  if(p.y>CFG.CEIL){ p.y=CFG.CEIL; p.vy=0; }
  p.onGround=false; p.rot+=(0.35-p.rot)*(1-Math.exp(-dt*3));
  W.thrAcc+=dt*26;
  while(W.thrAcc>1){W.thrAcc-=1;P(p.x-10+Math.random()*20,p.y+10+Math.random()*30,-W.speed*0.3,40+Math.random()*80,-60,0.6+Math.random()*0.5,1.5+Math.random()*2.5,'210,240,255',false,0);}
  if(W.endT>1.5) finishRun(false);
}
function winningStep(dt){
  var p=W.p; W.endT+=dt; W.t+=dt;
  var target=CFG.LEN+70;
  W.speed+=((p.x<target?250:0)-W.speed)*(1-Math.exp(-dt*6));
  p.px=p.x; p.py=p.y; p.x+=W.speed*dt; p.y=groundAt(p.x); p.onGround=true;
  W.fwAcc+=dt;
  if(W.fwAcc>0.26&&W.endT<4.3){ W.fwAcc=0; firework(0.2+Math.random()*0.7,0.2+Math.random()*0.5); }
  if(W.endT>=4.5) finishRun(true);
}
function menuStep(dt){
  W.t+=dt; W.speed=150; W.p.px=W.p.x; W.p.x+=150*dt;
  if(W.p.x>2400) resetWorld(W.seed);
}

/* ================= частицы и мелкие эффекты ================= */
function P(x,y,vx,vy,g,life,s,c,add,kind){var ps=W.parts;if(ps.length>=CFG.MAX_PARTS)return;ps.push({x:x,y:y,vx:vx,vy:vy,g:g,life:life,ml:life,s:s,c:c,add:!!add,kind:kind||0,dead:false,rot:0});}
function sandBurst(x,y,n){for(var i=0;i<n;i++){var a=Math.PI*(0.15+Math.random()*0.7),sp=40+Math.random()*120;P(x+(Math.random()*12-6),y+1,Math.cos(a)*sp*0.9-W.speed*0.3,Math.sin(a)*sp,500,0.3+Math.random()*0.3,1.4+Math.random()*2,S(pal.sand2),false,1);}}
function fxBurst(x,y,k){
  var i,a,sp,c;
  for(i=0;i<(k==='bonus'?14:6);i++){
    a=Math.random()*TAU; sp=50+Math.random()*(k==='bonus'?200:110);
    c=k==='coin'?'255,214,110':(k==='bubble'?'170,240,255':'255,224,138');
    P(x,y,Math.cos(a)*sp,Math.sin(a)*sp,k==='bonus'?120:420,0.4+Math.random()*0.2,1.6+Math.random()*1.6,c,k==='bonus'||k==='bubble',k==='bubble'?0:1);
  }
  P(x,y,0,0,0,0.28,6,k==='bubble'?'200,250,255':'255,217,168',true,2);
}
function label(text,x,y,c){var l=W.labels;if(l.length>14)l.shift();l.push({x:x,y:y,text:text,c:c,life:1.2,ml:1.2});}
function firework(fx,fy){
  if(W.fws.length>6) return;
  var cols=['255,209,102','255,107,107','94,230,160','223,230,245','255,155,232','127,216,255'],c=cols[Math.floor(Math.random()*cols.length)];
  var f={x:fx*view.W,y:fy*SURF,t:0,c:c,sp:[]},i,a,sp;
  for(i=0;i<44;i++){a=Math.random()*TAU;sp=(30+Math.random()*90)*Math.min(1.4,WY/110+0.3);f.sp.push({vx:Math.cos(a)*sp,vy:Math.sin(a)*sp});}
  W.fws.push(f); sfxFirework();
}

/* ================= визуальное состояние ================= */
var VT=0;
function updateVisual(dt){
  VT+=dt;
  var p=W.p,i,q,ps=W.parts,play=W.mode==='play';
  if(play||W.mode==='winning'){ if(p.onGround) p.ph+=W.speed*dt/9; else p.ph+=dt*3; }
  else if(W.mode==='menu') p.ph+=dt*13;
  if(p.squash>0) p.squash=Math.max(0,p.squash-dt*5);
  if(p.landT>0) p.landT-=dt;
  if(p.collectT>0) p.collectT-=dt;
  if(play&&p.onGround){
    W.sandAcc+=dt*16;
    while(W.sandAcc>1){W.sandAcc-=1;P(p.x-8+Math.random()*8,p.y+1,-W.speed*(0.2+Math.random()*0.3),30+Math.random()*90,600,0.25+Math.random()*0.25,1.2+Math.random()*2,S(pal.sand2),false,1);}
  }
  if(play&&W.thrust){
    W.thrAcc+=dt*46;
    while(W.thrAcc>1){W.thrAcc-=1;P(p.x-16+Math.random()*6,p.y+4+Math.random()*3,-W.speed*0.2+(Math.random()*40-20),-50-Math.random()*110,-80,0.4+Math.random()*0.4,1.6+Math.random()*2.6,'215,242,255',false,0);}
  }
  /* выдох курьера: редкие пузырьки из маски */
  if(play){
    W.breathT-=dt;
    if(W.breathT<=0){ W.breathT=W.o2<8?0.35:0.9; for(i=0;i<2;i++) P(p.x+8+Math.random()*4,p.y+40,-W.speed*0.1,30+Math.random()*40,-50,0.9+Math.random()*0.6,1.4+Math.random()*1.8,'220,245,255',false,0); }
  }
  if(play||W.mode==='menu'){
    W.bubAcc+=dt*(W.mode==='menu'?3:5);
    while(W.bubAcc>1){W.bubAcc-=1;P(p.x-80+Math.random()*(view.W+120),groundAt(p.x)+2,-W.speed*0.25,30+Math.random()*50,-40,1.6+Math.random()*1.6,1.2+Math.random()*2.4,'215,240,255',false,0);}
  }
  if(play&&!W.flounderDone&&p.x>5200){
    if(W.flX===0){ W.flX=p.x+view.W*0.9; W.flY=200+Math.random()*160; }
    W.flX-=150*dt;
    if(W.flX<p.x-200){ W.flounderDone=true; W.toastQ='В меню: мороженая камбала. Вкус — на любителя'; }
  }
  for(i=0;i<ps.length;i++){
    q=ps[i]; q.life-=dt; if(q.life<=0){q.dead=true;continue;}
    q.vy-=q.g*dt; q.x+=q.vx*dt; q.y+=q.vy*dt;
    if(q.kind===2) q.s+=dt*70;
  }
  compact(ps);
  var ls=W.labels; for(i=0;i<ls.length;i++){ls[i].life-=dt;ls[i].y+=42*dt;}
  while(ls.length&&ls[0].life<=0) ls.shift();
  var fw=W.fws; for(i=0;i<fw.length;i++){fw[i].t+=dt;if(fw[i].t>1.4)fw[i].dead=true;}
  while(fw.length&&fw[0].dead) fw.shift();
  W.shake*=Math.exp(-dt*9); if(W.flash>0) W.flash=Math.max(0,W.flash-dt*2.4);
}

/* ================= рендер ================= */
var root,canvas,ctx;
var view={w:0,h:0,scale:1,W:0,H:0,dpr:1,fogEnd:400};
var SURF=90,WY=610,stars=[],GC=['#ff6b6b','#ffd166','#5ee6a0','#7fd8ff','#ff9be8'];
var ZPAL=[
 {top:[46,190,196],bot:[8,74,104],sand:[226,196,138],sand2:[150,116,78],ray:0.5,dark:0},
 {top:[36,160,200],bot:[8,58,110],sand:[222,190,150],sand2:[140,110,90],ray:0.42,dark:0},
 {top:[28,120,190],bot:[6,42,92],sand:[196,180,150],sand2:[110,98,90],ray:0.32,dark:0.1},
 {top:[14,70,130],bot:[2,14,40],sand:[110,118,130],sand2:[58,64,80],ray:0.1,dark:1},
 {top:[26,130,140],bot:[4,38,48],sand:[150,160,140],sand2:[80,92,84],ray:0.22,dark:0.25},
 {top:[70,196,226],bot:[12,70,120],sand:[230,232,236],sand2:[150,170,190],ray:0.5,dark:0}
];
var pal={top:[0,0,0],bot:[0,0,0],sand:[0,0,0],sand2:[0,0,0],ray:0.4,dark:0};
function S(c){return Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2]);}
function mix3(o,a,b,k){o[0]=a[0]+(b[0]-a[0])*k;o[1]=a[1]+(b[1]-a[1])*k;o[2]=a[2]+(b[2]-a[2])*k;}
function updatePalette(){
  var z=zoneAt(W.p.x),a=ZPAL[z],b=ZPAL[Math.min(5,z+1)],k=smooth((W.p.x-z*4000-3200)/800);
  mix3(pal.top,a.top,b.top,k); mix3(pal.bot,a.bot,b.bot,k); mix3(pal.sand,a.sand,b.sand,k); mix3(pal.sand2,a.sand2,b.sand2,k);
  pal.ray=lerp(a.ray,b.ray,k); pal.dark=lerp(a.dark,b.dark,k);
  pal.topS='rgb('+S(pal.top)+')'; pal.botS='rgb('+S(pal.bot)+')';
  pal.midS='rgb('+S([lerp(pal.top[0],pal.bot[0],0.7),lerp(pal.top[1],pal.bot[1],0.7),lerp(pal.top[2],pal.bot[2],0.7)])+')';
  pal.sandS='rgb('+S(pal.sand)+')'; pal.sand2S='rgb('+S(pal.sand2)+')';
  pal.rockS='rgb('+S([pal.sand2[0]*0.55,pal.sand2[1]*0.6,pal.sand2[2]*0.72])+')';
  pal.far='rgba('+S([pal.bot[0]*0.55,pal.bot[1]*0.6,pal.bot[2]*0.75])+',0.62)';
  pal.dune='rgb('+S([lerp(pal.sand2[0],pal.bot[0],0.55),lerp(pal.sand2[1],pal.bot[1],0.55),lerp(pal.sand2[2],pal.bot[2],0.55)])+')';
  pal.lip='rgb('+S([pal.sand2[0]*0.6,pal.sand2[1]*0.6,pal.sand2[2]*0.7])+')';
  pal.deep='rgb('+S([pal.sand2[0]*0.28,pal.sand2[1]*0.3,pal.sand2[2]*0.42])+')';
}

function resize(){
  var r=root.getBoundingClientRect(),sw=Math.max(1,Math.round(r.width)),sh=Math.max(1,Math.round(r.height));
  view.dpr=Math.min(window.devicePixelRatio||1,2);
  var portrait=sh>sw*1.05;
  /* в портрете показываем не меньше 560 условных единиц по ширине — иначе не хватает времени на реакцию */
  var minW=portrait?560:600;
  /* под HUD оставлена полоса неба, чтобы он не заслонял воду и препятствия */
  var hudH=sh<430?104:158;
  var skyPx=clamp(sh*(portrait?0.26:0.13),40,portrait?300:120);
  skyPx=Math.max(skyPx,Math.min(hudH,sh*(portrait?0.24:0.3)));
  var scale=Math.max(0.3,Math.min(sw/minW,(sh-skyPx-18)/CFG.CEIL));
  view.scale=scale;
  view.W=sw/scale; view.H=sh/scale; SURF=skyPx/scale; WY=SURF+CFG.CEIL;
  view.w=Math.round(sw*view.dpr); view.h=Math.round(sh*view.dpr);
  if(canvas.width!==view.w) canvas.width=view.w;
  if(canvas.height!==view.h) canvas.height=view.h;
  view.fogEnd=view.W-CFG.PLAYER_X-6;
  stars.length=0;
  var n=Math.round(clamp(view.W*WY/2600,40,150)),i;
  for(i=0;i<n;i++) stars.push({x:hash(i*3+11),y:Math.pow(hash(i*3+12),1.4),s:0.7+hash(i*3+13)*1.5,f:0.6+hash(i*3+14)*2.2,p:hash(i*3+15)*TAU});
}
function sx(x){return x-W.p.x+CFG.PLAYER_X;}
function up(x){ctx.save();ctx.translate(sx(x),WY);ctx.scale(1,-1);}
function circ(x,y,r,f){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=f;ctx.fill();}
function rrp(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();}
function frr(x,y,w,h,r,f){rrp(x,y,w,h,r);ctx.fillStyle=f;ctx.fill();}
function glow(x,y,r,rgb,a){var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}

function render(){
  var k=view.dpr*view.scale;
  ctx.setTransform(k,0,0,k,0,0);
  ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  updatePalette();
  if(W.mode==='winning'||(W.mode==='over'&&W.win)){if(A.thrG&&A.ctx)A.thrG.gain.setTargetAtTime(0,A.ctx.currentTime,0.05);drawVictoryScene();return;}
  drawSky(); winterSky(); drawWater(); drawSurface(); winterIce(); drawFar(); drawMid(); drawDunes(); drawGround(); drawDecor(); winterFloor(); drawShore();
  W.shx=0; W.shy=0;
  if(W.shake>0.05){ W.shx=(Math.random()*2-1)*W.shake; W.shy=(Math.random()*2-1)*W.shake; }
  drawWorld();
  drawFront(); drawSnow(); drawVignette();
  ctx.setTransform(k,0,0,k,0,0);
  if(W.flash>0){ ctx.globalAlpha=Math.min(1,W.flash); ctx.fillStyle='#fff'; ctx.fillRect(0,0,view.W,view.H); ctx.globalAlpha=1; }
  if(A.thrG&&A.ctx){
    var tg=(W.mode==='play'&&W.thrust&&!A.muted)?0.09:0;
    A.thrG.gain.setTargetAtTime(tg,A.ctx.currentTime,0.05);
    A.thrF.frequency.setTargetAtTime(380+clamp(-W.p.vy,-400,600)*0.4,A.ctx.currentTime,0.08);
  }
}

/* Winter scenery: render-only, deterministic, no gameplay state changes. */
function winterSky(){
  var p=clamp(W.p.x/CFG.LEN,0,1), w=view.W, h=SURF;
  ctx.save(); ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  var n=Math.min(90,Math.max(18,Math.round(w*h/4200*(1+p*2))));
  for(var i=0;i<n;i++){
    var x=((hash(i*113+9)*(w+40)-VT*(5+hash(i*17)*12))%(w+40)+(w+40))%(w+40)-20;
    var y=(hash(i*71+4)*h+VT*(7+hash(i*31)*13))%h;
    ctx.globalAlpha=.35+hash(i*43)*.5;circ(x,y,.7+hash(i*19)*1.5,'#eaf7ff');
  }
  ctx.restore();
}
function winterIce(){
  var cell=420, px=W.p.x, w=view.W, a=Math.floor((px-CFG.PLAYER_X)/cell)-1,b=Math.ceil((px-CFG.PLAYER_X+w)/cell)+1;
  ctx.save();
  for(var i=a;i<=b;i++){
    var world=i*cell+hash(i*97+3)*160, p=world/CFG.LEN;
    if(p<.12||p>.95||hash(i*73+11)>.25+p*.55)continue;
    var x=sx(world)+Math.sin(VT*.35+i)*7,y=SURF+Math.sin(VT*1.2+i)*2,r=22+hash(i*41+8)*32;
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=.84;
    ctx.fillStyle='#83b6d1';ctx.beginPath();ctx.moveTo(-r,-2);ctx.lineTo(-r*.65,10);ctx.lineTo(r*.38,13);ctx.lineTo(r,0);ctx.lineTo(r*.6,-6);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e4f3ff';ctx.beginPath();ctx.moveTo(-r,-2);ctx.lineTo(-r*.6,-8);ctx.lineTo(r*.35,-10);ctx.lineTo(r,-1);ctx.lineTo(r*.1,4);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#a1c9e0';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r*.4,-5);ctx.lineTo(-r*.1,-1);ctx.lineTo(r*.15,-5);ctx.stroke();ctx.restore();
  }ctx.restore();
}
function winterFloor(){
  var cell=950,px=W.p.x,w=view.W,a=Math.floor((px-CFG.PLAYER_X)/cell)-1,b=Math.ceil((px-CFG.PLAYER_X+w)/cell)+1;
  for(var i=a;i<=b;i++){
    var world=i*cell+hash(i*83+1)*300,p=world/CFG.LEN;
    if(p<.46||world>CFG.LEN-1100)continue;
    up(world);ctx.globalAlpha=.58;
    if(i%3===0){ctx.save();ctx.rotate(-.24);firTree(0,0,52,i);ctx.restore();}
    else if(i%3===1){frr(-16,0,30,22,3,'#9c526c');ctx.fillStyle='#a9c6d8';ctx.fillRect(-4,0,5,22);ctx.fillRect(-16,10,30,4);ctx.strokeStyle='#a9c6d8';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-4,25,6,3,.5,0,TAU);ctx.ellipse(5,25,6,3,-.5,0,TAU);ctx.stroke();}
    else {ctx.fillStyle='#8e5654';ctx.beginPath();ctx.ellipse(0,8,13,7,0,0,TAU);ctx.fill();ctx.strokeStyle='#8e5654';ctx.lineWidth=2;for(var j=-1;j<=1;j+=2){for(var k=0;k<3;k++){ctx.beginPath();ctx.moveTo(j*8,7+k*2);ctx.lineTo(j*(16+k*2),3+k*3);ctx.stroke();}circ(j*15,14,4,'#8e5654');}ctx.fillStyle='#ad5360';ctx.beginPath();ctx.moveTo(-8,14);ctx.lineTo(2,28);ctx.lineTo(9,14);ctx.fill();ctx.fillStyle='#dce7ee';ctx.fillRect(-9,13,19,3);circ(2,28,3,'#dce7ee');}
    ctx.restore();
  }
}

function drawSky(){
  var Wd=view.W,h=SURF+3,i,s,prog=clamp(W.p.x/CFG.LEN,0,1),wx,lx,tw;
  var g=ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#060a24'); g.addColorStop(0.6,'#161c52'); g.addColorStop(1,'#3b2f7c');
  ctx.fillStyle=g; ctx.fillRect(0,0,Wd,h);
  for(i=0;i<stars.length;i++){s=stars[i];ctx.globalAlpha=(0.3+0.5*(0.5+0.5*Math.sin(VT*s.f+s.p)))*(1-s.y*0.5);ctx.fillStyle='#fff';ctx.fillRect(s.x*Wd,s.y*(h-14),s.s,s.s);}
  ctx.globalAlpha=1;
  var mx=Wd*0.78,my=h*0.36,mr=Math.max(9,h*0.2);
  glow(mx,my,mr*5,'255,236,180',0.16); glow(mx,my,mr*2.1,'255,244,210',0.35);
  var mg=ctx.createRadialGradient(mx-mr*0.3,my-mr*0.3,1,mx,my,mr); mg.addColorStop(0,'#fffdf0'); mg.addColorStop(1,'#f1dfa0');
  ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(mx,my,mr,0,TAU); ctx.fill();
  var fh=6+34*prog*prog,scroll=W.p.x*0.02,n;
  ctx.fillStyle='#10143c'; ctx.beginPath(); ctx.moveTo(-10,h);
  for(i=-10;i<=Wd+20;i+=24){wx=i+scroll;ctx.lineTo(i,h-fh*(0.6+0.4*Math.sin(wx*0.004+1))+fh*0.25*Math.sin(wx*0.013));}
  ctx.lineTo(Wd+20,h); ctx.closePath(); ctx.fill();
  n=Math.round(6+44*prog);
  for(i=0;i<n;i++){
    lx=((i*96+hash(i*7+1)*40-scroll)%(Wd+40)+(Wd+40))%(Wd+40)-20; tw=0.5+0.5*Math.sin(VT*(1+hash(i*3)*2)+i);
    ctx.fillStyle='rgba(255,214,130,'+(0.35+0.5*tw)+')'; ctx.fillRect(lx,h-fh*0.5-3-hash(i*11)*fh*0.4,2.2,2.2);
  }
  drawSanta(); drawFireworks();
}
function drawSanta(){
  var per=26,ph=((VT+4)%per)/9,i,px,py;
  if(ph>1) return;
  var x=-80+ph*(view.W+160),y=SURF*(0.42+0.12*Math.sin(ph*9)),sc=Math.min(1,SURF/110);
  ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc);
  ctx.fillStyle='#0a0d2a';
  ctx.fillRect(-10,0,26,10); ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(-18,-8); ctx.lineTo(-10,-6); ctx.closePath(); ctx.fill();
  ctx.fillRect(-14,12,36,2); ctx.fillRect(-12,10,2,3); ctx.fillRect(16,10,2,3);
  ctx.beginPath(); ctx.arc(2,-6,5,0,TAU); ctx.fill();
  for(i=0;i<3;i++){
    px=40+i*30; py=Math.sin(VT*12+i)*2;
    ctx.fillRect(px-8,py,16,6); ctx.fillRect(px+6,py-8,4,7); ctx.fillRect(px-6,py+6,2,7); ctx.fillRect(px+3,py+6,2,7);
    ctx.fillRect(px+9,py-13,1.6,7); ctx.fillRect(px+12,py-12,1.6,5); ctx.fillRect(px-9,py+1,3,2);
    ctx.strokeStyle='#0a0d2a'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(16,6); ctx.lineTo(px-8,py+3); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle='rgba(255,236,170,0.8)';
  for(i=0;i<10;i++) ctx.fillRect(x-30-i*14+Math.sin(VT*5+i)*4,y+6+Math.sin(i*1.7+VT*3)*6,2,2);
}
function drawFireworks(){
  var fw=W.fws,i,j,f,k,a,s;
  if(!fw.length) return;
  ctx.globalCompositeOperation='lighter';
  for(i=0;i<fw.length;i++){
    f=fw[i]; k=(1-Math.exp(-2.2*f.t))/2.2; a=Math.max(0,1-f.t/1.4);
    if(f.t<0.25) glow(f.x,f.y,50*(1-f.t*3),f.c,0.5*(1-f.t*4));
    ctx.fillStyle='rgba('+f.c+','+(a*0.9)+')';
    for(j=0;j<f.sp.length;j++){ s=f.sp[j]; ctx.fillRect(f.x+s.vx*k-1.3,f.y+s.vy*k+26*f.t*f.t-1.3,2.6,2.6); }
  }
  ctx.globalCompositeOperation='source-over';
}
function drawWater(){
  var Wd=view.W,Hd=view.H,g=ctx.createLinearGradient(0,SURF,0,Hd),i,per,bx,a;
  g.addColorStop(0,pal.topS); g.addColorStop(0.55,pal.midS); g.addColorStop(1,pal.botS);
  ctx.fillStyle=g; ctx.fillRect(0,SURF,Wd,Hd-SURF+2);
  var ug=ctx.createLinearGradient(0,SURF,0,SURF+46); ug.addColorStop(0,'rgba(215,246,255,0.4)'); ug.addColorStop(1,'rgba(215,246,255,0)');
  ctx.fillStyle=ug; ctx.fillRect(0,SURF,Wd,46);
  ctx.globalCompositeOperation='lighter';
  per=Wd+600;
  for(i=0;i<6;i++){
    bx=((i*per/6-W.p.x*0.1+300)%per+per)%per-300;
    a=pal.ray*(0.05+0.03*Math.sin(VT*0.7+i*1.9));
    ctx.fillStyle='rgba(190,240,255,'+a+')';
    ctx.beginPath(); ctx.moveTo(bx,SURF); ctx.lineTo(bx+46,SURF); ctx.lineTo(bx+46-190,SURF+Hd*0.85); ctx.lineTo(bx-250,SURF+Hd*0.85); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
}
function boat(x,y,bob){
  ctx.save(); ctx.translate(x,y+bob);
  ctx.fillStyle='#7a2e2e'; ctx.beginPath(); ctx.moveTo(-34,0); ctx.lineTo(34,0); ctx.lineTo(26,-16); ctx.lineTo(-28,-16); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#c8472f'; ctx.beginPath(); ctx.moveTo(-38,0); ctx.lineTo(40,0); ctx.lineTo(34,14); ctx.lineTo(-34,14); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f3ead2'; ctx.fillRect(-14,14,22,14); ctx.fillStyle='#ffd166'; ctx.fillRect(-10,18,5,5); ctx.fillRect(-2,18,5,5);
  ctx.fillStyle='#e6f2ff';ctx.fillRect(-28,-16,54,3);ctx.restore();
}
/* сигнальный фонарь: помечает лодку, с которой свисает якорь или сеть */
function hazardLamp(x,y){
  var b=0.5+0.5*Math.sin(VT*9);
  glow(x,y,16,'255,80,100',0.35+0.4*b);
  ctx.fillStyle='#ff5b6b'; ctx.fillRect(x-1.5,y,3,14); circ(x,y+16,4.5,'#ff5b6b'); circ(x,y+16,2,'#fff');
}
function buoyTree(x,y){
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='#e94f4f'; ctx.beginPath(); ctx.moveTo(-16,6); ctx.lineTo(16,6); ctx.lineTo(11,-12); ctx.lineTo(-11,-12); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#fff'; ctx.fillRect(-14,-1,28,4);
  firTree(0,6,44,3);
  ctx.restore();
}
function yacht(x,y,bob){
  ctx.save(); ctx.translate(x,y+bob);
  ctx.fillStyle='#274b8f'; ctx.beginPath(); ctx.moveTo(-40,0); ctx.lineTo(44,0); ctx.lineTo(34,-14); ctx.lineTo(-32,-14); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f7f1df'; ctx.beginPath(); ctx.moveTo(-34,0); ctx.lineTo(48,0); ctx.lineTo(40,12); ctx.lineTo(-32,12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#d9c7a3'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,12); ctx.lineTo(0,84); ctx.stroke();
  ctx.fillStyle='#f7f1df'; ctx.beginPath(); ctx.moveTo(4,16); ctx.lineTo(4,78); ctx.lineTo(36,16); ctx.closePath(); ctx.fill();
  garland(-34,46,12,4,9);
  ctx.restore();
}
function drawSurface(){
  var Wd=view.W,i,wx,y,cell=1100,scroll=W.p.x,i0=Math.floor((scroll-CFG.PLAYER_X)/cell)-1,i1=Math.floor((scroll-CFG.PLAYER_X+Wd)/cell)+1,bx,k;
  ctx.globalAlpha=0.9;
  for(i=i0;i<=i1;i++){
    if(hash(i*37+3)>0.62) continue;
    bx=i*cell+hash(i*41+5)*cell*0.6; k=hash(i*43+9);
    if(bx>CFG.LEN-1100||bx<600) continue;
    up(bx); if(k<0.34) boat(0,CFG.CEIL,Math.sin(VT*1.4+i)*1.5); else if(k<0.67) buoyTree(0,CFG.CEIL); else yacht(0,CFG.CEIL,Math.sin(VT*1.1+i)*2); ctx.restore();
  }
  ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(235,250,255,0.85)'; ctx.lineWidth=2; ctx.beginPath();
  for(i=0;i<=Wd+12;i+=12){wx=W.p.x+i;y=SURF+Math.sin(wx*0.03+VT*2)*1.4+Math.sin(wx*0.011+VT*1.1)*1.2;if(i===0)ctx.moveTo(i,y);else ctx.lineTo(i,y);}
  ctx.stroke();
}
function drawFar(){
  var f=0.2,cell=300,Wd=view.W,scroll=W.p.x*f,i0=Math.floor((scroll-CFG.PLAYER_X)/cell)-1,i1=Math.floor((scroll-CFG.PLAYER_X+Wd)/cell)+1,i,L,x,z,w,hh;
  ctx.fillStyle=pal.far;
  for(i=i0;i<=i1;i++){
    if(hash(i*19+3)>0.7) continue;
    L=i*cell+hash(i*23+7)*cell*0.6; x=L-scroll+CFG.PLAYER_X; z=zoneAt(L/f);
    if(L/f>CFG.LEN-900) continue;
    ctx.beginPath();
    if(z===0||z===5){ w=90+hash(i*29)*90; hh=30+hash(i*31)*50; ctx.moveTo(x-w,WY+2); ctx.quadraticCurveTo(x-w*0.3,WY-hh*1.6,x,WY-hh); ctx.quadraticCurveTo(x+w*0.5,WY-hh*1.3,x+w,WY+2); }
    else if(z===1){ w=60+hash(i*29)*60; hh=60+hash(i*31)*80; ctx.moveTo(x-w*0.3,WY+2); ctx.lineTo(x-w*0.4,WY-hh*0.7); ctx.quadraticCurveTo(x,WY-hh*1.2,x+w*0.4,WY-hh*0.75); ctx.lineTo(x+w*0.3,WY+2); }
    else if(z===2){ w=26+hash(i*29)*18; hh=110+hash(i*31)*120; ctx.moveTo(x-w,WY+2); ctx.lineTo(x-w,WY-hh); ctx.lineTo(x+w,WY-hh); ctx.lineTo(x+w,WY+2); }
    else if(z===3){ w=110+hash(i*29)*80; hh=300+hash(i*31)*170; ctx.moveTo(x-w,WY+2); ctx.lineTo(x-w*0.7,WY-hh*0.8); ctx.lineTo(x-w*0.1,WY-hh); ctx.lineTo(x+w*0.6,WY-hh*0.86); ctx.lineTo(x+w,WY+2); }
    else { w=80+hash(i*29)*60; hh=90+hash(i*31)*110; ctx.moveTo(x-w,WY+2); ctx.lineTo(x-w*0.7,WY-hh*0.35); ctx.lineTo(x,WY-hh); ctx.lineTo(x+w*0.1,WY-hh*0.4); ctx.lineTo(x+w,WY-hh*0.25); ctx.lineTo(x+w,WY+2); }
    ctx.closePath(); ctx.fill();
  }
}
function whale(x,y){
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle=pal.far;
  ctx.beginPath(); ctx.moveTo(-150,0); ctx.quadraticCurveTo(-90,-52,20,-44); ctx.quadraticCurveTo(120,-34,160,0); ctx.quadraticCurveTo(110,40,10,40); ctx.quadraticCurveTo(-90,36,-150,0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(150,0); ctx.lineTo(206,-40+Math.sin(VT*2)*10); ctx.lineTo(196,0); ctx.lineTo(206,40+Math.sin(VT*2)*10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30,-40); ctx.quadraticCurveTo(-10,-74,20,-44); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(-112,-6,3.4,0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-60,14); ctx.quadraticCurveTo(0,30,80,12); ctx.stroke();
  ctx.restore();
}
function drawMid(){
  var Wd=view.W,i,j,k,per=44,ph=((VT+10)%per)/16,x,y,f=0.45,cell=520,scroll=W.p.x*f,i0=Math.floor((scroll-CFG.PLAYER_X)/cell)-1,i1=Math.floor((scroll-CFG.PLAYER_X+Wd)/cell)+1,L,tx;
  if(ph<1) whale(Wd+220-ph*(Wd+520),WY-300+Math.sin(VT*0.5)*14);
  ctx.fillStyle='rgba(210,235,255,0.32)';
  for(i=i0;i<=i1;i++){
    if(hash(i*61+3)>0.5) continue;
    L=i*cell+hash(i*63+5)*cell*0.6; x=L-scroll+CFG.PLAYER_X; y=WY-150-hash(i*67)*200+Math.sin(VT*0.8+i)*12;
    if(L/f>CFG.LEN-1200) continue;
    for(j=0;j<7;j++){
      tx=x-j*16+Math.sin(VT*2+j)*3; k=y+((j%2)?1:-1)*Math.ceil(j/2)*11;
      ctx.beginPath(); ctx.ellipse(tx,k,7,2.8,0,0,TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx+6,k); ctx.lineTo(tx+12,k-3.4); ctx.lineTo(tx+12,k+3.4); ctx.closePath(); ctx.fill();
    }
  }
}
function drawDunes(){
  var Wd=view.W,px=W.p.x,f=0.6,i,wx,y,twx,fa;
  ctx.fillStyle=pal.dune; ctx.beginPath(); ctx.moveTo(-10,WY+6);
  for(i=-10;i<=Wd+20;i+=18){
    twx=px+i-CFG.PLAYER_X; wx=i+px*f;
    fa=clamp((CFG.LEN-950-twx)/300,0,1);
    y=groundAt(twx)*0.9+(16+12*Math.sin(wx*0.011)+7*Math.sin(wx*0.031+2)+4*Math.sin(wx*0.07))*fa;
    ctx.lineTo(i,WY-y);
  }
  ctx.lineTo(Wd+20,WY+6); ctx.closePath(); ctx.fill();
}
function drawGround(){
  var Wd=view.W,Hd=view.H,px=W.p.x,i,wx,y,g=ctx.createLinearGradient(0,WY,0,Hd),k,yy,cx,cell=330,f=0.9,scroll=px*f,i0=Math.floor((scroll-CFG.PLAYER_X)/cell)-1,i1=Math.floor((scroll-CFG.PLAYER_X+Wd)/cell)+1,h,x,L;
  g.addColorStop(0,pal.sandS); g.addColorStop(0.22,pal.sand2S); g.addColorStop(1,pal.deep);
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(-10,Hd+2);
  for(i=-10;i<=Wd+20;i+=14){wx=px+i-CFG.PLAYER_X;y=groundAt(wx)+Math.sin(wx*0.021)*3+Math.sin(wx*0.057+1)*1.6;ctx.lineTo(i,WY-y);}
  ctx.lineTo(Wd+20,Hd+2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.22)'; ctx.lineWidth=2; ctx.beginPath();
  for(i=-10;i<=Wd+20;i+=14){wx=px+i-CFG.PLAYER_X;y=groundAt(wx)+Math.sin(wx*0.021)*3+Math.sin(wx*0.057+1)*1.6;if(i===-10)ctx.moveTo(i,WY-y);else ctx.lineTo(i,WY-y);}
  ctx.stroke();
  if(px>CFG.LEN-1500){
    ctx.fillStyle='rgba(240,247,255,0.95)'; ctx.beginPath(); var started=false;
    for(i=-10;i<=Wd+20;i+=14){
      wx=px+i-CFG.PLAYER_X; if(wx<CFG.LEN-760) continue;
      y=groundAt(wx)+Math.sin(wx*0.021)*3+Math.sin(wx*0.057+1)*1.6;
      if(!started){ctx.moveTo(i,WY-y);started=true;} else ctx.lineTo(i,WY-y);
    }
    for(i=Wd+20;i>=-10;i-=14){
      wx=px+i-CFG.PLAYER_X; if(wx<CFG.LEN-760) continue;
      y=groundAt(wx)+Math.sin(wx*0.021)*3+Math.sin(wx*0.057+1)*1.6;
      ctx.lineTo(i,WY-y+8+14*clamp((wx-(CFG.LEN-760))/300,0,1));
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle='rgba(0,0,0,0.14)'; ctx.lineWidth=2;
  for(k=1;k<=9;k++){
    yy=WY+34+k*k*8+k*20; if(yy>Hd) break;
    ctx.beginPath();
    for(i=-10;i<=Wd+20;i+=24){wx=px*0.9+i;cx=yy+Math.sin(wx*0.012+k)*5+Math.sin(wx*0.045+k*2)*2;if(i===-10)ctx.moveTo(i,cx);else ctx.lineTo(i,cx);}
    ctx.stroke();
  }
  for(i=i0;i<=i1;i++){
    h=hash(i*71+5); if(h>0.5) continue;
    L=i*cell+hash(i*73+1)*cell*0.7; x=L-scroll+CFG.PLAYER_X; y=WY+70+hash(i*79+3)*Math.min(220,Hd-WY-90);
    if(y>Hd-20||y<WY+40) continue;
    ctx.save(); ctx.translate(x,y); ctx.rotate((hash(i*83)-0.5)*1.2); ctx.globalAlpha=0.3; ctx.fillStyle='#0c1838';
    if(h<0.17){ ctx.fillRect(-14,-2.4,28,4.8); ctx.beginPath(); ctx.arc(-15,-3,4.4,0,TAU); ctx.arc(-15,3,4.4,0,TAU); ctx.arc(15,-3,4.4,0,TAU); ctx.arc(15,3,4.4,0,TAU); ctx.fill(); }
    else if(h<0.34){ ctx.beginPath(); ctx.moveTo(-5,-12); ctx.quadraticCurveTo(-15,0,-5,12); ctx.lineTo(5,12); ctx.quadraticCurveTo(15,0,5,-12); ctx.closePath(); ctx.fill(); }
    else { ctx.fillRect(-14,-8,28,16); ctx.beginPath(); ctx.arc(0,-8,14,Math.PI,0); ctx.fill(); }
    ctx.restore();
  }
}
function garland(x0,x1,y,sag,n){
  ctx.strokeStyle='rgba(20,24,60,0.9)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,y); ctx.quadraticCurveTo((x0+x1)/2,y-sag*2,x1,y); ctx.stroke();
  for(var i=0;i<n;i++){var t=(i+0.5)/n,px=lerp(x0,x1,t),py=y-sag*4*t*(1-t);ctx.fillStyle=GC[(i+Math.floor(VT*2))%5];ctx.fillRect(px-1.6,py-1.6,3.2,3.2);}
}
function firTree(x,y,h,i){
  var k,w,y0,y1,t,yy,ww,on;
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='#5a3b2e'; ctx.fillRect(-h*0.05,0,h*0.1,h*0.16);
  ctx.fillStyle='#17603c';
  for(k=0;k<3;k++){ w=h*(0.42-k*0.1); y0=h*(0.14+k*0.26); y1=y0+h*0.36; ctx.beginPath(); ctx.moveTo(-w,y0); ctx.lineTo(0,y1); ctx.lineTo(w,y0); ctx.closePath(); ctx.fill(); }
  for(k=0;k<9;k++){
    t=k/9; yy=h*(0.2+t*0.72); ww=h*0.36*(1-t*0.75); on=Math.floor(VT*2+k)%2;
    ctx.fillStyle=GC[(k+i)%5]; ctx.globalAlpha=on?1:0.55; ctx.beginPath(); ctx.arc(Math.sin(k*2.4+i)*ww,yy,Math.max(1.6,h*0.03),0,TAU); ctx.fill();
  }
  ctx.globalAlpha=1; ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.arc(0,h*0.95,h*0.05,0,TAU); ctx.fill();
  ctx.restore();
}
function drawDecor(){
  var cell=170,px=W.p.x,Wd=view.W,i0=Math.floor((px-CFG.PLAYER_X)/cell)-1,i1=Math.floor((px-CFG.PLAYER_X+Wd)/cell)+1,i,h,x,z,a;
  for(i=i0;i<=i1;i++){
    h=hash(i*53+7); if(h>0.72) continue;
    x=i*cell+hash(i*59+3)*cell*0.7; z=zoneAt(x);
    if(x>CFG.LEN-1000) continue;
    up(x);
    if(z===5&&h<0.42) firTree(0,0,44+hash(i*61)*34,i);
    else if(h<0.2){ a=hash(i*67)*TAU; ctx.fillStyle='#ff8a5c'; ctx.beginPath(); for(var k=0;k<10;k++){var an=a+k/10*TAU,r=k%2?4:9;if(k)ctx.lineTo(Math.cos(an)*r,3+Math.sin(an)*r*0.5);else ctx.moveTo(Math.cos(an)*r,3+Math.sin(an)*r*0.5);} ctx.closePath(); ctx.fill(); }
    else if(h<0.4){ ctx.fillStyle='#f3e3d0'; ctx.beginPath(); ctx.moveTo(-8,0); ctx.quadraticCurveTo(0,13,8,0); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(180,140,110,0.8)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,9); ctx.moveTo(-4,0); ctx.lineTo(-2,7); ctx.moveTo(4,0); ctx.lineTo(2,7); ctx.stroke(); }
    else if(h<0.56){ ctx.strokeStyle='rgba(40,150,110,0.8)'; ctx.lineWidth=3; ctx.lineCap='round'; for(k=0;k<3;k++){ var hh=24+hash(i*71+k)*30; ctx.beginPath(); ctx.moveTo(k*7-7,0); ctx.quadraticCurveTo(k*7-7+Math.sin(VT*1.6+k+i)*6,hh*0.5,k*7-7+Math.sin(VT*1.6+k+i)*10,hh); ctx.stroke(); } }
    else { ctx.fillStyle=pal.rockS; ctx.beginPath(); ctx.ellipse(0,3,9,5,0,0,TAU); ctx.fill(); }
    ctx.restore();
  }
}
function person(x,y){
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='#3b4a7a'; ctx.fillRect(-9,0,7,26); ctx.fillRect(2,0,7,26);
  frr(-11,24,22,32,7,'#c0392b'); ctx.fillStyle='#ffd166'; ctx.fillRect(-9,54,18,5);
  ctx.fillStyle='#f2c9a0'; ctx.beginPath(); ctx.arc(0,64,8.5,0,TAU); ctx.fill();
  ctx.fillStyle='#7a2e2e'; ctx.beginPath(); ctx.arc(0,66,8.8,Math.PI*0.05,Math.PI*0.95); ctx.fill();
  ctx.strokeStyle='#c0392b'; ctx.lineWidth=4.4; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(9,50); ctx.lineTo(18,44); ctx.stroke();
  ctx.fillStyle='#1b1f4a'; ctx.fillRect(16,40,7,11); ctx.fillStyle='#7fd8ff'; ctx.fillRect(17,42,5,7);
  ctx.restore();
}
function kid(x,y){
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='#166534'; ctx.fillRect(-6,0,5,14); ctx.fillRect(1,0,5,14);
  frr(-8,12,16,20,6,'#1fae72'); ctx.fillStyle='#166534'; ctx.beginPath(); ctx.arc(0,38,8,0,TAU); ctx.fill();
  ctx.fillStyle='#f6d7b0'; ctx.fillRect(-5,35.5,10,4.6);
  ctx.strokeStyle='#166534'; ctx.lineWidth=3.6; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(7,28); ctx.lineTo(13,38); ctx.moveTo(-7,28); ctx.lineTo(-13,38); ctx.stroke();
  ctx.restore();
}
function drawShore(scene){
  var x=scene?scene.x:sx(CFG.LEN+150); if(!scene&&x>view.W+320) return;
  var party=W.mode==='winning'||(W.mode==='over'&&W.win),i;
  var hop=party?Math.abs(Math.sin(VT*5))*8:Math.abs(Math.sin(VT*2))*2;
  ctx.save(); ctx.translate(x,scene?scene.y:WY-(CFG.CEIL+12)); ctx.scale(scene?scene.scale:1,scene?-scene.scale:-1);
  /* Detailed winter cottage; fit the roof within the available sky. */
  ctx.save(); ctx.translate(140,0); var hs=scene?1:Math.min(1,Math.max(.45,(SURF-22)/142)); ctx.scale(hs,hs);
  var wall=ctx.createLinearGradient(0,0,140,100); wall.addColorStop(0,'#493044'); wall.addColorStop(1,'#98634c');
  frr(0,0,144,90,4,wall);
  ctx.strokeStyle='rgba(255,215,175,.15)'; ctx.lineWidth=1;
  for(var row=9;row<90;row+=9){ctx.beginPath();ctx.moveTo(2,row);ctx.lineTo(142,row);ctx.stroke();}
  frr(110,88,16,39,2,'#674354'); frr(106,124,24,7,2,'#e7edf9');
  ctx.fillStyle='#34415e'; ctx.beginPath();ctx.moveTo(-14,86);ctx.lineTo(72,144);ctx.lineTo(158,86);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#edf5ff';ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-14,88);ctx.lineTo(72,144);ctx.lineTo(158,88);ctx.stroke();
  frr(54,0,36,55,5,'#35283d'); frr(59,4,26,47,3,'#765045');
  circ(79,24,2.4,'#ffd166');
  for(var wx of [12,101]){frr(wx,32,31,34,4,'#302b42'); var light=ctx.createLinearGradient(wx,32,wx+31,66);light.addColorStop(0,'#ffb95d');light.addColorStop(1,'#fff0b0');frr(wx+3,35,25,28,2,light);ctx.fillStyle='#79534c';ctx.fillRect(wx+14,35,3,28);ctx.fillRect(wx+3,47,25,3);frr(wx-2,29,35,5,2,'#e7edf9');}
  ctx.strokeStyle='#527b64';ctx.lineWidth=4;ctx.beginPath();ctx.arc(72,39,8,0,TAU);ctx.stroke();circ(72,31,2.5,'#e66a69');
  frr(48,-2,48,5,2,'#e7edf9');
  garland(-5,149,82,7,14);
  ctx.save();for(var sm=0;sm<4;sm++){var t=(VT*.24+sm*.25)%1;ctx.globalAlpha=(1-t)*.23;circ(118+t*23,132+t*25,4+t*6,'#e3eafa');}ctx.restore();
  ctx.restore();
  ctx.save();ctx.globalAlpha=.8;
  for(var si=0;si<5;si++){ctx.fillStyle='#dcecff';ctx.beginPath();ctx.ellipse(35+si*60,0,29,5+si%2*3,0,0,TAU);ctx.fill();}
  for(var li=0;li<2;li++){var lx=100+li*210;ctx.fillStyle='#40506b';ctx.fillRect(lx,0,3,43);frr(lx-5,39,13,12,2,'#ffdc91');ctx.fillStyle='#edf5ff';ctx.fillRect(lx-7,51,17,3);}
  ctx.restore();
  firTree(66,0,96,7);
  /* ящик с заказом — персики */
  ctx.fillStyle='#8a5a2b'; ctx.fillRect(24,0,34,18); ctx.fillStyle='#6b4420'; ctx.fillRect(24,7,34,2.4);
  for(i=0;i<4;i++){ ctx.fillStyle=i%2?'#ff9d57':'#ff8a4a'; ctx.beginPath(); ctx.arc(30+i*7,20+Math.sin(VT*4+i)*1.2,5.4,0,TAU); ctx.fill(); }
  ctx.fillStyle='#3fbf6a'; ctx.beginPath(); ctx.ellipse(41,26,5,2.2,0.4,0,TAU); ctx.fill();
  person(0,hop); kid(-34,hop*1.5);
  ctx.restore();
  if(party&&!scene){
    ctx.save(); ctx.font='800 20px "Trebuchet MS","Segoe UI",sans-serif'; ctx.textAlign='center'; ctx.lineJoin='round';
    ctx.strokeStyle='rgba(8,10,40,0.85)'; ctx.lineWidth=5; ctx.strokeText('Персики доставлены!',x+150,WY-(CFG.CEIL+12)-160);
    ctx.fillStyle='#ffd166'; ctx.fillText('Персики доставлены!',x+150,WY-(CFG.CEIL+12)-160); ctx.restore();
  }
}


function drawVictoryScene(){
 var w=view.W,h=view.H,t=W.mode==='over'?4.5:W.endT,k=Math.min(w/430,h/365),base=h*.73;
 var x=(w-340*k)/2+24*k,grad=ctx.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'#080e30');grad.addColorStop(.58,'#263e70');grad.addColorStop(1,'#9eb9d2');
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 for(var i=0;i<stars.length;i++){var st=stars[i];ctx.globalAlpha=.35+.45*(.5+.5*Math.sin(VT*st.f+st.p));ctx.fillStyle='#fff';ctx.fillRect(st.x*w,st.y*base*.72,st.s,st.s);}
 ctx.globalAlpha=1;
 glow(w*.82,h*.22,85*k,'255,235,190',.18);circ(w*.82,h*.22,18*k,'#fff0c8');
 ctx.fillStyle='#1d365b';ctx.beginPath();ctx.moveTo(0,base);
 for(var j=0;j<=w+24;j+=24){ctx.lineTo(j,base-26*k-18*k*Math.sin(j/(70*k)));}
 ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
 // Snow-covered bank and distant evergreens, behind the original cottage.
 ctx.fillStyle='#d9e9f5';ctx.beginPath();ctx.moveTo(0,base);
 for(j=0;j<=w+20;j+=20)ctx.lineTo(j,base+Math.sin(j/(55*k))*4*k);
 ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
 ctx.fillStyle='#b9d2e9';ctx.fillRect(0,base+23*k,w,Math.max(0,h-base-23*k));
 for(i=0;i<9;i++){var px=(i+.4)*w/9,ph=(25+hash(i*61)*25)*k;ctx.fillStyle='#264e62';ctx.beginPath();ctx.moveTo(px-ph*.42,base-4*k);ctx.lineTo(px,base-ph-4*k);ctx.lineTo(px+ph*.42,base-4*k);ctx.closePath();ctx.fill();}
 drawShore({x:x,y:base,scale:k});
 // Use the existing courier sprite. Only its presentation changes in this scene.
 var heroX=x+(-92+72*smooth(t/1.65))*k;
 ctx.save();ctx.translate(heroX-CFG.PLAYER_X*k,base-(WY-W.p.y)*k);ctx.scale(k,k);drawHero();ctx.restore();
 drawFireworks();
 for(i=0;i<Math.min(100,Math.ceil(w/10));i++){var xx=((hash(i*23+6)*(w+24)-VT*(5+hash(i*17)*9))%(w+24)+(w+24))%(w+24)-12;var yy=(hash(i*31+4)*h+VT*(12+hash(i*27)*18))%h;ctx.globalAlpha=.36+hash(i*11)*.55;circ(xx,yy,Math.max(.7,1.5*k*hash(i*31+9)),'#fff');}
 ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
 var titleY=Math.max(70/view.scale,h*.20);
 ctx.font='800 '+Math.max(16,Math.min(w*.069,35*k))+'px "Trebuchet MS", sans-serif';ctx.strokeStyle='#0a1738';ctx.lineWidth=5;ctx.strokeText('Персики доставлены!',w/2,titleY);ctx.fillStyle='#ffe4a0';ctx.fillText('Персики доставлены!',w/2,titleY);
 ctx.font='600 '+Math.max(11,Math.min(w*.034,17*k))+'px "Trebuchet MS", sans-serif';ctx.fillStyle='#eef6ff';ctx.fillText('Турция → берег · '+fmt(CFG.LEN/10)+' м',w/2,titleY+Math.max(26,38*k));
 ctx.textBaseline='alphabetic';
}

function drawWorld(){
  var p=W.p,i,it,o,a,fogK=1/110;
  drawGeorge();
  for(i=0;i<W.items.length;i++){it=W.items[i];a=clamp((view.fogEnd-(it.x-p.x))*fogK,0,1);if(a<=0)continue;ctx.globalAlpha=a;drawItem(it);}
  for(i=0;i<W.obstacles.length;i++){o=W.obstacles[i];a=clamp((view.fogEnd-(o.x-p.x))*fogK,0,1);if(a<=0)continue;ctx.globalAlpha=a;drawObstacle(o);}
  ctx.globalAlpha=1;
  drawWarnings();
  drawFlounder(); drawHero(); drawParticles(); drawLabels();
}
/* предупреждения о сложных препятствиях у правого края */
var WARN={moray:1,hull:1,net:1,anchor:1,puffer:1,current:1};
function drawWarnings(){
  if(W.mode!=='play') return;
  var p=W.p,i,o,dx,y,al,x=view.W-24;
  for(i=0;i<W.obstacles.length;i++){
    o=W.obstacles[i]; if(o.dead||!WARN[o.type]) continue;
    dx=o.x-p.x; if(dx<=view.fogEnd||dx>view.fogEnd+380) continue;
    y=o.cls==='top'?o.bot-30:(o.cls==='mid'?o.y:(o.type==='moray'?o.peak*0.6:o.H+24));
    if(o.type==='current') y=o.dir>0?CFG.CEIL-50:50;
    al=clamp((380-(dx-view.fogEnd))/120,0,1);
    ctx.globalAlpha=al*(0.62+0.38*Math.sin(VT*10));
    ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.moveTo(x+9,WY-y); ctx.lineTo(x-7,WY-y-10); ctx.lineTo(x-7,WY-y+10); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(8,10,40,0.85)'; ctx.fillRect(x-5.4,WY-y-4.6,2.6,5.8); ctx.fillRect(x-5.4,WY-y+2.6,2.6,2.6);
  }
  ctx.globalAlpha=1;
}
// A friendly dispatcher in the background. No collision or reward.
function drawGeorge(){
 var t=(W.p.x-12100)/2160;
 if(t<=0||t>=1)return;
 ctx.save();
 ctx.globalAlpha=Math.min(1,t*6,(1-t)*6)*0.93;
 ctx.translate(view.W*(.71-.26*t),WY-432+Math.sin(VT*3)*5);
 ctx.scale(1.13,1.13);
 function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
 function line(x,y,a,b,u,v,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,u,v);ctx.stroke();}
 for(var i=0;i<8;i++){
   var side=i<4?-1:1,j=i%4,x=side*(17+j*12),y=[42,33,14,-17][j]+Math.sin(VT*5+i)*4;
   line(side*11,7,x*.8,50-j*5,x,y,'#452865',10);
   line(side*11,7,x*.8,50-j*5,x,y,'#d78eff',7);
   dot(x,y,2,'#ffdaed');
   if(j===3){
     line(x,y-11,x-side*8,y,x,y+11,'#062540',7);
     for(var k of [-11,11])frr(x-6,y+k-4,13,8,3,'#ffca54');
     line(x+side*10,y-6,x+side*16,y,x+side*10,y+6,'#fff1b1',2);
   }
 }
 dot(0,-5,28,'#542f78');dot(0,-6,26,'#c880ef');
 line(-26,-5,-2,-57,26,-5,'#13294c',5);
 for(var q of [-1,1]){
   frr(q*25-5,-10,10,19,4,'#173157');dot(q*25,-1,3,'#62efdf');
   dot(q*10,-6,7,'white');dot(q*10-2,-5,3.7,'#121934');dot(q*10-3,-7,1.3,'white');
 }
 line(-6,5,0,12,6,5,'#4b275d',2);
 line(24,4,24,11,10,9,'#1d3156',2);dot(10,9,3,'#1d3156');
 frr(-22,19,44,25,4,'#143456');frr(-19,22,38,18,2,'#275572');
 ctx.fillStyle='#ffdf83';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('№120',0,35);
 frr(-26,43,52,4,2,'#97e5fa');ctx.restore();
}
function bonusBase(rgb){
  glow(0,0,22,rgb,0.7);
  ctx.fillStyle='rgba(8,20,56,0.65)'; ctx.beginPath(); ctx.arc(0,0,13.5,0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.9)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,0,14.5,0,TAU); ctx.stroke();
}
function drawItem(it){
  var y=it.y+Math.sin(VT*3+it.id)*2.5,big=it.t!=='coin';
  var sc=1+(big?Math.sin(VT*4)*0.06:0),i,a;
  up(it.x); ctx.translate(0,y); ctx.scale(sc,sc);
  paintBonus(it.t);ctx.restore();
}
function paintBonus(type){
  var it={t:type},i,a;
  if(type!=='coin'&&type!=='pocket')ctx.scale(1.35,1.35);
  switch(it.t){
    case 'coin':
      glow(0,0,15,'255,214,110',0.45);
      ctx.fillStyle='#f0a020'; ctx.beginPath(); ctx.arc(0,0,9.5,0,TAU); ctx.fill();
      ctx.fillStyle='#ffd766'; ctx.beginPath(); ctx.arc(0,0,7.6,0,TAU); ctx.fill();
      ctx.fillStyle='#f0a020'; ctx.fillRect(-1.4,-4.6,2.8,9.2);
      break;
    case 'tank':
      glow(0,0,26,'140,240,255',0.65);
      frr(-7,-12,14,24,6,'#8fd8f4');
      ctx.fillStyle='#5fb0de'; ctx.fillRect(-7,3,14,3);
      ctx.fillStyle='#9aa7bd'; ctx.fillRect(-3,10,6,5);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(-3,6,1.8,3.6,0.3,0,TAU); ctx.fill();
      break;
    case 'pocket':
      glow(0,0,46,'160,240,255',0.55);
      ctx.fillStyle='rgba(190,245,255,0.26)'; ctx.beginPath(); ctx.moveTo(-28,0); ctx.quadraticCurveTo(-28,28,0,28); ctx.quadraticCurveTo(28,28,28,0); ctx.quadraticCurveTo(0,-9,-28,0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(235,252,255,0.95)'; ctx.lineWidth=2.2; ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-11,14,6,3.4,0.6,0,TAU); ctx.fill();
      for(i=0;i<4;i++){a=i*1.7+VT*1.2;ctx.fillStyle='rgba(235,252,255,0.8)';ctx.beginPath();ctx.arc(Math.cos(a)*13,10+Math.sin(a)*9,2.2,0,TAU);ctx.fill();}
      ctx.save(); ctx.scale(1,-1); ctx.font='800 11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#fff'; ctx.fillText('O₂',0,-9); ctx.restore();
      break;
    case 'magnet':
      bonusBase('255,107,107'); ctx.lineCap='butt'; ctx.strokeStyle='#e94f4f'; ctx.lineWidth=4.4;
      ctx.beginPath(); ctx.moveTo(-5,7); ctx.lineTo(-5,-2); ctx.arc(0,-2,5,Math.PI,0,true); ctx.lineTo(5,7); ctx.stroke();
      ctx.strokeStyle='#dfe6f5'; ctx.beginPath(); ctx.moveTo(-5,7); ctx.lineTo(-5,3.6); ctx.moveTo(5,7); ctx.lineTo(5,3.6); ctx.stroke();
      break;
    case 'shield':
      bonusBase('255,95,140');ctx.fillStyle='#ff537a';ctx.beginPath();ctx.moveTo(0,-9);
      for(var sign of [-1,1]){
        if(sign===1)ctx.moveTo(0,-9);
        ctx.bezierCurveTo(sign*19,4,sign*7,14,0,6);ctx.lineTo(0,-9);
      }
      ctx.fill();frr(-6,4,3,2,1,'#ffe4ec');break;
    case 'coffee':
      bonusBase('255,179,71'); ctx.fillStyle='#fff';
      ctx.beginPath(); ctx.moveTo(-7,2); ctx.lineTo(5,2); ctx.lineTo(4,-6); ctx.quadraticCurveTo(3,-8,1,-8); ctx.lineTo(-3,-8); ctx.quadraticCurveTo(-5,-8,-6,-6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='#fff'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(5.5,-2.5,3,-1.2,1.2); ctx.stroke();
      ctx.strokeStyle='#ffd166'; ctx.lineWidth=1.5; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-3,5); ctx.quadraticCurveTo(-5,7,-3,9); ctx.moveTo(1,5); ctx.quadraticCurveTo(-1,7,1,9); ctx.stroke();
      break;
    case 'rocket':
      bonusBase('255,159,67'); ctx.fillStyle='#fff';
      ctx.beginPath(); ctx.moveTo(0,10); ctx.lineTo(5,2); ctx.lineTo(5,-5); ctx.quadraticCurveTo(0,-11,-5,-5); ctx.lineTo(-5,2); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#e94f4f'; ctx.beginPath(); ctx.arc(0,-2,2.2,0,TAU); ctx.fill();
      ctx.fillStyle='#ffd166'; ctx.beginPath(); ctx.moveTo(-3,9); ctx.lineTo(0,14+Math.sin(VT*20)*2); ctx.lineTo(3,9); ctx.closePath(); ctx.fill();
      break;
    case 'lamp':
      bonusBase('255,233,168');frr(-7,-9,14,18,2,'#ffe9aa');
      for(i=0;i<3;i++)frr(-4,4-i*3,9-i,1,0.5,'#845039');
      frr(-8,-9,16,3,1.5,'#d99e59');frr(1,-10,4,5,1,'#eb5270');
      break;
  }
}
function bonusGuide(){
 var original=ctx;
 try{
   for(var key of ['shield','magnet','coffee','lamp','rocket','tank','pocket']){
     var icon=$('guide-'+key);if(!icon||!icon.getContext)continue;
     ctx=icon.getContext('2d');if(!ctx)continue;
     ctx.save();ctx.translate(48,key==='pocket'?61:48);
     var factor=key==='pocket'?1.52:2.08;ctx.scale(factor,-factor);
     paintBonus(key);ctx.restore();
   }
 }finally{ctx=original;}
}
function jar(x,y,w,h,rot){
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
  ctx.fillStyle='#b5651d'; ctx.beginPath(); ctx.moveTo(-w*0.22,0); ctx.quadraticCurveTo(-w*0.62,h*0.35,-w*0.2,h*0.74); ctx.lineTo(-w*0.14,h); ctx.lineTo(w*0.14,h); ctx.lineTo(w*0.2,h*0.74); ctx.quadraticCurveTo(w*0.62,h*0.35,w*0.22,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#d98a3c'; ctx.beginPath(); ctx.moveTo(-w*0.2,h*0.74); ctx.quadraticCurveTo(-w*0.5,h*0.4,-w*0.16,h*0.12); ctx.quadraticCurveTo(-w*0.3,h*0.45,-w*0.1,h*0.74); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#8a4a12'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-w*0.2,h*0.7); ctx.quadraticCurveTo(-w*0.42,h*0.86,-w*0.16,h*0.94); ctx.moveTo(w*0.2,h*0.7); ctx.quadraticCurveTo(w*0.42,h*0.86,w*0.16,h*0.94); ctx.stroke();
  ctx.fillStyle='#8a4a12'; ctx.fillRect(-w*0.17,h-2,w*0.34,3);
  ctx.restore();
}
function drawObstacle(o){
  var t=W.t,i,b,cx,w,H,g,a,L,k,xx,yy,bot,sway,hx,hy,R,sq,ns,al,ly,lg,dir,by,ex,ey,cc;
  switch(o.type){
    case 'rock':
      w=o.w;H=o.H; up(o.x+w/2);
      ctx.fillStyle=pal.rockS; ctx.beginPath(); ctx.moveTo(-w/2,0); ctx.lineTo(-w*0.46,H*0.42); ctx.lineTo(-w*0.26,H*0.8); ctx.lineTo(-w*0.04,H); ctx.lineTo(w*0.22,H*0.84); ctx.lineTo(w*0.4,H*0.5); ctx.lineTo(w/2,0); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(-w*0.26,H*0.8); ctx.lineTo(-w*0.04,H); ctx.lineTo(w*0.02,H*0.55); ctx.lineTo(-w*0.2,H*0.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(w*0.22,H*0.84); ctx.lineTo(w*0.4,H*0.5); ctx.lineTo(w/2,0); ctx.lineTo(w*0.1,0); ctx.closePath(); ctx.fill();
      for(i=0;i<4;i++){ctx.fillStyle=i%2?'rgba(90,200,140,0.5)':'rgba(255,170,120,0.45)';ctx.beginPath();ctx.arc((hash(Math.floor(o.x)+i*7)-0.5)*w*0.6,H*(0.15+hash(Math.floor(o.x)+i*13)*0.5),3,0,TAU);ctx.fill();}
      ctx.restore(); break;
    case 'urchin':
      up(o.x+o.w/2); b=Math.sin(VT*3+o.ph)*1.5;
      ctx.strokeStyle='#2a1840'; ctx.lineWidth=2.2; ctx.lineCap='round';
      for(i=0;i<13;i++){a=Math.PI*(0.05+0.9*i/12)+Math.sin(VT*2.4+i+o.ph)*0.05;L=o.w*0.42+((i%2)?3:-2)+b;ctx.beginPath();ctx.moveTo(Math.cos(a)*o.w*0.14,o.H*0.5+Math.sin(a)*o.w*0.14);ctx.lineTo(Math.cos(a)*L,o.H*0.5+Math.sin(a)*L);ctx.stroke();}
      ctx.fillStyle='#3b2460'; ctx.beginPath(); ctx.arc(0,o.H*0.5,o.w*0.24,0,TAU); ctx.fill();
      ctx.fillStyle='#ff8fb8'; ctx.beginPath(); ctx.arc(-4,o.H*0.5+4,2.4,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(5,o.H*0.5+2,1.8,0,TAU); ctx.fill();
      ctx.restore(); break;
    case 'crab':
      cx=o.x+o.w/2+(0.5+0.5*Math.sin(t*1.4+o.ph))*o.walk; up(cx); ctx.scale(Math.sin(t*1.4+o.ph)>0?1:-1,1);
      ctx.strokeStyle='#c0392b'; ctx.lineWidth=2.4; ctx.lineCap='round';
      for(i=0;i<3;i++){a=0.5+i*0.35+Math.sin(VT*14+i*2)*0.25;
        ctx.beginPath(); ctx.moveTo(-10-i*2,10); ctx.lineTo(-18-i*3,10-Math.sin(a)*6); ctx.lineTo(-22-i*3,0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10+i*2,10); ctx.lineTo(18+i*3,10-Math.sin(a)*6); ctx.lineTo(22+i*3,0); ctx.stroke();}
      ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.ellipse(0,13,17,10,0,0,TAU); ctx.fill();
      ctx.fillStyle='#ff7675'; ctx.beginPath(); ctx.ellipse(0,16,12,5,0,0,TAU); ctx.fill();
      ctx.fillStyle='#e74c3c'; ctx.beginPath(); ctx.arc(-20,24+Math.sin(VT*9)*2,6,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(20,24-Math.sin(VT*9)*2,6,0,TAU); ctx.fill();
      ctx.strokeStyle='#e74c3c'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-6,20); ctx.lineTo(-7,27); ctx.moveTo(6,20); ctx.lineTo(7,27); ctx.stroke();
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-7,28,2.8,0,TAU); ctx.arc(7,28,2.8,0,TAU); ctx.fill();
      ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(-7,28.4,1.3,0,TAU); ctx.arc(7,28.4,1.3,0,TAU); ctx.fill();
      ctx.restore(); break;
    case 'coral':
      w=o.w;H=o.H; up(o.x+w/2);
      cc=['#ff7eb6','#ff9f43','#c084fc','#ff6b6b'][Math.floor(hash(Math.floor(o.x)*3+1)*4)];
      ctx.strokeStyle=cc; ctx.lineCap='round'; ctx.lineWidth=Math.max(8,w*0.3);
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,H*0.62); ctx.stroke();
      ctx.lineWidth=Math.max(5,w*0.16);
      for(i=0;i<5;i++){by=H*(0.35+i*0.13);dir=i%2?1:-1;ex=dir*(w*0.3+(i%3)*4);ey=Math.min(H-8,by+H*0.18+hash(Math.floor(o.x)+i)*10);ctx.beginPath();ctx.moveTo(0,by);ctx.quadraticCurveTo(ex*0.3,by+4,ex,ey);ctx.stroke();}
      ctx.fillStyle='rgba(255,255,255,0.35)';
      for(i=0;i<6;i++){ctx.beginPath();ctx.arc((hash(Math.floor(o.x)+i*31)-0.5)*w*0.5,H*(0.3+hash(Math.floor(o.x)+i*17)*0.6),2,0,TAU);ctx.fill();}
      ctx.restore(); break;
    case 'amphora':
      w=o.w;H=o.H; up(o.x+w/2);
      if(w>110){ jar(-w*0.26,0,w*0.42,H*0.52,0.08); jar(w*0.26,0,w*0.42,H*0.5,-0.08); }
      else { jar(-w*0.2,0,w*0.5,H*0.52,0.1); jar(w*0.22,0,w*0.46,H*0.5,-0.1); }
      jar(0,H*0.48,w*0.46,H*0.5,0.12);
      ctx.restore(); break;
    case 'hull':
      w=o.w;H=o.H; up(o.x+w/2);
      ctx.fillStyle='#3d4a5c'; ctx.beginPath(); ctx.moveTo(-w/2,0); ctx.lineTo(-w/2+6,H*0.6); ctx.lineTo(w/2-6,H*0.6); ctx.lineTo(w/2,0); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#2c3646'; ctx.fillRect(-w/2+6,H*0.6,w-12,H*0.06);
      ctx.fillStyle='#4a586c'; ctx.fillRect(-w*0.28,H*0.6,w*0.56,H*0.4-4);
      ctx.fillStyle='#1b2430'; for(i=0;i<3;i++) ctx.fillRect(-w*0.22+i*w*0.17,H*0.7,w*0.1,H*0.14);
      ctx.fillStyle='#ffd98a'; for(i=0;i<4;i++){ctx.beginPath();ctx.arc(-w*0.33+i*w*0.22,H*0.33,4.5,0,TAU);ctx.fill();}
      ctx.fillStyle='rgba(60,160,120,0.45)'; ctx.beginPath(); ctx.moveTo(-w/2,0); ctx.quadraticCurveTo(-w*0.2,H*0.3,0,H*0.05); ctx.quadraticCurveTo(w*0.25,H*0.25,w/2,0); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    case 'moray':
      up(o.xw);
      ctx.fillStyle='rgba(6,14,40,0.6)'; ctx.beginPath(); ctx.ellipse(0,-3,17,5,0,0,TAU); ctx.fill();
      if(!o.trig){ for(i=0;i<4;i++) circ(Math.sin(i*2.1+VT*3)*9,((VT*30+i*13)%26)-2,1.5+i%2,'rgba(210,235,255,0.85)'); }
      else if(!o.done){
        hx=o.hx-o.xw; hy=o.hy;
        ctx.strokeStyle='#3f8f5a'; ctx.lineWidth=15; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(hx*0.2,hy*0.6,hx,hy); ctx.stroke();
        ctx.strokeStyle='#2c6b44'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(0,2); ctx.quadraticCurveTo(hx*0.2,hy*0.6,hx,hy); ctx.stroke();
        ctx.fillStyle='#4fae6c'; ctx.beginPath(); ctx.arc(hx,hy,11,0,TAU); ctx.fill();
        ctx.fillStyle='#16301f'; ctx.beginPath(); ctx.moveTo(hx-10,hy+2); ctx.lineTo(hx-2,hy-3); ctx.lineTo(hx-9,hy-8); ctx.closePath(); ctx.fill();
        ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(hx-3,hy+6,3,0,TAU); ctx.fill(); ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(hx-3.6,hy+6,1.4,0,TAU); ctx.fill();
      }
      ctx.restore(); break;
    case 'jelly':
      for(i=0;i<o.n;i++){
        cx=o.x+o.rad+i*o.sp-o.drift*(t-o.tRef); yy=o.y+Math.sin(t*o.freq+o.ph+i)*o.amp;
        up(cx); ctx.translate(0,yy);
        sq=1+Math.sin(VT*3+o.ph+i)*0.08;
        ctx.strokeStyle='rgba(255,190,230,0.6)'; ctx.lineWidth=2; ctx.lineCap='round';
        for(k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(k*5,-2);ctx.quadraticCurveTo(k*6+Math.sin(VT*4+k)*5,-26,k*5+Math.sin(VT*3+k*1.7)*6,-52);ctx.stroke();}
        g=ctx.createRadialGradient(0,6,2,0,4,26); g.addColorStop(0,'rgba(255,235,250,0.95)'); g.addColorStop(1,'rgba(255,120,200,0.55)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(-22*sq,0); ctx.quadraticCurveTo(-22*sq,24,0,24); ctx.quadraticCurveTo(22*sq,24,22*sq,0); ctx.quadraticCurveTo(0,-6,-22*sq,0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      break;
    case 'puffer':
      up(o.x+o.w/2); ctx.translate(0,o.y); R=20+22*o.infl; sq=1+Math.sin(VT*2.4+o.ph)*0.04;
      ctx.fillStyle='#f2c94c'; ctx.beginPath(); ctx.arc(0,0,R*sq,0,TAU); ctx.fill();
      ctx.fillStyle='#fff6d0'; ctx.beginPath(); ctx.arc(0,-R*0.35,R*0.7*sq,Math.PI,0); ctx.fill();
      ctx.strokeStyle='#b8860b'; ctx.lineWidth=2; ctx.lineCap='round'; ns=Math.round(8+R*0.35);
      for(i=0;i<ns;i++){a=i/ns*TAU+VT*0.2;ctx.beginPath();ctx.moveTo(Math.cos(a)*R*0.92,Math.sin(a)*R*0.92);ctx.lineTo(Math.cos(a)*(R+6),Math.sin(a)*(R+6));ctx.stroke();}
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-R*0.38,R*0.25,R*0.2,0,TAU); ctx.fill(); ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(-R*0.42,R*0.25,R*0.1,0,TAU); ctx.fill();
      ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.ellipse(-R*0.72,0,3,R*0.14,0,0,TAU); ctx.fill();
      ctx.fillStyle='#e0a020'; ctx.beginPath(); ctx.moveTo(R*0.9,0); ctx.lineTo(R*1.35,R*0.3); ctx.lineTo(R*1.35,-R*0.3); ctx.closePath(); ctx.fill();
      ctx.restore(); break;
    case 'anchor':
      up(o.x+o.w/2); bot=o.bot; sway=Math.sin(VT*1.2+o.ph)*1.5;
      boat(0,CFG.CEIL,sway); hazardLamp(30,CFG.CEIL+14);
      ctx.strokeStyle='#9aa7bd'; ctx.lineWidth=3; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(0,CFG.CEIL-16); ctx.lineTo(sway,bot+40); ctx.stroke(); ctx.setLineDash([]);
      ctx.translate(sway,bot+22);
      ctx.strokeStyle='#5b6b85'; ctx.lineWidth=6; ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.beginPath(); ctx.moveTo(0,20); ctx.lineTo(0,-16); ctx.stroke();
      ctx.beginPath(); ctx.arc(0,-2,20,Math.PI*1.12,Math.PI*1.88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11,15); ctx.lineTo(11,15); ctx.stroke();
      ctx.strokeStyle='#8494ad'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,23,4,0,TAU); ctx.stroke();
      ctx.restore(); break;
    case 'net':
      w=o.w; up(o.x); bot=o.bot;
      boat(w/2,CFG.CEIL,Math.sin(VT*1.3+o.ph)*1.5); hazardLamp(w/2+30,CFG.CEIL+14);
      ctx.strokeStyle='rgba(230,240,255,0.5)'; ctx.lineWidth=1; ctx.beginPath();
      for(i=0;i<=Math.round(w/22);i++){xx=i*22;ctx.moveTo(xx,bot);ctx.lineTo(xx,CFG.CEIL-10);}
      for(i=0;i<=Math.round((CFG.CEIL-bot)/22);i++){yy=bot+i*22;ctx.moveTo(0,yy);ctx.lineTo(w,yy+Math.sin(VT*1.6+yy*0.03)*3);}
      ctx.stroke();
      ctx.fillStyle='rgba(230,240,255,0.08)'; ctx.fillRect(0,bot,w,CFG.CEIL-bot-10);
      ctx.fillStyle='#ff6b6b'; for(i=0;i<=Math.round(w/34);i++){ctx.beginPath();ctx.arc(i*34+(w%34)/2,bot,5,0,TAU);ctx.fill();}
      ctx.restore(); break;
    case 'current':
      w=o.x1-o.x; up(o.x); ctx.lineCap='round';
      ctx.fillStyle='rgba(160,230,255,0.07)'; ctx.fillRect(0,0,w,CFG.CEIL);
      for(i=0;i<14;i++){
        xx=hash(i*7+Math.floor(o.x))*w; ly=(VT*(220+i*13)+hash(i*13+5)*520)%520; yy=o.dir>0?ly:520-ly; al=Math.min(1,Math.min(ly,520-ly)/60);
        ctx.strokeStyle='rgba(200,245,255,'+(0.5*al)+')'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(xx,yy); ctx.lineTo(xx,yy+o.dir*26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xx-5,yy+o.dir*18); ctx.lineTo(xx,yy+o.dir*26); ctx.lineTo(xx+5,yy+o.dir*18); ctx.stroke();
      }
      ctx.restore(); break;
  }
}
/* камбала плывёт в мире влево (навстречу курьеру): нос слева, хвост справа */
function drawFlounder(){
  if(W.flounderDone||W.flX===0||W.mode!=='play') return;
  up(W.flX); ctx.translate(0,W.flY+Math.sin(VT*2)*8);
  ctx.fillStyle='#8fd3f4'; ctx.beginPath(); ctx.moveTo(13,0); ctx.lineTo(25,9); ctx.lineTo(25,-9); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,0,17,9.5,0,0,TAU); ctx.fill();
  ctx.fillStyle='#5fb0de'; ctx.beginPath(); ctx.ellipse(-2,-3.5,13,4.5,0,0,TAU); ctx.fill();
  circ(-8,3,3.2,'#fff'); circ(-8.8,3.2,1.5,'#1b1b3a'); circ(-1.5,5.4,2.4,'#fff'); circ(-2.1,5.6,1.2,'#1b1b3a');
  ctx.fillStyle='#e8b878'; ctx.beginPath(); ctx.moveTo(-7,8); ctx.lineTo(7,8); ctx.lineTo(0,-8); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#fff3e0'; ctx.beginPath(); ctx.arc(0,10,7,0,TAU); ctx.fill();
  ctx.fillStyle='#ff8fb8'; ctx.beginPath(); ctx.arc(0,16,4.4,0,TAU); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.font='700 11px "Trebuchet MS","Segoe UI",sans-serif'; ctx.textAlign='center';
  ctx.strokeStyle='rgba(8,10,40,0.8)'; ctx.lineWidth=3; ctx.strokeText('мороженая камбала',sx(W.flX),WY-W.flY+38);
  ctx.fillStyle='#ffe9b0'; ctx.fillText('мороженая камбала',sx(W.flX),WY-W.flY+38); ctx.restore();
}
function leg(x,y,a,b,c){var kx=x+Math.sin(a)*8,ky=y-Math.cos(a)*8,a2=a-b,fx=kx+Math.sin(a2)*8,fy=ky-Math.cos(a2)*8;ctx.strokeStyle=c;ctx.lineWidth=5.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);ctx.stroke();ctx.strokeStyle='#0b2e1c';ctx.lineWidth=4.6;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+4.5,fy+0.6);ctx.stroke();}
function arm(x,y,a,c){var ex=x+Math.sin(a)*6,ey=y-Math.cos(a)*6,a2=a+0.6,hx=ex+Math.sin(a2)*6,hy=ey-Math.cos(a2)*6;ctx.strokeStyle=c;ctx.lineWidth=4.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.lineTo(hx,hy);ctx.stroke();circ(hx,hy,2.3,'#f6d7b0');}
function drawHero(){
  var p=W.p,menu=W.mode==='menu';
  var x=(menu?clamp(view.W*0.2,120,300):CFG.PLAYER_X)+W.shx,wy=WY+W.shy;
  var playing=W.mode==='play',thrust=playing&&W.thrust,air=!p.onGround,floating=W.mode==='ending';
  if(playing&&W.fx.invuln>0&&Math.floor(VT*14)%2===0) return;
  var ph=p.ph,bob=air?0:Math.abs(Math.sin(ph))*2.4,a1,a2,b1,b2,k,tilt,sq,gnd,hgt,lg,sp,sr;
  var aq=W.g?W.g.aq:0,jp=W.g?W.g.jp:0,mg=W.g?W.g.mg:0;
  var tankC=['#b8c4d8','#8fd8f4','#5ee6a0','#ffd166','#ff9f43'][aq],tw=8+aq*1.3,th=15+aq*1.6,fl;
  ctx.save(); ctx.translate(x,wy); ctx.scale(1,-1);
  if(menu){ ctx.scale(1.5,1.5); glow(0,p.y+26,70,'255,214,120',0.4); glow(0,p.y+26,34,'255,246,210',0.35); }
  gnd=groundAt(p.x); hgt=clamp(1-(p.y-gnd)/200,0,1);
  if(hgt>0.02){ctx.fillStyle='rgba(4,8,30,'+(0.28*hgt)+')';ctx.beginPath();ctx.ellipse(0,gnd+1,15*hgt+4,3,0,0,TAU);ctx.fill();}
  ctx.translate(0,p.y);
  sq=p.squash; ctx.scale(1+sq*0.2,1-sq*0.2);
  tilt=floating?p.rot:(air?lerp(-0.85,-0.12,clamp((p.vy+300)/700,0,1)):-0.16);
  ctx.translate(0,24); ctx.rotate(tilt); ctx.translate(0,-24);
  if(air){k=clamp(p.vy/400,-1,1);a1=-0.45-0.25*k;a2=-0.1-0.2*k;b1=0.35+Math.sin(VT*9)*0.2;b2=0.75+Math.sin(VT*9+2)*0.2;}
  else{a1=Math.sin(ph)*0.95;a2=-a1;b1=0.45+0.7*Math.max(0,Math.cos(ph));b2=0.45+0.7*Math.max(0,-Math.cos(ph));}
  if(pal.dark>0.05){
    ctx.save(); ctx.globalCompositeOperation='lighter';
    lg=ctx.createLinearGradient(8,46,230,60); lg.addColorStop(0,'rgba(255,240,180,'+(0.3*pal.dark)+')'); lg.addColorStop(1,'rgba(255,240,180,0)');
    ctx.fillStyle=lg; ctx.beginPath(); ctx.moveTo(8,46); ctx.lineTo(240,120); ctx.lineTo(240,-20); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  leg(0,15+bob,a2,b2,'#0f4a2a');
  frr(-25,9+bob,16,20,4,'#1fae72'); frr(-25,22+bob,16,7,3,'#17915f');
  circ(-17,16+bob,3.4,'#ff9d57'); circ(-15.4,16+bob,3.4,'#ff8a4a');
  /* баллон: уровень акваланга меняет размер и цвет */
  frr(-21-(tw-8),27+bob,tw,th,3.5,tankC); frr(-21-(tw-8),33+bob,tw,2.4,1,'rgba(0,0,0,0.25)');
  if(aq>=4) glow(-19,34+bob,16,'255,209,102',0.5);
  /* ранец: уровень меняет сопло и пламя */
  frr(-21,3+bob,10+jp,7+jp,2,'#ffc94d'); glow(-16,1+bob,thrust?16+jp*4:8,'255,214,110',thrust?0.85:0.3);
  if(thrust){
    fl=12+jp*7+Math.sin(VT*40)*3;
    ctx.fillStyle='rgba(255,159,67,0.9)'; ctx.beginPath(); ctx.moveTo(-20,3+bob); ctx.lineTo(-12,3+bob); ctx.lineTo(-16,3-fl+bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,240,190,0.95)'; ctx.beginPath(); ctx.moveTo(-18.5,3+bob); ctx.lineTo(-13.5,3+bob); ctx.lineTo(-16,3-fl*0.55+bob); ctx.closePath(); ctx.fill();
  }
  if(mg>0){ ctx.strokeStyle='#e94f4f'; ctx.lineWidth=2.6; ctx.lineCap='butt'; ctx.beginPath(); ctx.moveTo(-25,16+bob); ctx.lineTo(-25,22+bob); ctx.arc(-21.5,22+bob,3.5,Math.PI,0,true); ctx.lineTo(-18,16+bob); ctx.stroke(); }
  arm(1,30+bob,air?0.9:(0.2-Math.sin(ph)*0.7),'#1b8f4c');
  frr(-6,13+bob,14,21,6,'#22a559'); frr(-6,17+bob,14,3,1,'#0f4a2a'); frr(1.5,21+bob,3,10,1.5,'#49e08f');
  leg(0,15+bob,a1,b1,'#166534');
  circ(2,41+bob,8.6,'#166534');
  frr(-1.5,36+bob,13,6.4,3,'#f6d7b0');
  frr(0.5,40.5+bob,10.5,5.6,2.4,'rgba(190,240,255,0.85)');
  ctx.fillStyle='#1b1b3a'; ctx.beginPath(); ctx.arc(4,43.2+bob,1.1,0,TAU); ctx.arc(8,43.2+bob,1.1,0,TAU); ctx.fill();
  circ(6.5,37.6+bob,2.7,'#8f9bb3');
  ctx.strokeStyle='#3a4460'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(5,37+bob); ctx.quadraticCurveTo(-4,33+bob,-13,36+bob); ctx.stroke();
  circ(9,49+bob,2,'#ffe9a8');
  arm(3,30+bob,air?-0.6:(-0.2+Math.sin(ph)*0.7),'#27b565');
  if(W.fx.coffee>0||W.fx.rocket>0){
    ctx.strokeStyle=W.fx.rocket>0?'rgba(255,159,67,0.8)':'rgba(255,179,71,0.75)'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(-2,24,30,VT*8,VT*8+2.2);
    ctx.moveTo(-2+30*Math.cos(VT*8+3.3),24+30*Math.sin(VT*8+3.3)); ctx.arc(-2,24,30,VT*8+3.3,VT*8+5.2); ctx.stroke();
  }
  if(W.fx.magnet>0){
    ctx.strokeStyle='rgba(255,120,120,'+(0.35+0.25*Math.sin(VT*9))+')'; ctx.lineWidth=2;
    for(k=1;k<=3;k++){ ctx.beginPath(); ctx.arc(-2,24,30+k*12,VT*3+k,VT*3+k+1.6); ctx.stroke(); }
  }
  if(W.fx.shield){
    sp=0.5+0.5*Math.sin(VT*5); sr=33+sp;
    ctx.fillStyle='rgba(120,220,255,0.13)'; ctx.beginPath(); ctx.arc(-2,24,sr,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(170,240,255,'+(0.6+0.3*sp)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(-2,24,sr,0,TAU); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.75)'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(-2,24,sr,VT*2,VT*2+1.1); ctx.stroke();
  }
  ctx.restore();
}
function drawParticles(){
  var ps=W.parts,n=ps.length,i,q,x,y,a,px=W.p.x;
  for(i=0;i<n;i++){
    q=ps[i]; if(q.add) continue;
    a=clamp(q.life/q.ml,0,1); x=q.x-px+CFG.PLAYER_X; y=WY-q.y;
    if(q.kind===0){
      ctx.globalAlpha=a*0.8; ctx.strokeStyle='rgba('+q.c+',0.95)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(x,y,q.s,0,TAU); ctx.stroke();
      ctx.fillStyle='rgba('+q.c+',0.22)'; ctx.fill();
    } else { ctx.globalAlpha=a*0.9; ctx.fillStyle='rgba('+q.c+',0.95)'; ctx.beginPath(); ctx.arc(x,y,q.s,0,TAU); ctx.fill(); }
  }
  ctx.globalCompositeOperation='lighter';
  for(i=0;i<n;i++){
    q=ps[i]; if(!q.add) continue;
    a=clamp(q.life/q.ml,0,1); x=q.x-px+CFG.PLAYER_X; y=WY-q.y;
    if(q.kind===2){ctx.globalAlpha=a*0.8;ctx.strokeStyle='rgba('+q.c+',1)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,q.s,0,TAU);ctx.stroke();}
    else{ctx.globalAlpha=a;ctx.fillStyle='rgba('+q.c+',1)';ctx.beginPath();ctx.arc(x,y,q.s*(0.4+0.6*a),0,TAU);ctx.fill();}
  }
  ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
}
function drawLabels(){
  var ls=W.labels,i,l,x,y;
  ctx.textAlign='center'; ctx.font='800 15px "Trebuchet MS","Segoe UI",sans-serif'; ctx.lineJoin='round';
  for(i=0;i<ls.length;i++){
    l=ls[i]; x=sx(l.x); y=WY-l.y; ctx.globalAlpha=clamp(l.life/l.ml*1.6,0,1);
    ctx.strokeStyle='rgba(8,10,40,0.85)'; ctx.lineWidth=4; ctx.strokeText(l.text,x,y);
    ctx.fillStyle=l.c; ctx.fillText(l.text,x,y);
  }
  ctx.globalAlpha=1;
}
function drawFront(){
  var Wd=view.W,Hd=view.H,px=W.p.x,f=1.35,cell=460,scroll=px*f,i0=Math.floor((scroll-CFG.PLAYER_X)/cell)-1,i1=Math.floor((scroll-CFG.PLAYER_X+Wd)/cell)+1,i,j,k,x,bx,hh,wx;
  ctx.strokeStyle='rgba(8,40,48,0.5)'; ctx.lineCap='round';
  for(i=i0;i<=i1;i++){
    if(hash(i*41+9)>0.55) continue;
    x=i*cell+hash(i*43+2)*cell*0.6-scroll+CFG.PLAYER_X;
    if(x+px/f>CFG.LEN-1000) continue;
    for(j=0;j<3;j++){ bx=x+j*16-16; hh=40+hash(i*47+j)*50; ctx.lineWidth=7-j; ctx.beginPath(); ctx.moveTo(bx,WY+20);
      for(k=1;k<=5;k++) ctx.lineTo(bx+Math.sin(VT*1.4+k*0.9+i+j)*k*2.6,WY+20-hh*k/5); ctx.stroke(); }
  }
  ctx.fillStyle=pal.lip; ctx.beginPath(); ctx.moveTo(-10,Hd+2);
  for(i=-10;i<=Wd+20;i+=16){wx=px*f+i;ctx.lineTo(i,WY-groundAt(px+i-CFG.PLAYER_X)+20+Math.sin(wx*0.013)*5+Math.sin(wx*0.04)*2.5);}
  ctx.lineTo(Wd+20,Hd+2); ctx.closePath(); ctx.fill();
}
function drawSnow(){
  var Wd=view.W,Hd=view.H,n=Math.round(clamp(Wd*Hd/7000,50,130)),i,near,f,sz,per,x,y;
  ctx.fillStyle='rgb(220,240,255)';
  for(i=0;i<n;i++){
    near=i%3===0; f=near?1.2:0.45; sz=near?1.8:1.1; per=Wd+40;
    x=((hash(i*5+1)*per-W.p.x*f-VT*6)%per); if(x<0) x+=per;
    y=((hash(i*5+2)*(Hd+20)+VT*(near?14:7)*(0.5+hash(i*5+3)))%(Hd+20));
    if(y-10<SURF) continue;
    ctx.globalAlpha=near?0.5:0.28; ctx.beginPath(); ctx.arc(x-20,y-10,sz,0,TAU); ctx.fill();
  }
  ctx.globalAlpha=1;
}
function drawVignette(){
  var Wd=view.W,Hd=view.H,g=ctx.createRadialGradient(Wd/2,Hd*0.5,Math.min(Wd,Hd)*0.35,Wd/2,Hd*0.5,Math.max(Wd,Hd)*0.75),a;
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,6,20,'+(0.42+0.3*pal.dark)+')');
  ctx.fillStyle=g; ctx.fillRect(0,0,Wd,Hd);
  if(W.mode==='play'&&W.o2<8){ a=(0.5+0.5*Math.sin(VT*7))*(1-W.o2/8)*0.38; ctx.fillStyle='rgba(255,40,60,'+a+')'; ctx.fillRect(0,0,Wd,Hd); }
}

/* ================= интерфейс ================= */
var el={};
function $(id){return el[id]||(el[id]=document.getElementById(id));}
var IC={
  magnet:'<svg viewBox="0 0 20 20"><path d="M5 4h4v7a1 1 0 0 0 2 0V4h4v7a5 5 0 0 1-10 0z" fill="#e94f4f"/><rect x="5" y="4" width="4" height="3" fill="#dfe6f5"/><rect x="11" y="4" width="4" height="3" fill="#dfe6f5"/></svg>',
  shield:'<svg viewBox="0 0 20 20"><path fill="#ff6686" d="M10 18L2 10C-3 3 6-1 10 5C14-1 23 3 18 10Z"/></svg>',
  coffee:'<svg viewBox="0 0 20 20"><path d="M4 8h10v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#fff"/><path d="M14 9h1.5a2 2 0 0 1 0 4H14" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M7 6c0-1.5 1.5-1.5 1.5-3M11 6c0-1.5 1.5-1.5 1.5-3" stroke="#ffd166" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
  rocket:'<svg viewBox="0 0 20 20"><path d="M10 2c3 2 4 5 4 8l-2 3H8l-2-3c0-3 1-6 4-8z" fill="#fff"/><circle cx="10" cy="8" r="2" fill="#e94f4f"/><path d="M8 13l2 5 2-5z" fill="#ffd166"/></svg>'
};
var CHIPS=[['shield','shield',0],['magnet','magnet',CFG.MAGNET_T],['coffee','coffee',CFG.COFFEE_T],['rocket','rocket',CFG.ROCKET_T]];
var hudCache={o2:-1,o2w:-1,pct:-1,dist:-1,coins:-1,low:null};
var fixedSeed=null,embedOpts=null,isEmbed=false;
var state={open:true},listeners={},bound=[],rafId=0,lastTs=0,acc=0,toastTimer=0;

function initHud(){
  CHIPS.forEach(function(c){var e=$('cs-chip-'+c[0]);e.innerHTML=IC[c[1]]+(c[2]?'<b><u></u></b>':'<span>Защита</span>');c[3]=e;c[4]=e.querySelector('u');c[5]=false;});
  var touch=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
  $('cs-hint-sub').textContent=touch?'палец на экране':'пробел или кнопка мыши';
  $('cs-vol-range').value=String(Math.round(A.vol*100));
  $('cs-name').value=store.get('name','')||'';
  updateSoundUI();
}
function setMode(m){
  W.mode=m;
  $('cs-start').classList.toggle('cs-show',m==='menu');
  $('cs-over').classList.toggle('cs-show',m==='over');
  $('cs-pause-ov').classList.toggle('cs-show',m==='pause');
  $('cs-hud').hidden=!(m==='play'||m==='pause'||m==='ending');
  if(m!=='play') $('cs-hint').hidden=true;
  if(m==='menu') updateStartInfo();
  if(m!=='play'&&m!=='ending'&&m!=='winning') hideToast();
}
var seqTop=0;
function renderTop(){
 var request=++seqTop;
 var el=$('cs-top3'); if(!el)return; el.textContent='Лучшие пловцы · общий рейтинг';
 board.list(3).then(function(rows){if(request!==seqTop)return;el.textContent='Лучшие пловцы · общий рейтинг'; if(!rows.length){el.append(document.createElement('br'),'Пока нет результатов');} rows.forEach(function(r,i){var line=document.createElement('div');line.textContent=(i+1)+'. '+r.name+' — '+fmt(r.distance)+' м · '+fmt(r.coins)+' монет';el.append(line);});}).catch(function(){if(request!==seqTop)return;el.textContent="Общий рейтинг временно недоступен";});
}
function updateStartInfo(){ renderTop();
  var bd=store.get('bestDist',0)||0,wins=store.get('wins',0)||0,g=gearOf();
  $('cs-best').textContent=(bd>0?('Дальше всего: '+fmt(bd)+' из '+fmt(CFG.LEN/10)+' м'):'Берег ещё далеко')+(wins>0?(' · доставок: '+wins):'')+' · акваланг '+(g.aq+1);
}
function updateSoundUI(){
  if($('cs-vol-range')) $('cs-vol-range').value=String(Math.round(A.vol*100));
  var b=$('cs-mute'); if(!b) return;
  var off=A.muted||A.vol<=0;
  b.setAttribute('aria-label',off?'Включить звук':'Отключить звук');
  $('cs-vol').classList.toggle('cs-off',off);
  $('cs-ic-wave').style.display=off?'none':'';
}
function showToast(text){var e=$('cs-toast');e.textContent=text;e.classList.add('cs-on');clearTimeout(toastTimer);toastTimer=setTimeout(hideToast,2600);}
function hideToast(){$('cs-toast').classList.remove('cs-on');}
function showZone(name){var e=$('cs-zone');e.textContent=name;e.classList.remove('cs-on');void e.offsetWidth;e.classList.add('cs-on');}
function updateHud(){
  if(W.mode!=='play'&&W.mode!=='pause'&&W.mode!=='ending'&&W.mode!=='winning') return;
  var o2=Math.ceil(W.o2),st=W.st,fx=W.fx,i,c,on,frac,f,low,pc,d,LENM=CFG.LEN/10;
  if(o2!==hudCache.o2){hudCache.o2=o2;$('cs-o2-num').textContent=o2;}
  f=clamp(W.o2/W.o2max,0,1); if(Math.abs(f-hudCache.o2w)>0.003){hudCache.o2w=f;$('cs-o2-fill').style.transform='scaleX('+f.toFixed(3)+')';}
  low=W.o2<Math.max(8,W.o2max*0.22); if(low!==hudCache.low){hudCache.low=low;$('cs-o2').classList.toggle('cs-low',low);}
  pc=Math.min(100,Math.floor(W.p.x/CFG.LEN*100));
  if(pc!==hudCache.pct){hudCache.pct=pc;$('cs-pct').textContent=pc+'%';$('cs-route-fill').style.width=pc+'%';$('cs-route-mark').style.left=pc+'%';}
  d=Math.min(LENM,Math.floor(W.p.x/10));
  if(d!==hudCache.dist){hudCache.dist=d;$('cs-dist').textContent=fmt(d)+' м';}
  if(st.coins!==hudCache.coins){hudCache.coins=st.coins;$('cs-coins').textContent=fmt(st.coins);}
  for(i=0;i<CHIPS.length;i++){
    c=CHIPS[i]; on=c[2]?fx[c[0]]>0:fx[c[0]];
    if(on!==c[5]){c[5]=on;c[3].classList.toggle('cs-on',!!on);}
    if(on&&c[2]){frac=clamp(fx[c[0]]/(c[0]==='magnet'?W.rg.magT:c[2]),0,1);c[4].style.transform='scaleX('+frac.toFixed(3)+')';}
  }
  if(W.mode==='play'){
    var hide=(st.presses>=3&&st.holdT>0.6)||W.p.x>3200;
    if(hide&&!$('cs-hint').hidden) $('cs-hint').hidden=true;
  }
}
var FAIL_O2=['Кислород кончился. Заказ вернулся на склад.','Курьер всплыл. Клиент: «Ну, хоть не по дну».','Персики подождут. Курьер — нет.'];
var FAIL_HIT=['Столкновение съело последний воздух.','Последний вдох ушёл на удар о препятствие.'];
var FAIL_END=['Попытка завершена. Монеты уже на счету.'];
var WIN=['— Мам, смотри: зелёный ниндзя! — Не говори так, это курьер.','Клиент: «Вы что, правда шли по дну?»','Персики доставлены. Из Турции. По дну.'];
function pick(arr){return arr[Math.floor(Math.random()*arr.length)];}
function fillOver(){
  var r=W.result,best,LENM=CFG.LEN/10;
  if(!r) return;
  best=store.get('bestDist',0)||0;
  $('cs-over-kicker').textContent=r.win?'Заказ доставлен!':'Курьер всплыл';
  $('cs-over-phrase').textContent=r.win?pick(WIN):(r.cause==='hit'?pick(FAIL_HIT):(r.cause==='end'?pick(FAIL_END):pick(FAIL_O2)));
  $('cs-record').classList.toggle('cs-on',!!r.record);
  $('cs-over-dist').textContent=fmt(r.distance);
  $('cs-res-pct').textContent=r.percent+'%';
  $('cs-res-fill').style.width=r.percent+'%'; $('cs-res-mark').style.left=r.percent+'%';
  $('cs-res-best').hidden=!(best>0); $('cs-res-best').style.left=Math.min(100,Math.floor(best/LENM*100))+'%';
  $('cs-st-coins').textContent=fmt(r.coins);
  $('cs-st-earned').textContent='+'+fmt(r.earned);
  $('cs-st-balance').textContent=fmt(r.balance);
  $('cs-earn').innerHTML='Начислено '+fmt(r.earned)+' монет: сбор '+fmt(r.breakdown.collect)+', дистанция '+fmt(r.breakdown.dist)+(r.win?', доставка '+fmt(r.breakdown.delivery):'')+
    '<small>'+(r.win?('Кислорода осталось: '+r.o2+' с.'):('До берега оставалось '+fmt(r.left)+' м.'))+' Ударов: '+r.hits+'. Личный максимум: '+fmt(best)+' м.</small>';
  renderShop();
}
function renderShop(){
  var coins=store.get('coins',0)||0,g=gearOf();
  $('cs-balance').textContent=fmt(coins);
  ['aq','jp','mg'].forEach(function(k){
    var u=UP[k],lv=g[k],max=u.levels.length-1,btn=$('cs-'+k+'-buy'),pips=$('cs-'+k+'-pips'),i,html='';
    $('cs-'+k+'-desc').textContent=u.desc(lv,lv<max?lv+1:null);
    for(i=0;i<=max;i++) html+='<i'+(i<=lv?' class="cs-on"':'')+'></i>';
    pips.innerHTML=html;
    btn.textContent=lv<max?('Купить · '+u.prices[lv]):'Максимум';
    btn.disabled=lv>=max||coins<u.prices[lv];
    btn.classList.toggle('cs-attn',lv<max&&coins>=u.prices[lv]);
  });
}
function buy(k){
  var coins=store.get('coins',0)||0,g=gearOf(),u=UP[k];
  if(g[k]>=u.levels.length-1||coins<u.prices[g[k]]) return;
  store.set('coins',coins-u.prices[g[k]]); store.set('up_'+k,g[k]+1);
  sfxBonus(); renderShop(); updateStartInfo();
  var it=$('cs-item-'+k); if(it){ it.classList.remove('cs-bought'); void it.offsetWidth; it.classList.add('cs-bought'); }
  if(W.result){ W.result.balance=store.get('coins',0)||0; $('cs-st-balance').textContent=fmt(W.result.balance); }
}
var seqBoard=0;
function renderBoard(){
 var request=++seqBoard;
  var list=$('cs-board-list'),LENM=CFG.LEN/10;
  $('cs-board-title').textContent=extBoard?'Лучшие пловцы — общая таблица':'Лучшие пловцы';
  $('cs-board-sub').textContent='Правило: доставленный заказ выше незавершённого, затем — по дистанции, при равенстве — по собранным монетам.';
  $('cs-board-note').textContent=extBoard?'Общий рейтинг всех игроков.':'Таблица хранится локально на этом устройстве — общая таблица коллег не подключена.';
  board.list(100).then(function(rows){if(request!==seqBoard)return;
    list.textContent='';
    if(!rows||!rows.length){var e=document.createElement('li');e.className='cs-empty';e.textContent='Пока никто не доставил заказ. Станьте первым!';list.appendChild(e);return;}
    rows.forEach(function(r,i){
      var li=document.createElement('li'); if(r.id===W.lastEntryId) li.className='cs-me';
      var pl=document.createElement('span');pl.className='cs-pl';pl.textContent=String(i+1);
      var nm=document.createElement('span');nm.className='cs-nm';nm.textContent=r.name||'Курьер';
      if(r.delivered){var b=document.createElement('span');b.className='cs-badge';b.textContent='доставлен';nm.appendChild(b);}
      var sm=document.createElement('small');sm.textContent=(r.date||'')+(r.gear?(' · акваланг '+r.gear):'');nm.appendChild(sm);
      var sc=document.createElement('span');sc.className='cs-sc';sc.textContent=fmt(r.distance||0)+' м';
      var sm2=document.createElement('small');sm2.textContent=(r.delivered?'100%':Math.min(99,Math.floor((r.distance||0)/LENM*100))+'%')+' · '+fmt(r.coins||0)+' монет';sc.appendChild(sm2);
      li.appendChild(pl);li.appendChild(nm);li.appendChild(sc);list.appendChild(li);
    });
  }).catch(function(){if(request!==seqBoard)return;list.textContent="Рейтинг временно недоступен";});
}

/* ================= игровой цикл ================= */
function startGame(opts){
  if(W.mode==='play'||W.mode==='ending'||W.mode==='winning') return;
  opts=opts||{}; audioUnlock();
  var seed;
  if(opts.seed!=null) seed=typeof opts.seed==='number'?opts.seed>>>0:seedFromString(String(opts.seed));
  else if(fixedSeed!=null) seed=seedFromString(String(fixedSeed));
  else seed=seedFromString(ROUTE);
  W.trackLabel='маршрут 2026';
  resetInput(); resetWorld(seed);
  W.lastEntryId=''; acc=0; lastTs=performance.now();
  hudCache.o2=-1; hudCache.o2w=-1; hudCache.pct=-1; hudCache.dist=-1; hudCache.coins=-1; hudCache.low=null;
  var o=$('cs-o2'); o.classList.remove('cs-low'); o.classList.remove('cs-hit'); o.classList.remove('cs-gain');
  var bd=store.get('bestDist',0)||0,bm=$('cs-route-best');
  bm.hidden=!(bd>0); bm.style.left=Math.min(100,Math.floor(bd/(CFG.LEN/10)*100))+'%';
  setMode('play');
  $('cs-hint').hidden=false; $('cs-zone').classList.remove('cs-on');
  W.toastQ='Заказ: персики из Турции. Комментарий клиента: «просто не задерживайтесь»';
  sfxClick();
  emit('start',{seed:seed,track:W.trackLabel});
}
function pause(){
  if(W.mode!=='play') return;
  resetInput(); setMode('pause');
  if(A.ctx&&A.ctx.state==='running'){try{A.ctx.suspend();}catch(e){}}
}
function resume(){
  if(W.mode!=='pause') return;
  setMode('play'); lastTs=performance.now(); acc=0;
  if(A.ctx){try{A.ctx.resume();}catch(e){}}
}
var pendingEntry=store.get('outbox',null),sending=false,retryTimer,retryDelay=3000;
function queueBest(entry){
 if(!pendingEntry||cmpBoard(entry,pendingEntry)<0){
   pendingEntry={...entry,name:pendingEntry?.name||store.get('name','')};
   store.set('outbox',pendingEntry);
 }
}
function saveEntry(){
 if(!pendingEntry||sending)return;
 var name=$('cs-name').value.replace(/[<>]/g,'').trim().slice(0,18);
 if(name.length<2){$('cs-name-status').textContent='Введи минимум 2 символа';return;}
 pendingEntry.name=name;store.set('outbox',pendingEntry);return flushScore();
}
async function flushScore(){
 if(sending||!pendingEntry?.name)return;
 clearTimeout(retryTimer);sending=true;
 var entry=pendingEntry,field=$('cs-name'),btn=$('cs-save-name'),status=$('cs-name-status');
 field.readOnly=true;btn.hidden=true;status.textContent='Сохраняем результат…';
 var confirmed=false;
 try{
   var saved=await board.submit({...entry});
   if(!saved?.id||!saved.name||!Number.isFinite(saved.distance)||cmpBoard(saved,entry)>0)throw Error('Unconfirmed');
   store.set('name',saved.name);field.value=saved.name;W.lastEntryId=saved.id;
   if(cmpBoard(saved,pendingEntry)<=0)pendingEntry=null;
   else pendingEntry.name=saved.name;
   store.set('outbox',pendingEntry);retryDelay=3000;confirmed=true;
   status.textContent=cmpBoard(saved,entry)<0?'В таблице уже есть результат лучше':'Рекорд сохранён в общей таблице';
 }catch(e){
   if(e.code==='23505'||e.code==='22023'){
     pendingEntry.name='';store.set('outbox',pendingEntry);store.set('name','');
     field.readOnly=false;btn.hidden=false;
     status.textContent=e.code==='23505'?'Имя уже занято. Выбери другое.':'Проверь имя и повтори.';
   }else{
     status.textContent='Ждём подтверждения. Повторим автоматически.';
     btn.hidden=false;retryTimer=setTimeout(flushScore,retryDelay);retryDelay=Math.min(60000,retryDelay*2);
   }
 }finally{sending=false;}
 if(confirmed){if(pendingEntry)return flushScore();renderBoard();renderTop();}
}
function finishRun(win){
  var LENM=CFG.LEN/10,dist=win?LENM:Math.min(LENM,Math.floor(W.p.x/10)),pct=win?100:Math.min(99,Math.floor(dist/LENM*100));
  var distCoins=Math.floor(dist/30),earned=W.st.coins+distCoins+(win?60:0);
  var bestDist=store.get('bestDist',0)||0,isRec=!win&&dist>bestDist&&dist>0;
  if(dist>bestDist) store.set('bestDist',dist);
  store.set('coins',(store.get('coins',0)||0)+earned);
  if(win) store.set('wins',(store.get('wins',0)||0)+1);
  var entry={name:store.get('name','')||'Курьер',distance:dist,delivered:!!win,coins:W.st.coins,
    date:new Date().toLocaleDateString('ru-RU'),track:W.trackLabel,gear:W.g.aq+1,version:VERSION};
  W.result={win:!!win,distance:dist,percent:pct,coins:W.st.coins,earned:earned,balance:store.get('coins',0)||0,hits:W.st.hits,
    record:isRec,best:Math.max(bestDist,dist),left:LENM-dist,cause:W.cause,seed:W.seed,track:W.trackLabel,version:VERSION,o2:Math.round(W.o2),
    breakdown:{collect:W.st.coins,dist:distCoins,delivery:win?60:0}};
  fillOver(); renderBoard(); setMode('over'); W.overT=0;
  $('cs-over').scrollTop=0;
  if(isRec) sfxRecord();
  queueBest(entry); $('cs-name').value=pendingEntry.name||''; $('cs-name-status').textContent='';
  $('cs-name').readOnly=!!pendingEntry.name; $('cs-save-name').hidden=!!pendingEntry.name;
  if(pendingEntry.name) flushScore();
  emit('gameover',W.result);
  if(isRec) emit('record',W.result);
}
function abortRun(){
  if(W.mode!=='pause'&&W.mode!=='play') return;
  W.cause='end'; if(A.ctx&&A.ctx.state==='suspended'){try{A.ctx.resume();}catch(e){}}
  finishRun(false);
}
function frame(ts){
  rafId=requestAnimationFrame(frame);
  var dt=(ts-lastTs)/1000; lastTs=ts;
  if(!(dt>0)) dt=0; if(dt>0.1) dt=0.1;
  if(W.mode==='play'){
    W.thrust=input.key||input.n>0;
    acc+=dt; var n=0;
    while(acc>=CFG.STEP&&n<16){ step(CFG.STEP); acc-=CFG.STEP; n++; if(W.mode!=='play'){acc=0;break;} }
    if(n>=16) acc=0;
  } else if(W.mode==='ending') endingStep(dt);
  else if(W.mode==='winning') winningStep(dt);
  else if(W.mode==='menu') menuStep(dt);
  else if(W.mode==='over') W.overT+=dt;
  if(W.mode!=='pause') updateVisual(dt);
  if(W.toastQ){ var tq=W.toastQ; W.toastQ=''; if(W.mode==='play') showToast(tq); }
  render(); updateHud();
}

/* ================= ввод ================= */
var input={key:false,ptrs:{},n:0};
function resetInput(){input.key=false;input.ptrs={};input.n=0;W.thrust=false;}
function quickStart(){
  if(W.mode==='menu'||(W.mode==='over'&&W.overT>0.45)){ startGame(); return true; }
  return false;
}
function onKey(e,down){
  if(!state.open) return;
  var tg=e.target&&e.target.tagName;
  if(tg==='INPUT'||tg==='TEXTAREA'){ if(down&&e.key==='Enter') e.target.blur(); return; }
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  var k=e.code||e.key,up=(k==='Space'||k===' '||k==='ArrowUp'||k==='KeyW'||k==='w'||k==='W'||k==='ц'||k==='Ц');
  if(up){
    if(tg==='BUTTON'&&W.mode!=='play') return;
    e.preventDefault();
    if(down){
      if(e.repeat) return;
      audioUnlock();
      if(W.mode==='play') input.key=true;
      else if(quickStart()) input.key=true;
    } else input.key=false;
  } else if(down&&k==='Enter'){
    if(tg==='BUTTON') return;
    if(quickStart()) e.preventDefault();
  } else if(down&&(k==='Escape'||k==='KeyP'||k==='p'||k==='з'||k==='З')){
    if(W.mode==='play') pause();
    else if(W.mode==='pause') resume();
  }
}
function on(t,ev,fn,opt){t.addEventListener(ev,fn,opt||false);bound.push([t,ev,fn,opt||false]);}
function bind(){
  on(window,'resize',resize);
  on(window,'orientationchange',function(){setTimeout(resize,150);});
  if(window.ResizeObserver){try{var ro=new ResizeObserver(function(){resize();});ro.observe(root);bound.push([ro,'disconnect',function(){ro.disconnect();},false]);}catch(e){}}
  on(window,'keydown',function(e){onKey(e,true);});
  on(window,'keyup',function(e){onKey(e,false);});
  on(window,'blur',function(){resetInput();pause();});
  on(document,'visibilitychange',function(){if(document.hidden){resetInput();pause();}});
  on(window,'pagehide',function(){resetInput();pause();});
  on(canvas,'pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0) return;
    e.preventDefault(); audioUnlock();
    if(W.mode!=='play') return;
    if(!input.ptrs[e.pointerId]){input.ptrs[e.pointerId]=1;input.n++;}
    try{canvas.setPointerCapture(e.pointerId);}catch(_){}
  });
  var up=function(e){if(input.ptrs[e.pointerId]){delete input.ptrs[e.pointerId];input.n--;}};
  on(canvas,'pointerup',up); on(canvas,'pointercancel',up); on(canvas,'lostpointercapture',up);
  on(root,'contextmenu',function(e){e.preventDefault();});
  on(root,'selectstart',function(e){if(!(e.target&&e.target.tagName==='INPUT'))e.preventDefault();});
  on(root,'touchmove',function(e){if(!(e.target&&e.target.closest&&e.target.closest('.cs-panel,.cs-start,.cs-center,.cs-results')))e.preventDefault();},{passive:false});
  on(root,'gesturestart',function(e){e.preventDefault();});
  on(root,'dblclick',function(e){e.preventDefault();});
  on(root,'click',function(e){var b=e.target&&e.target.closest?e.target.closest('button'):null;if(b&&e.detail>0)b.blur();audioUnlock();});
  on($('cs-start-btn'),'click',function(){startGame();});
  on($('cs-retry'),'click',function(){startGame();});
  on($('cs-pause'),'click',pause);
  on($('cs-resume'),'click',resume);
  on($('cs-pause-end'),'click',abortRun);
  on($('cs-aq-buy'),'click',function(){buy('aq');});
  on($('cs-jp-buy'),'click',function(){buy('jp');});
  on($('cs-mg-buy'),'click',function(){buy('mg');});
  function sendAudio(){if(window.parent!==window)window.parent.postMessage({type:'courier-audio',volume:A.vol,muted:A.muted},'*');}
  on($('cs-mute'),'click',function(){ if(A.muted||A.vol<=0){ setMuted(false); if(A.vol<=0) setVolume(0.7); audioUnlock(); sfxClick(); } else setMuted(true); sendAudio(); });
  on($('cs-vol-range'),'input',function(){ setVolume((+this.value)/100); audioUnlock(); sendAudio(); });
  on($('cs-vol-range'),'pointerdown',function(e){e.stopPropagation();});
  on($('cs-fs-btn'),'click',fsToggle);
  on($('cs-pause-exit'),'click',function(){if(window.parent===window)closeGame();});
  on($('cs-reopen'),'click',openGame);
  on($('cs-save-name'),'click',saveEntry);
  on($('cs-name'),'keydown',function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();saveEntry();}});
  on(window,'courier-sea:audio',function(e){
    var d=e&&e.detail||{}; if(typeof d.volume==='number') setVolume(d.volume); if(typeof d.muted==='boolean') setMuted(d.muted);
  });
}
function fsToggle(){
  var d=document,e=d.fullscreenElement||d.webkitFullscreenElement;
  if(e){ var x=d.exitFullscreen||d.webkitExitFullscreen; if(x) x.call(d); }
  else { var r=root.requestFullscreen||root.webkitRequestFullscreen; if(r){ try{ var p=r.call(root); if(p&&p.catch) p.catch(function(){}); }catch(_){} } }
}

/* ================= публичный интерфейс ================= */
function emit(name,data){var l=listeners[name];if(!l)return;for(var i=0;i<l.length;i++){try{l[i](data);}catch(e){}}}
function stopLoop(){if(rafId){cancelAnimationFrame(rafId);rafId=0;}}
function openGame(){
  if(state.open) return;
  state.open=true; root.hidden=false; $('cs-closed').hidden=true;
  resize(); lastTs=performance.now(); resetInput(); resetWorld(seedFromString(ROUTE)); setMode('menu'); rafId=requestAnimationFrame(frame);
  if(A.ctx){try{A.ctx.resume();}catch(e){}}
  emit('open');
}
function closeGame(){
  if(!state.open) return;
  state.open=false; stopLoop(); resetInput();
  if(A.ctx&&A.ctx.state==='running'){try{A.ctx.suspend();}catch(e){}}
  hideToast(); root.hidden=true;
  if(isEmbed){ if(embedOpts&&typeof embedOpts.onClose==='function') embedOpts.onClose(); }
  else $('cs-closed').hidden=false;
  emit('close');
}
function destroyGame(){
  closeGame(); bound.forEach(function(b){try{b[0].removeEventListener(b[1],b[2],b[3]);}catch(e){}}); bound.length=0;
  if(root.parentNode) root.parentNode.removeChild(root);
  var c=$('cs-closed'); if(c&&c.parentNode) c.parentNode.removeChild(c);
  delete window.CourierSea;
}
function mount(container,opts){
  embedOpts=opts||{};
  if(container&&container.appendChild){ isEmbed=true; container.appendChild(root); root.classList.add('cs-embed'); }
  else { isEmbed=false; document.body.appendChild(root); root.classList.remove('cs-embed'); }
  if(embedOpts.seed!=null) fixedSeed=String(embedOpts.seed);
  var au=embedOpts.audio||{};
  if(typeof au.volume==='number') A.vol=clamp(au.volume,0,1);
  if(typeof au.muted==='boolean') A.muted=au.muted;
  if(au.managed) $('cs-vol').hidden=true;
  if(embedOpts.fullscreen===false) $('cs-fs-btn').hidden=true;
  else $('cs-fs-btn').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  $('cs-vol-range').value=String(Math.round(A.vol*100));
  updateSoundUI(); applyMaster();
  root.hidden=false; $('cs-closed').hidden=true; state.open=true;
  resize(); resetWorld(seedFromString(ROUTE)); setMode('menu'); lastTs=performance.now(); rafId=requestAnimationFrame(frame);
  emit('ready');
}
window.CourierSea={
  version:VERSION,
  mount:mount, open:openGame, close:closeGame, destroy:destroyGame,
  start:function(opts){ if(!state.open) openGame(); startGame(opts||{}); },
  pause:pause, resume:resume,
  suspend:function(){ resetInput(); pause(); stopLoop(); if(A.ctx&&A.ctx.state==='running'){try{A.ctx.suspend();}catch(e){}} },
  resumeLoop:function(){ if(!state.open) return; if(!rafId){lastTs=performance.now();rafId=requestAnimationFrame(frame);} if(W.mode!=='pause'&&A.ctx){try{A.ctx.resume();}catch(e){}} },
  setVolume:setVolume, setMuted:setMuted,
  getVolume:function(){return A.vol;}, isMuted:function(){return A.muted;},
  setLeaderboard:function(adapter){ if(adapter&&typeof adapter.submit==='function'&&typeof adapter.list==='function'){ extBoard=adapter; if(W.mode==='over') renderBoard(); } },
  getLeaderboard:function(limit){ return board.list(limit||10); },
  on:function(n,f){(listeners[n]=listeners[n]||[]).push(f);return this;},
  off:function(n,f){var l=listeners[n];if(!l)return this;var i=l.indexOf(f);if(i>=0)l.splice(i,1);return this;},
  config:{route:ROUTE,length:CFG.LEN,lengthMeters:CFG.LEN/10,oxygen:CFG.O2.slice(),boardVersion:BOARD_VER,
    prices:{aq:UP.aq.prices.slice(),jp:UP.jp.prices.slice(),mg:UP.mg.prices.slice()}}
};

/* ================= запуск ================= */
root=$('cs-root'); canvas=$('cs-canvas'); ctx=canvas.getContext('2d',{alpha:false});
try{
  var m=/[?&]seed=([^&#]+)/.exec(window.location.search); if(m) fixedSeed=decodeURIComponent(m[1]).slice(0,24);
}catch(e){}
migrateBoard();
initHud(); bind();
mount(null,{});
bonusGuide();
window.addEventListener('online',flushScore);
window.addEventListener('pageshow',flushScore);
flushScore();
{
 function leavePaper(previous){if(W.mode==='winning'||W.mode==='ending')flushScore();window.CourierSea.suspend();if(window.parent!==window){window.parent.postMessage(previous?'courier-back':'courier-return','*');}else{location.href='index.html'+(previous?'#game-back':'#game-return');}}

 var navLast=performance.now(),navConsumed=true,navSum=0,gesture=null;
 function resetNav(){navLast=performance.now();navConsumed=true;navSum=0;gesture=null;}
 function isInteractive(target){return target.closest('button,input,textarea,select,label,a,.cs-tool,.cs-icon-btn');}
 function canScroll(el,dy){return el && el.scrollHeight>el.clientHeight+4 && (dy>0?el.scrollTop+el.clientHeight<el.scrollHeight-3:el.scrollTop>3);}
 function movePaper(dy){resetNav();leavePaper(dy<0);}
 window.addEventListener('wheel',function(e){
   if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
   var target=e.target;
   if(target.closest('#cs-board-list,input,textarea,select,.cs-vol'))return;
   var outer=target.closest('.cs-overlay');
   if(canScroll(outer,e.deltaY))return;
   var now=performance.now();
   if(now-navLast>280){navConsumed=false;navSum=0;}
   navLast=now;
   e.preventDefault();
   if(navConsumed)return;
   var delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
   if(navSum*delta<0)navSum=0;
   navSum+=delta;
   if(Math.abs(navSum)>=44)movePaper(navSum);
 },{passive:false});
 // The slide number is a safe swipe target while the canvas is being used to swim.
 window.addEventListener('touchstart',function(e){
   gesture=null;if(e.touches.length!==1)return;
   var target=e.target, counter=!!target.closest('#cs-page-count');
   if(!counter&&(W.mode==='play'||W.mode==='winning'||W.mode==='ending'||W.mode==='over'||isInteractive(target)||target.closest('#cs-board-list')))return;
   var outer=target.closest('.cs-overlay');
   if(!counter&&outer&&outer.scrollHeight>outer.clientHeight+4)return;
   gesture={x:e.touches[0].clientX,y:e.touches[0].clientY,id:e.touches[0].identifier};
 },{passive:true});
 window.addEventListener('touchcancel',function(){gesture=null;},{passive:true});
 window.addEventListener('touchend',function(e){
   if(!gesture)return;var start=gesture;gesture=null;
   var touch=Array.from(e.changedTouches).find(function(t){return t.identifier===start.id;});if(!touch)return;
   var dy=start.y-touch.clientY,dx=start.x-touch.clientX;
   if(Math.abs(dy)>=58&&Math.abs(dy)>Math.abs(dx)*1.3&&performance.now()-navLast>280)movePaper(dy);
 },{passive:true});
 $('cs-continue-paper').addEventListener('click',function(){leavePaper(false);});
 $('cs-pause-exit').hidden=true;
 window.addEventListener('message',function(e){
   if(e.source!==window.parent || !(e.origin===location.origin || (location.protocol==='file:' && e.origin==='null')))return;
   var d=e.data;
   if(d==='courier-suspend')window.CourierSea.suspend();
   if(d==='courier-resume'){resetNav();window.CourierSea.resumeLoop();if(W.mode==='menu')renderTop();}
   if(d&&d.type==='courier-audio'&&Number.isFinite(d.volume)&&typeof d.muted==='boolean'){setVolume(d.volume);setMuted(d.muted);}
 });
 if(window.parent!==window)window.parent.postMessage('courier-ready','*');
}
if(new URLSearchParams(location.search).has('test')){var reset=document.createElement('button');reset.textContent='Сброс локального теста';reset.style.cssText='position:fixed;bottom:8px;right:8px;z-index:99999';document.body.append(reset);reset.onclick=function(){if(confirm('Удалить локальный прогресс и рекорды?')){Object.keys(localStorage).filter(k=>k.startsWith(NS)).forEach(k=>localStorage.removeItem(k));location.reload();}};}

})();
