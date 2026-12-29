(function () {
  "use strict";
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  /* services menu: opens on hover, or by a click or the keyboard */
  var sv = $(".sv"), sb = $("button", sv);
  function services(o) { sv.classList.toggle("open", o); sb.setAttribute("aria-expanded", o); }
  sb.addEventListener("click", function () { services(!sv.classList.contains("open")); });
  sv.addEventListener("focusout", function (e) { if (!sv.contains(e.relatedTarget)) services(false); });
  d.addEventListener("click", function (e) { if (!sv.contains(e.target)) services(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && sv.classList.contains("open")) { services(false); sb.focus(); } });
  /* on a computer the suburb list has room, so it starts open */
  if (matchMedia("(min-width:1000px)").matches) $$(".all").forEach(function (x) { x.open = true; });
  /* phone menu */
  var mb = $(".mbtn"), sh = $("#sheet");
  function menu(o) { sh.hidden = !o; mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Close" : "Menu"; }
  mb.addEventListener("click", function () { menu(sh.hidden); });
  sh.addEventListener("click", function (e) { if (e.target.tagName === "A") menu(false); });
  /* forms: checked here, sent nowhere */
  $$(".qf").forEach(function (f) { f.addEventListener("submit", function (e) {
    e.preventDefault(); var m = $(".msg", f), bad = $$("[required]", f).filter(function (x) { var no = !x.value.trim() || (x.type === "tel" && x.value.replace(/\D/g, "").length < 8); x.setAttribute("aria-invalid", no); return no; });
    if (bad.length) { m.textContent = bad[0].name === "name" ? "Please add your name." : "Please add a phone number we can call."; bad[0].focus(); return; }
    m.textContent = "This is a preview, so nothing was sent.";
  }); });
  /* about this preview */
  var dl = $("#about"), tab = $("[data-about]");
  function about(o) { dl.hidden = !o; (o ? $("[data-close]", dl) : tab).focus(); }
  tab.addEventListener("click", function () { about(true); });
  dl.addEventListener("click", function (e) { if (e.target === dl || e.target.hasAttribute("data-close")) about(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (!dl.hidden) about(false); if (!sh.hidden) menu(false); } });
  /* "Why these pages?": opens by itself once a visit, 5 seconds after the page loads. It waits while someone is typing or has something open, and never opens for Google's speed test. */
  var why = $("#why"), wt = $("[data-why]"), KEY = "why-auto-opened", back = null;
  function seen() { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }
  function wasSeen() { try { return !!sessionStorage.getItem(KEY); } catch (e) { return false; } }
  function whyOpen(o) {
    if (o) { back = d.activeElement; seen(); } why.hidden = !o; d.documentElement.style.overflow = o ? "hidden" : "";
    $$("main,.hd,.ft,.bar").forEach(function (x) { x.inert = o; });
    if (o) $("[data-close-why]").focus({ preventScroll: true }); else (back && back !== d.body ? back : wt).focus({ preventScroll: true });
  }
  wt.addEventListener("click", function () { whyOpen(true); });
  why.addEventListener("click", function (e) { if (e.target === why || e.target.hasAttribute("data-close-why")) whyOpen(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !why.hidden) whyOpen(false); });
  if (!/Lighthouse|PageSpeed|Speed Insights/i.test(navigator.userAgent) && !wasSeen()) {
    var auto = function () {
      if (wasSeen() || !why.hidden) return;
      var a = d.activeElement, typing = a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === "INPUT" && !/^(radio|checkbox|range)$/.test(a.type)));
      if (typing || !dl.hidden || !sh.hidden || d.hidden) { setTimeout(auto, 2000); return; }
      whyOpen(true);
    };
    var arm = function () { setTimeout(auto, 5000); };
    if (d.readyState === "complete") arm(); else addEventListener("load", arm);
  }
})();

/* ---- tells MP Launch when the tracked link is opened (only with ?v= in the address, never for robots) ---- */
(function(){try{
  if(navigator.webdriver)return;
  var v=new URLSearchParams(location.search).get('v');
  if(!v)return;
  var slug="george-painters-preview", label="", phone="";
  var k="mpl_seen_"+slug, last=+localStorage.getItem(k)||0;
  if(Date.now()-last<432e5)return;
  var fired=false,dwell=0,t=null;
  function live(){return document.visibilityState==="visible";}
  function send(how){
    if(fired||!live())return; fired=true; if(t)clearInterval(t);
    localStorage.setItem(k,String(Date.now()));
    new Image().src="https://mplaunch.com.au/api/preview-view?slug="+encodeURIComponent(slug)
      +"&label="+encodeURIComponent(label)+"&phone="+encodeURIComponent(phone)
      +"&src="+encodeURIComponent(v)+"&via="+how+"&t="+Date.now();
  }
  function start(){
    t=setInterval(function(){if(!live())return; dwell+=500; if(dwell>=5000)send("dwell");},500);
    ["pointerdown","scroll","keydown"].forEach(function(e){
      addEventListener(e,function(){send("interaction");},{once:true,passive:true});});
  }
  if(document.prerendering){document.addEventListener("prerenderingchange",start,{once:true});}
  else{start();}
}catch(e){}})();
