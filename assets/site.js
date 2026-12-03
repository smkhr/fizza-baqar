(function(){
var EVENT = new Date("2026-12-28T20:00:00+05:00");
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Personalised guest name: ?to=Name  or  /i/Name-Here
var cover = document.getElementById("cover");

// ---- Background music (original composition, assets/wedding-music.mp3) ----
var music = new Audio("/assets/wedding-music.mp3");
music.loop = true; music.preload = "auto"; music.setAttribute("playsinline","");
var wantSound = true, fadeTimer, VOL = 0.55;
var mBtn = document.createElement("button");
mBtn.className = "music-btn show"; mBtn.type = "button";
mBtn.setAttribute("aria-label","Mute music");
mBtn.innerHTML = '<span class="mb-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><svg class="mb-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m16 9 5 6m0-6-5 6"/></svg>';
document.body.appendChild(mBtn);
function ui(){
  var playing = !music.paused && !music.muted;
  mBtn.classList.toggle("playing", playing);
  mBtn.classList.toggle("off", !wantSound);
  mBtn.setAttribute("aria-label", wantSound ? "Mute music" : "Play music");
  mBtn.setAttribute("aria-pressed", wantSound ? "false" : "true");
}
["play","playing","pause","volumechange"].forEach(function(ev){ music.addEventListener(ev, ui); });
function fadeIn(){
  clearInterval(fadeTimer);
  var t0 = Date.now();
  try{ music.volume = 0; }catch(e){}
  fadeTimer = setInterval(function(){
    var k = Math.min(1,(Date.now()-t0)/3000);
    try{ music.volume = VOL*k; }catch(e){}
    if(k>=1) clearInterval(fadeTimer);
  }, 50);
}
function start(){
  if(!wantSound) return;
  music.muted = false;
  if(!music.paused) return;
  var p = music.play();
  if(p && p.then) p.then(function(){ if(wantSound) fadeIn(); else stop(); }).catch(function(){ armUnlock(); });
  else fadeIn();
}
function stop(){
  clearInterval(fadeTimer);
  music.muted = true;           // silence immediately, even if a play() is still pending
  music.pause();
  ui();
}
mBtn.addEventListener("click", function(e){
  e.preventDefault(); e.stopPropagation();
  wantSound = !wantSound;
  if(wantSound) start(); else stop();
  ui();
});
// Browsers that block sound until the first interaction: start on the first tap/click/key
// anywhere except the mute button itself.
var unlockEvents = ["pointerdown","touchend","click","keydown"];
function unlock(e){
  if(e && e.target && e.target.closest && e.target.closest(".music-btn")) return;
  unlockEvents.forEach(function(ev){ document.removeEventListener(ev, unlock, true); });
  start();
}
function armUnlock(){ unlockEvents.forEach(function(ev){ document.addEventListener(ev, unlock, true); }); }
document.addEventListener("visibilitychange", function(){
  if(document.hidden){ if(!music.paused) { music.pause(); music._resume = true; } }
  else if(music._resume && wantSound){ music._resume = false; start(); }
});
ui();
start();   // try autoplay on load
function openInvite(){
if(cover.classList.contains("open")) return;
cover.classList.add("open");
start();
setTimeout(function(){ document.body.classList.remove("locked"); window.scrollTo(0,0); }, reduce ? 0 : 1500);
setTimeout(function(){ reveals.forEach(function(el){ if(inView(el)) el.classList.add("in"); }); startPetals(); }, reduce ? 0 : 1300);
}
document.getElementById("openBtn").addEventListener("click", openInvite);
document.addEventListener("keydown", function(e){ if((e.key==="Enter"||e.key===" ") && !cover.classList.contains("open") && document.activeElement===document.body){ e.preventDefault(); openInvite(); }});
// Reveal on scroll
var reveals = [].slice.call(document.querySelectorAll(".reveal"));
function inView(el){ var r = el.getBoundingClientRect(); return r.top < innerHeight*0.92 && r.bottom > 0; }
if("IntersectionObserver" in window){
var io = new IntersectionObserver(function(es){
es.forEach(function(e){ if(e.isIntersecting && cover.classList.contains("open")){ e.target.classList.add("in"); io.unobserve(e.target);} });
},{threshold:.12, rootMargin:"0px 0px -6% 0px"});
reveals.forEach(function(el){ io.observe(el); });
// re-check after open
cover.addEventListener("transitionend", function(){ reveals.forEach(function(el){ if(inView(el)) el.classList.add("in"); }); });
} else reveals.forEach(function(el){ el.classList.add("in"); });
// Calendar (Dec 2026 starts Tuesday)
var cal = document.getElementById("cal"), h = "";
["S","M","T","W","T","F","S"].forEach(function(d){ h += "<b>"+d+"</b>"; });
var first = new Date(2026,11,1).getDay();
for(var i=0;i<first;i++) h += "<span></span>";
for(var d=1; d<=31; d++) h += '<span'+(d===28?' class="hl" aria-label="28 December, wedding day"':'')+'>'+d+'</span>';
cal.innerHTML = h;
// Google Calendar link
var gcal = "https://calendar.google.com/calendar/render?action=TEMPLATE"
+ "&text=" + encodeURIComponent("Wedding — Fizza Abbas with Baqar Sajjad")
+ "&dates=20261228T150000Z/20261228T190000Z"
+ "&details=" + encodeURIComponent("Gathering 8:00 PM · Dinner 9:00 PM\nHosted by Mr & Mrs Syed Nadir Abbas Zaidi\nInvitation: " + location.origin)
+ "&location=" + encodeURIComponent("Venus Banquet, Near Baloch Colony Flyover, Karachi")
+ "&ctz=Asia/Karachi";
document.getElementById("gcal").href = gcal;
// Countdown
var els = {d:cdD,h:cdH,m:cdM,s:cdS};
function pad(n){ return (n<10?"0":"")+n; }
function tick(){
var diff = EVENT - new Date();
if(diff <= 0){ document.getElementById("cdBox").style.display="none"; document.getElementById("cdDone").style.display="block"; return; }
var s = Math.floor(diff/1000);
els.d.textContent = Math.floor(s/86400);
els.h.textContent = pad(Math.floor(s%86400/3600));
els.m.textContent = pad(Math.floor(s%3600/60));
els.s.textContent = pad(s%60);
setTimeout(tick, 1000 - (Date.now()%1000));
}
tick();
// RSVP
var petals = document.getElementById("petals");
var colors = ["#8ea79a","#5f8f9e","#b9cfc3","#e6d3a8","#2f7491"];
function petal(){
var p = document.createElement("span"); p.className = "petal";
var size = 8 + Math.random()*9;
p.style.cssText = "left:"+(Math.random()*100)+"vw;width:"+size+"px;height:"+size+"px;background:"+colors[Math.floor(Math.random()*colors.length)]+";--dx:"+(Math.random()*160-80)+"px;--rot:"+(Math.random()*720-360)+"deg;animation-duration:"+(7+Math.random()*6)+"s";
petals.appendChild(p);
setTimeout(function(){ p.remove(); }, 14000);
}
function startPetals(){
if(reduce) return;
for(var i=0;i<18;i++) setTimeout(petal, i*160);
setInterval(function(){ if(!document.hidden && petals.childElementCount < 10) petal(); }, 2600);
}
})();
