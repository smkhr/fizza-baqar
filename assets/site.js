(function(){
var EVENT = new Date("2026-12-28T20:00:00+05:00");
var PHONE = "923002645295";
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Personalised guest name: ?to=Name  or  /i/Name-Here
var guest = "";
try{
var q = new URLSearchParams(location.search).get("to");
if(q) guest = q;
else{
var m = location.pathname.match(/^\/(?:i|to)\/([^\/?#]+)/);
if(m) guest = decodeURIComponent(m[1]).replace(/[-_+]+/g," ");
}
}catch(e){}
guest = guest.trim().slice(0,60);
if(guest){
document.getElementById("dearLabel").textContent = "Dear";
document.getElementById("guestName").textContent = guest;
var n = document.getElementById("rName"); if(n) n.value = guest;
}
// Open envelope
var cover = document.getElementById("cover");
function openInvite(){
if(cover.classList.contains("open")) return;
cover.classList.add("open");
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
var count = 1, gOut = document.getElementById("gCount");
gMinus.onclick = function(){ count = Math.max(1,count-1); gOut.textContent = count; };
gPlus.onclick = function(){ count = Math.min(20,count+1); gOut.textContent = count; };
[].forEach.call(document.querySelectorAll('input[name="att"]'), function(r){
r.addEventListener("change", function(){ document.getElementById("guestField").style.display = attYes.checked ? "" : "none"; });
});
document.getElementById("rsvpForm").addEventListener("submit", function(e){
e.preventDefault();
var name = rName.value.trim();
var err = document.getElementById("nameErr");
if(!name){ err.style.display="block"; rName.focus(); return; }
err.style.display="none";
var msg = attYes.checked
? "Assalam o Alaikum! This is " + name + ". InshaAllah I will attend the wedding of Fizza & Baqar on Monday, 28 December 2026" + (count>1 ? " — " + count + " guests in total." : ".") + " Congratulations!"
: "Assalam o Alaikum! This is " + name + ". Unfortunately I won't be able to attend the wedding of Fizza & Baqar on 28 December 2026. Heartfelt congratulations and duas for the couple!";
window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
toast(attYes.checked ? "Thank you! We can't wait to see you." : "Thank you for letting us know.");
});
function toast(t){ var el = document.getElementById("toast"); el.textContent = t; el.classList.add("show"); setTimeout(function(){ el.classList.remove("show"); }, 3200); }
// Gentle falling petals (a short shower on open, then occasional)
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
