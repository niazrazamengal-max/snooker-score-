(()=>{
"use strict";
const $=id=>document.getElementById(id), chooser=$("modeChooser"), root=$("frameApp"), century=document.querySelector(".app");
const KEY="snooker-frame-mode-v1", seq=[["Yellow",2,"yellow"],["Green",3,"green"],["Brown",4,"brown"],["Blue",5,"blue"],["Pink",6,"pink"],["Black",7,"black"]];
const fresh=()=>({names:["",""],redsStart:15,reds:15,scores:[0,0],break:0,active:null,phase:"reds",finalIndex:0,events:[],lastBreak:null,startAt:null,elapsed:0,ended:false,winner:null,decidingFor:null,setup:true});
let f=fresh(),ticker=null;
try{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&Array.isArray(v.names)&&Array.isArray(v.scores)){f=Object.assign(fresh(),v);f.names=[String(v.names[0]||""),String(v.names[1]||"")];f.scores=[Math.max(0,+v.scores[0]||0),Math.max(0,+v.scores[1]||0)];f.redsStart=Math.min(15,Math.max(1,+f.redsStart||15));f.reds=Math.min(f.redsStart,Math.max(0,+f.reds||0));f.events=Array.isArray(v.events)?v.events.slice(-100):[];f.active=[0,1].includes(v.active)?v.active:null;}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(f))}catch(e){}};
const nm=i=>f.names[i]||("Player "+(i+1)), esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const secs=()=>Math.max(0,Math.floor((f.elapsed||0)+(f.startAt&&!f.ended?(Date.now()-f.startAt)/1000:0)));
const clock=()=>{let n=secs();return [Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(x=>String(x).padStart(2,"0")).join(":")};
function tick(){if(ticker)clearInterval(ticker);ticker=setInterval(()=>{const t=$("frameTimer");if(t)t.textContent=clock();save()},1000)}
function log(player,ball,points,total,kind){f.events.push({player,ball,points,total,kind:kind||"pot"});f.events=f.events.slice(-100)}
function closeBreak(i){if(f.break>0)f.lastBreak={player:nm(i),points:f.break};f.break=0}
function begin(names,reds){f=fresh();f.names=names;f.redsStart=reds;f.reds=reds;f.startAt=Date.now();f.setup=false;save();tick();draw()}
function reset(){if(ticker)clearInterval(ticker);f=fresh();save();draw()}
function finish(i){if(f.scores[0]===f.scores[1]){f.phase="deciding-black";f.decidingFor=1-i;closeBreak(i);f.active=null}else{f.ended=true;f.winner=f.scores[0]>f.scores[1]?0:1;f.elapsed=secs();f.startAt=null;closeBreak(i);f.active=null;if(ticker)clearInterval(ticker)}}
function pot(ball){if(f.setup||f.ended||f.active===null)return;let i=f.active;
 if(f.phase==="deciding-black"){f.winner=i;f.ended=true;f.elapsed=secs();f.startAt=null;f.scores[i]+=7;log(nm(i),"Deciding Black Ball",7,f.scores[i],"winner");closeBreak(i);f.active=null;if(ticker)clearInterval(ticker);save();draw();return}
 if(f.phase==="reds"){if(ball[0]!=="Red")return;f.scores[i]++;f.break++;f.reds--;log(nm(i),"Red Ball",1,f.scores[i]);f.phase="colour-choice"}
 else if(f.phase==="colour-choice"){if(ball[0]==="Red")return;f.scores[i]+=ball[1];f.break+=ball[1];log(nm(i),ball[0]+" Ball",ball[1],f.scores[i]);if(f.reds>0)f.phase="reds";else{f.phase="final-colours";f.finalIndex=0}}
 else if(f.phase==="final-colours"){let expected=seq[f.finalIndex];if(!expected||ball[0]!==expected[0])return;f.scores[i]+=ball[1];f.break+=ball[1];log(nm(i),ball[0]+" Ball",ball[1],f.scores[i]);if(f.finalIndex===5)finish(i);else f.finalIndex++}
 save();draw()}
function miss(){if(f.active===null||f.ended)return;let i=f.active;closeBreak(i);log(nm(i),"Miss",0,f.scores[i],"miss");f.active=null;if(f.phase==="deciding-black")f.decidingFor=1-i;else if(f.reds>0&&f.phase==="colour-choice")f.phase="reds";save();draw()}
function foul(points){if(f.active===null||f.ended)return;let i=f.active,j=1-i;f.scores[j]+=points;log(nm(i),"Foul · "+points+" points",points,f.scores[j],"foul");closeBreak(i);f.active=null;if(f.phase==="deciding-black")f.decidingFor=j;else if(f.reds>0&&f.phase==="colour-choice")f.phase="reds";save();draw()}
function choose(i){if(f.setup||f.ended)return;if(f.phase==="deciding-black"&&i!==f.decidingFor)return;if(f.active===i)return;if(f.active!==null){closeBreak(f.active);if(f.reds>0&&f.phase==="colour-choice")f.phase="reds"}f.active=i;save();draw()}
function modes(){root.style.display="none";century.classList.remove("century-visible");chooser.style.display="flex"}
function open(to){chooser.style.display="none";if(to==="century"){root.style.display="none";century.classList.add("century-visible")}else{century.classList.remove("century-visible");root.style.display="block";draw()}}
function draw(){
 if(f.setup){
 root.innerHTML='<header><h1>SNOOKER ARENA</h1><p class="author">Niaz Raza Mengal</p><button class="switch" id="switchMode">SWITCH MODE</button></header><section class="panel setup"><h2>NEW FRAME</h2><label>PLAYER 1 NAME<input id="p1" maxlength="22" value="'+esc(f.names[0])+'"></label><label>PLAYER 2 NAME<input id="p2" maxlength="22" value="'+esc(f.names[1])+'"></label><label>NUMBER OF REDS<select id="redCount">'+Array.from({length:15},(_,i)=>15-i).map(n=>'<option value="'+n+'" '+(n===f.redsStart?"selected":"")+'>'+n+' Reds</option>').join("")+'</select></label><button class="action" id="startFrame">START FRAME</button><button class="action" id="backModes">BACK TO MODES</button></section>';
 $("switchMode").onclick=modes;$("backModes").onclick=modes;$("startFrame").onclick=()=>{let a=$("p1").value.trim(),b=$("p2").value.trim();if(!a||!b){alert("Please enter both player names.");return}begin([a.slice(0,22),b.slice(0,22)],+$("redCount").value)};return}
 let prompt=f.ended?"FRAME COMPLETE":f.phase==="deciding-black"?"DECIDING BLACK · 7 POINTS":f.phase==="reds"?"NEXT BALL: RED · 1 POINT":f.phase==="colour-choice"?"POT A COLOUR · THEN RED IF REDS REMAIN":"FINAL COLOUR: "+(seq[f.finalIndex]||[])[0];
 let balls=[];if(!f.ended){if(f.phase==="reds")balls=[["Red",1,"red"]];else if(f.phase==="colour-choice")balls=seq;else if(f.phase==="final-colours")balls=[seq[f.finalIndex]];else balls=[["Black",7,"black"]]}
 let feed=f.events.length?f.events.slice().reverse().map(e=>'<div class="feed-row"><strong>'+esc(e.player)+'</strong><span>'+esc(e.ball)+(e.kind==="foul"?" FOUL":e.kind==="miss"?" MISS":" +"+e.points)+'</span><strong>'+e.total+'</strong></div>').join(""):'<div class="small">No frame events yet.</div>';
 root.innerHTML='<header><h1>SNOOKER ARENA</h1><p class="author">Niaz Raza Mengal</p><button class="switch" id="switchMode">SWITCH MODE</button></header><section class="panel"><div class="status">FRAME TIMER <strong id="frameTimer">'+clock()+'</strong></div><div class="players">'+[0,1].map(i=>'<button class="player '+(f.active===i?"active":"")+'" data-player="'+i+'" '+(f.ended||(f.phase==="deciding-black"&&f.decidingFor!==i)?"disabled":"")+'><span class="small">PLAYER '+(i+1)+(f.active===i?" · PLAYING":"")+'</span><span class="score">'+f.scores[i]+'</span><strong>'+esc(nm(i))+'</strong></button>').join("")+'</div><div class="status" style="margin-top:10px">'+prompt+'</div><div class="small" style="text-align:center">REDS REMAINING: '+f.reds+' / '+f.redsStart+' · CURRENT BREAK: '+f.break+'</div>'+(f.lastBreak?'<div class="banner">LAST BREAK — '+esc(f.lastBreak.player)+' — '+f.lastBreak.points+' POINTS</div>':"")+'</section>'+
 (!f.ended?'<section class="panel"><div class="ball-grid">'+balls.map(b=>'<button class="ball-btn" data-ball="'+b[0]+'" '+(f.active===null?"disabled":"")+'><span class="ball '+b[2]+'">'+b[1]+'</span>'+b[0]+'</button>').join("")+'</div><div class="actions" style="margin-top:13px"><button class="action" id="miss" '+(f.active===null?"disabled":"")+'>MISS / TURN OVER</button><button class="action" id="foulBtn" '+(f.active===null?"disabled":"")+'>FOUL</button></div><div id="foulChoices" class="actions" style="display:none;margin-top:8px">'+[1,2,3,4,5,6,7].map(n=>'<button class="action" data-foul="'+n+'">'+n+'</button>').join("")+'</div></section>':'<section class="panel"><div class="winner">'+(f.winner===null?"FRAME TIED":esc(nm(f.winner))+" 🏆")+'</div><div class="status">FRAME DURATION: '+clock()+'</div></section>')+
 '<section class="panel"><div class="status">LIVE FRAME FEED</div><div class="feed">'+feed+'</div></section><section class="actions"><button class="action" id="resetFrame">RESET FRAME</button><button class="action" id="backModes2">BACK TO MODES</button></section>';
 $("switchMode").onclick=modes;$("backModes2").onclick=modes;$("resetFrame").onclick=()=>{if(confirm("Reset this frame? Player names will need to be entered again."))reset()};
 root.querySelectorAll("[data-player]").forEach(b=>b.onclick=()=>choose(+b.dataset.player));
 root.querySelectorAll("[data-ball]").forEach(b=>b.onclick=()=>{let ball=seq.concat([["Red",1,"red"]]).find(x=>x[0]===b.dataset.ball);if(ball)pot(ball)});
 if($("miss"))$("miss").onclick=miss;if($("foulBtn"))$("foulBtn").onclick=()=>{$("foulChoices").style.display=$("foulChoices").style.display==="flex"?"none":"flex"};
 root.querySelectorAll("[data-foul]").forEach(b=>b.onclick=()=>foul(+b.dataset.foul));
 tick();save()
}
$("openCentury").onclick=()=>open("century");$("openFrame").onclick=()=>open("frame");
const hdr=century.querySelector("header");if(hdr&&!$("centurySwitch")){let b=document.createElement("button");b.id="centurySwitch";b.type="button";b.textContent="SWITCH MODE";b.style.cssText="position:absolute;right:8px;top:8px;border:1px solid #d7b44d;border-radius:7px;background:#f5c542;color:#173c2b;font-size:9px;font-weight:900;padding:6px";hdr.style.position="relative";hdr.appendChild(b);b.onclick=modes}
if(f.startAt&&!f.ended&&!f.setup)tick();draw()
})();