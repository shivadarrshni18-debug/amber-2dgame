(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id),W=960,H=560;
const s={mode:'ready',level:1,dial:45,mirror:false,marbles:0,ball:null,time:90,pressure:0,drops:[],last:0,toast:0,score:0,gateOpen:false,anim:0};
const levels=[{target:45,mirror:false,bridges:[{x:300,y:320,w:150}],goal:{x:820,y:320},drops:0,limit:1},{target:68,mirror:true,bridges:[{x:275,y:340,w:125},{x:570,y:230,w:125}],goal:{x:850,y:230},drops:4,limit:2}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),L=()=>levels[s.level-1];
function say(t){$('notice').textContent=t;$('notice').classList.add('show');s.toast=1.8}
function start(){Object.assign(s,{mode:'play',level:1,dial:45,mirror:false,marbles:0,ball:null,time:90,pressure:0,drops:[],score:0,gateOpen:false});levels[1].drops=4;sync();$('welcome').classList.add('hidden');$('result').classList.remove('show');say('MICROMETER ONLINE — CALIBRATE THE BRIDGE')}
function sync(){$('level').innerHTML=String(s.level).padStart(2,'0')+' <span>/ 02</span>';$('saved').innerHTML=s.marbles+' <span>/ '+L().limit+'</span>';$('pressure').textContent=s.pressure<.35?'CALM':s.pressure<.7?'RISING':'CRITICAL';$('timer').textContent=s.time.toFixed(1);$('dial').value=s.dial;$('dialValue').textContent=s.dial+'°';$('mirror').classList.toggle('on',s.mirror);$('mirror').setAttribute('aria-pressed',String(s.mirror));$('mirror').querySelector('b').textContent=s.mirror?'ON':'OFF';}
function reset(){s.mode='play';s.ball=null;s.time=90;s.pressure=0;s.drops=[];s.marbles=0;s.dial=s.level===1?45:68;s.mirror=false;sync();say('LEVEL RESET — TRY A NEW CALIBRATION')}
function next(){if(s.level===1){s.level=2;s.marbles=0;s.time=100;s.pressure=0;s.ball=null;s.drops=[];s.dial=68;s.mirror=false;sync();say('LEVEL 02 — RESIN DRIPS DETECTED')}else{finish(true)}}
function finish(win){s.mode=win?'won':'lost';$('resultTag').textContent=win?'EXPEDITION COMPLETE':'FIELD REPORT / RESET REQUIRED';$('resultTitle').textContent=win?'The vault is open.':'The marble was lost.';$('resultCopy').textContent=win?'Both micrometer bridges calibrated. Every marble reached the fossil chamber. Final score: '+s.score+'.':'The resin hardened or the measurement window expired. Adjust the dial and try again.';$('resultBtn').textContent=win?'PLAY AGAIN':'RETRY LEVEL';$('result').classList.add('show')}
function release(){if(s.mode!=='play'||s.ball)return;const target=L().target;if(Math.abs(s.dial-target)>5){say('CALIBRATION ERROR — MATCH THE GOLD MARKER');return}if(s.level===2&&!s.mirror){say('MIRROR PANEL REQUIRED — TOGGLE THE SWITCH');return}s.ball={x:125,y:s.level===1?320:390,vx:2.2,vy:0,r:13,stage:0};say('MARBLE RELEASED — WATCH ITS PATH')}
$('start').onclick=start;$('launch').onclick=release;$('reset').onclick=reset;$('resultBtn').onclick=()=>{if(s.mode==='won')start();else reset()};
$('dial').addEventListener('input',e=>{s.dial=+e.target.value;$('dialValue').textContent=s.dial+'°';if(s.mode==='play'&&Math.abs(s.dial-L().target)<=5)s.gateOpen=true});
$('mirror').onclick=()=>{s.mirror=!s.mirror;$('mirror').classList.toggle('on',s.mirror);$('mirror').setAttribute('aria-pressed',String(s.mirror));$('mirror').querySelector('b').textContent=s.mirror?'ON':'OFF';say(s.mirror?'MIRROR ROTATED 45°':'MIRROR RETURNED')};
function drop(){if(s.level===2&&s.mode==='play'&&Math.random()<.008){s.drops.push({x:300+Math.random()*430,y:70,r:7,v:1.5+Math.random()*1.2})}}
function update(dt){s.anim+=dt;if(s.mode!=='play')return;s.time-=dt;s.pressure=clamp(s.pressure+dt/(s.level===1?95:55),0,1);if(s.time<=0){finish(false);return}drop();s.drops.forEach(d=>d.y+=d.v);s.drops=s.drops.filter(d=>d.y<H-55);if(s.ball){const b=s.ball;b.x+=b.vx*dt*60;b.y+=b.vy*dt*60;
if(s.level===1){if(b.x>285&&b.x<465&&Math.abs(b.y-320)>12)b.y+=.5;if(b.x>480&&b.y>320)b.y-=.5}
else{if(b.x>270&&b.x<405)b.y+=(340-b.y)*.035;if(b.x>=410&&b.x<565){b.vy=-1.2;if(!s.mirror){finish(false);return}}if(b.x>=565&&b.x<700)b.y+=(230-b.y)*.045}
if(s.drops.some(d=>Math.hypot(d.x-b.x,d.y-b.y)<d.r+b.r)){finish(false);return}
if(b.x> L().goal.x-20&&Math.abs(b.y-L().goal.y)<40){s.marbles++;s.score+=s.level*500+Math.round(s.time*4);s.ball=null;sync();if(s.marbles>=L().limit)next();else say('MARBLE DELIVERED — NEXT ONE READY')}
if(b.x>W-15||b.y>H-20||b.y<20){finish(false);return}}
if(s.toast>0){s.toast-=dt;if(s.toast<=0)$('notice').classList.remove('show')}sync()}
function rr(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function draw(){ctx.clearRect(0,0,W,H);let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#4a2918');g.addColorStop(.55,'#2c1a10');g.addColorStop(1,'#170e09');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
// cavern strata and amber veins
for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(0,i*65+20);for(let x=0;x<=W;x+=40)ctx.lineTo(x,i*65+18+Math.sin(x*.012+i)*12);ctx.strokeStyle=i%2?'#6b3c20':'#8a4d25';ctx.globalAlpha=.28;ctx.lineWidth=2;ctx.stroke()}ctx.globalAlpha=1;
for(let i=0;i<30;i++){const x=(i*137)%W,y=(i*83+35)%H;ctx.fillStyle=i%3?'#d58b37':'#f0bd63';ctx.globalAlpha=.12+(i%4)*.035;ctx.beginPath();ctx.arc(x,y,2+i%4,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
// cave walls and platform
rr(0,440,W,120,0,'#1c110b');rr(0,0,960,30,0,'#21130c');
ctx.fillStyle='#b97536';ctx.fillRect(75,365,125,12);ctx.fillRect(770,L().goal.y+35,120,12);
ctx.fillStyle='#e5a64a';ctx.fillRect(85,360,110,3);ctx.fillRect(780,L().goal.y+30,100,3);
if(s.level===1){rr(300,314,160,12,3,'#a96931');rr(300,311,160,3,2,'#f0bd68');}
else{rr(270,334,140,12,3,'#a96931');rr(270,331,140,3,2,'#f0bd68');rr(560,224,150,12,3,'#a96931');rr(560,221,150,3,2,'#f0bd68');}
// micrometer body and scale
rr(390,55,180,100,8,'#342116');ctx.strokeStyle='#9b6638';ctx.lineWidth=3;ctx.strokeRect(390,55,180,100);ctx.fillStyle='#e8ad4e';ctx.font='12px DM Mono';ctx.fillText('MICROMETER',423,80);ctx.fillStyle='#c7a47c';ctx.font='10px DM Mono';ctx.fillText('THIMBLE / '+s.dial+'°',420,100);rr(415,115,130,9,4,'#674326');rr(415,115,130*s.dial/100,9,4,'#e8ad4e');ctx.strokeStyle='#f1c36d';ctx.beginPath();ctx.moveTo(415+130*L().target/100,108);ctx.lineTo(415+130*L().target/100,132);ctx.stroke();
// mirror panel
ctx.save();ctx.translate(485,260);ctx.rotate(s.mirror?Math.PI/4:0);rr(-60,-7,120,14,4,s.mirror?'#e7b45b':'#6b6a60');ctx.strokeStyle='#fff0c8';ctx.lineWidth=2;ctx.strokeRect(-58,-5,116,10);ctx.restore();ctx.fillStyle='#d8b37d';ctx.font='10px DM Mono';ctx.fillText('MIRROR PANEL',430,292);ctx.fillText(s.mirror?'45° / ACTIVE':'0° / IDLE',435,307);
// resin drops
s.drops.forEach(d=>{ctx.fillStyle='#e5a33f';ctx.beginPath();ctx.moveTo(d.x,d.y-d.r*1.8);ctx.quadraticCurveTo(d.x+d.r*1.3,d.y,d.x,d.y+d.r);ctx.quadraticCurveTo(d.x-d.r*1.3,d.y,d.x,d.y-d.r*1.8);ctx.fill();ctx.fillStyle='#ffe0a0';ctx.beginPath();ctx.arc(d.x-2,d.y-2,2,0,Math.PI*2);ctx.fill()});
// target and start
ctx.fillStyle='#a9d6a0';ctx.beginPath();ctx.arc(L().goal.x,L().goal.y,19,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1d2917';ctx.beginPath();ctx.arc(L().goal.x,L().goal.y,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e8ad4e';ctx.font='10px DM Mono';ctx.fillText('FOSSIL CHAMBER',L().goal.x-55,L().goal.y-30);
ctx.fillStyle='#f3d9a9';ctx.beginPath();ctx.arc(125,s.level===1?320:390,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff4d9';ctx.beginPath();ctx.arc(121,s.level===1?316:386,4,0,Math.PI*2);ctx.fill();
if(s.ball){ctx.shadowColor='#ffc05b';ctx.shadowBlur=18;ctx.fillStyle='#ffd078';ctx.beginPath();ctx.arc(s.ball.x,s.ball.y,s.ball.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff0bd';ctx.beginPath();ctx.arc(s.ball.x-4,s.ball.y-4,4,0,Math.PI*2);ctx.fill()}
ctx.fillStyle='#e9c38b';ctx.font='11px DM Mono';ctx.fillText('LEVEL '+String(s.level).padStart(2,'0'),28,55);ctx.fillStyle='#b38a5e';ctx.font='10px DM Mono';ctx.fillText(s.level===1?'INTRODUCTORY CALIBRATION':'RESIN DRIP / ADVANCED ROUTE',28,73);
ctx.fillStyle='#382719';ctx.fillRect(28,500,904,8);ctx.fillStyle='#d99b43';ctx.fillRect(28,500,904*s.pressure,8);ctx.fillStyle='#c7a47c';ctx.font='9px DM Mono';ctx.fillText('RESIN HARDENING PRESSURE',28,490);ctx.fillText(Math.round(s.pressure*100)+'%',885,490);
}
function loop(t){const dt=Math.min((t-s.last)/1000||0,.04);s.last=t;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
})();