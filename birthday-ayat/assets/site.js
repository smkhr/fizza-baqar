(function(){
var EVENT = new Date("2026-12-22T20:00:00+05:00");
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var intro = document.getElementById("intro");
var reveals = [].slice.call(document.querySelectorAll(".reveal"));
function inView(el){ var r = el.getBoundingClientRect(); return r.top < innerHeight*0.92 && r.bottom > 0; }

// ---- Music (original music-box arrangement: assets/birthday-music.mp3) ----
var music = new Audio("/assets/birthday-music.mp3");
music.loop = true; music.preload = "auto"; music.setAttribute("playsinline","");
var wantSound = true, fadeTimer, VOL = 0.6;
var mBtn = document.createElement("button");
mBtn.className = "music-btn"; mBtn.type = "button";
mBtn.innerHTML = '<span class="mb-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><svg class="mb-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m16 9 5 6m0-6-5 6"/></svg>';
document.body.appendChild(mBtn);
function ui(){
  mBtn.classList.toggle("playing", !music.paused && !music.muted);
  mBtn.classList.toggle("off", !wantSound);
  mBtn.setAttribute("aria-label", wantSound ? "Mute music" : "Play music");
  mBtn.setAttribute("aria-pressed", wantSound ? "false" : "true");
}
["play","playing","pause","volumechange"].forEach(function(ev){ music.addEventListener(ev, ui); });
function fadeIn(){
  clearInterval(fadeTimer); var t0 = Date.now();
  try{ music.volume = 0; }catch(e){}
  fadeTimer = setInterval(function(){
    var k = Math.min(1,(Date.now()-t0)/2500);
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
function stop(){ clearInterval(fadeTimer); music.muted = true; music.pause(); ui(); }
mBtn.addEventListener("click", function(e){
  e.preventDefault(); e.stopPropagation();
  wantSound = !wantSound;
  if(wantSound) start(); else stop();
  ui();
});
var unlockEvents = ["pointerdown","touchend","click","keydown"];
function unlock(e){
  if(e && e.target && e.target.closest && e.target.closest(".music-btn")) return;
  unlockEvents.forEach(function(ev){ document.removeEventListener(ev, unlock, true); });
  start();
}
function armUnlock(){ unlockEvents.forEach(function(ev){ document.addEventListener(ev, unlock, true); }); }
document.addEventListener("visibilitychange", function(){
  if(document.hidden){ if(!music.paused){ music.pause(); music._resume = true; } }
  else if(music._resume && wantSound){ music._resume = false; start(); }
});
ui(); start();

// ---- Confetti ----
var cv = document.getElementById("confetti"), cx = cv.getContext("2d"), parts = [], raf;
function sizeCv(){ var d = Math.min(2, window.devicePixelRatio||1); cv.width = innerWidth*d; cv.height = innerHeight*d; cx.setTransform(d,0,0,d,0,0); }
function burst(){
  if(reduce) return; sizeCv();
  var cols = ["#e0607f","#f4b6c6","#c49a4f","#f3d99a","#d7a3df","#ffffff","#b8405e"];
  for(var i=0;i<150;i++){
    var a = Math.random()*Math.PI*2, s = 4 + Math.random()*9;
    parts.push({x:innerWidth/2, y:innerHeight*0.5, vx:Math.cos(a)*s, vy:Math.sin(a)*s - 6, g:.22+Math.random()*.1, r:Math.random()*6.28, vr:(Math.random()-.5)*.3,
      w:5+Math.random()*6, h:8+Math.random()*8, c:cols[i%cols.length], heart:i%9===0, life:0});
  }
  cancelAnimationFrame(raf); tick();
}
function heart(x,y,s){ cx.beginPath(); cx.moveTo(x,y+s*.3); cx.bezierCurveTo(x,y,x-s*.5,y,x-s*.5,y+s*.3); cx.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s); cx.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3); cx.bezierCurveTo(x+s*.5,y,x,y,x,y+s*.3); cx.fill(); }
function tick(){
  cx.clearRect(0,0,innerWidth,innerHeight);
  parts = parts.filter(function(p){ return p.y < innerHeight+40 && p.life < 420; });
  parts.forEach(function(p){
    p.vx *= .99; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
    cx.save(); cx.translate(p.x,p.y); cx.rotate(p.r); cx.fillStyle = p.c;
    if(p.heart) heart(0,-6,12); else cx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)));
    cx.restore();
  });
  if(parts.length) raf = requestAnimationFrame(tick); else cx.clearRect(0,0,innerWidth,innerHeight);
}

// ---- Open the gift ----
function openInvite(){
  if(intro.classList.contains("open")) return;
  intro.classList.add("open");
  start();
  setTimeout(burst, reduce ? 0 : 450);
  setTimeout(function(){ document.body.classList.remove("locked"); window.scrollTo(0,0); }, reduce ? 0 : 1600);
  setTimeout(function(){ reveals.forEach(function(el){ if(inView(el)) el.classList.add("in"); }); }, reduce ? 0 : 1400);
}
document.getElementById("openBtn").addEventListener("click", openInvite);

// ---- Reveal on scroll ----
if("IntersectionObserver" in window){
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting && intro.classList.contains("open")){ e.target.classList.add("in"); io.unobserve(e.target); } });
  },{threshold:.12, rootMargin:"0px 0px -6% 0px"});
  reveals.forEach(function(el){ io.observe(el); });
} else reveals.forEach(function(el){ el.classList.add("in"); });

// ---- Calendar link ----
document.getElementById("gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE"
  + "&text=" + encodeURIComponent("Ayat Fatima's First Birthday")
  + "&dates=20261222T150000Z/20261222T180000Z"
  + "&details=" + encodeURIComponent("Cake Cutting 8:00 PM · Dinner 10:00 PM\nInvitation: " + location.origin)
  + "&location=" + encodeURIComponent("Royal Inn Ballroom, Plot # 12-D, Shahra-e-Faisal, Block 6 PECHS, Karachi")
  + "&ctz=Asia/Karachi";

// ---- Countdown ----
var els = {d:document.getElementById("cdD"),h:document.getElementById("cdH"),m:document.getElementById("cdM"),s:document.getElementById("cdS")};
function pad(n){ return (n<10?"0":"")+n; }
(function tick2(){
  var diff = EVENT - new Date();
  if(diff <= 0){ document.getElementById("cdBox").style.display="none"; document.getElementById("cdDone").style.display="block"; return; }
  var s = Math.floor(diff/1000);
  els.d.textContent = Math.floor(s/86400); els.h.textContent = pad(Math.floor(s%86400/3600));
  els.m.textContent = pad(Math.floor(s%3600/60)); els.s.textContent = pad(s%60);
  setTimeout(tick2, 1000 - (Date.now()%1000));
})();
})();
