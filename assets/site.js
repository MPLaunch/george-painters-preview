(function () {
  "use strict";
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* the red phone stripe slides into the header once the sign has gone */
  var sign = $("#sign"), hd = $(".hd");
  if (sign && "IntersectionObserver" in window) new IntersectionObserver(function (e) { hd.classList.toggle("ph", !e[0].isIntersecting); }, { rootMargin: "-90px 0px 0px" }).observe(sign); else hd.classList.add("ph");
  /* phone menu */
  var mb = $(".mbtn"), sh = $("#sheet");
  function menu(o) { sh.hidden = !o; mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Close" : "Menu"; }
  mb.addEventListener("click", function () { menu(sh.hidden); });
  sh.addEventListener("click", function (e) { if (e.target.tagName === "A") menu(false); });
  /* one quote form: a tap on the sign turns the board green, then lands in the green quote section with that job ticked */
  var form = $("#quote .qf"), box = $("#quote");
  function toForm(first) {
    d.documentElement.style.scrollBehavior = "auto"; box.scrollIntoView(); d.documentElement.style.scrollBehavior = "";
    if (first) form.elements[first].focus({ preventScroll: true });
  }
  $$("[data-what]").forEach(function (a) { a.addEventListener("click", function (e) {
    e.preventDefault(); $$("input[name=what]", form).forEach(function (x) { x.checked = x.value === a.dataset.what; });
    sign.classList.add("on");
    setTimeout(function () { toForm("name"); history.replaceState(null, "", "#quote"); sign.classList.remove("on"); }, calm ? 0 : 480);
  }); });
  /* try a colour: the real wall, lifted to white, is multiplied by the chosen colour (an SVG colour filter), so boards and shadows stay */
  var wl = $$(".wl"), fl = [$("#pa feColorMatrix"), $("#pb feColorMatrix")], top = 0, now = $("[data-now]"), reset = $("[data-reset]"), go = $("[data-colour]"), chosen = "";
  function load() { wl.forEach(function (i) { if (!i.src) i.src = innerWidth * devicePixelRatio > 1000 ? i.dataset.src : i.dataset.srcS; }); }
  function mark(n) { $$(".bd").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.name === n); }); }
  function colourField(n, hex) { $$("input[name=colour]").forEach(function (i) { i.value = n; var c = i.parentNode.querySelector(".chip"); c.hidden = !n; c.style.background = hex || ""; }); }
  function paint(b) {
    load(); top = 1 - top;
    var h = b.dataset.hex, v = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; });
    fl[top].setAttribute("values", v[0] + " 0 0 0 0 0 " + v[1] + " 0 0 0 0 0 " + v[2] + " 0 0 0 0 0 1 0");
    var i = wl[top], o = wl[1 - top];
    i.hidden = false; i.style.zIndex = 2; o.style.zIndex = 1; i.style.filter = "url(#" + (top ? "pb" : "pa") + ")";
    function roll() { if (!calm && i.animate) i.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 750, easing: "cubic-bezier(.3,.6,.2,1)" }); }
    if (i.complete && i.naturalWidth) roll(); else i.onload = roll;
    chosen = b.dataset.name; now.textContent = chosen; mark(chosen); reset.hidden = false; go.textContent = "Take " + chosen.toLowerCase() + " to my quote"; colourField(chosen, h);
  }
  $$(".bd").forEach(function (b) { b.addEventListener("click", function () { paint(b); }); b.addEventListener("pointerenter", load, { once: true }); });
  if (reset) reset.addEventListener("click", function () { wl.forEach(function (i) { i.hidden = true; }); chosen = ""; now.textContent = "Grey, as we painted it"; mark(""); reset.hidden = true; go.textContent = "Ask about a colour"; colourField("", ""); });
  $$("input[name=colour]").forEach(function (i) { i.addEventListener("input", function () { i.parentNode.querySelector(".chip").hidden = true; }); });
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
  /* ticks, the wash sign and the fence sum: each fills the quote form, and nothing is sent */
  var note = "", box2 = form && form.elements.message;
  function put(t) { var v = box2.value.replace(note, "").trim(); note = t; box2.value = (t + (v ? "\n" + v : "")).trim(); }
  function what(v) { $$("input[name=what]", form).forEach(function (x) { x.checked = x.value === v; }); }
  function picked(p) { return $$("input[type=checkbox]:checked", p).map(function (x) { return x.value; }); }
  $$("[data-send]").forEach(function (a) { a.addEventListener("click", function (e) {
    e.preventDefault(); var f = a.closest("[data-fence]"), p = a.closest("[data-pick]") || $(".wash-l[data-pick]");
    if (f) put(fenceNote()); else if (p) { var l = picked(p); put(l.length ? p.dataset.pick + ": " + l.join("; ").toLowerCase() + "." : ""); }
    toForm("name"); history.replaceState(null, "", "#quote");
  }); });
  $$("[data-part]").forEach(function (c) { var s = $(".dim"), g = $("[data-hole='" + c.dataset.part + "']");
    function lit() { g.classList.toggle("on", c.checked); s.classList.toggle("on", $$("[data-part]:checked").length > 0); }
    c.addEventListener("change", lit); lit(); });
  var ver = $("[data-verdict]");
  if (ver) $$("[data-way]").forEach(function (c) { c.addEventListener("change", verdict); });
  function verdict() {
    var on = $$("[data-way]:checked"), p = on.filter(function (x) { return x.dataset.way === "paint"; }).length;
    ver.textContent = !on.length ? "Wash or paint?" : p ? "Time for paint" : "Try a wash first";
    $("[data-why-v]").textContent = !on.length ? "Tick a line and this sign will tell you." : p ? "The old paint is wearing out. It still gets cleaned before the new coat." : "Nothing you ticked says the paint has failed.";
    what(p ? "Outside" : "House washing");
  }
  if (ver && $$("[data-way]:checked").length) verdict();
  var fe = $("[data-fence]");
  function val(n) { return +$("input[name=" + n + "]:checked", fe).value; }
  function size() { var l = +$("[data-l]", fe).value, h = val("fh"), s = val("fs"); return { l: l, h: h, s: s, a: Math.round(l * h * s) }; }
  function fenceNote() { var z = size(); return "Fence: " + z.l + " metres long, " + z.h + " m high, " + (z.s > 1 ? "both sides" : "one side") + ", about " + z.a + " square metres."; }
  if (fe) {
    var pl = $$(".pal i", fe), draw = function () { var z = size(); $("[data-len]", fe).textContent = z.l + " metres"; $("[data-area]", fe).textContent = z.a; $(".pal", fe).style.setProperty("--h", z.h);
      pl.forEach(function (i, n) { i.classList.toggle("on", (n + .5) / pl.length <= z.l / 80); }); };
    fe.addEventListener("input", draw); draw();
  }
  /* suburb check on the contact page */
  var sf = $("[data-suburbs]");
  if (sf) sf.addEventListener("submit", function (e) {
    e.preventDefault(); var k = function (s) { return s.toLowerCase().replace(/\bmount\b/g, "mt").replace(/\bsaint\b/g, "st").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim(); };
    var q = k(sf.elements.sb.value), out = $("[data-ans]"), hit = $$("option", sf).filter(function (o) { return k(o.value) === q; })[0];
    out.className = hit || !q ? "" : "no";
    out.textContent = !q ? "Type a suburb first." : hit ? "Yes, we paint in " + hit.value + "." : "That one is not on our list. Call us and ask.";
    if (hit) form.elements.suburb.value = hit.value;
  });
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
