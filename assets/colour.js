/* Try a colour (exterior painting page only). The real wall, lifted to white, is multiplied by the chosen colour, so boards and shadows stay. The colour goes into the quote form. */
(function () {
  "use strict";
  var d = document, $ = function (s) { return d.querySelector(s); }, all = [].slice.call(d.querySelectorAll(".bd"));
  var wall = $(".wl"), mix = $("#pa feColorMatrix"), now = $("[data-now]"), reset = $("[data-reset]"), go = $("[data-colour]"), field = $("input[name=colour]"), chip = $(".chip");
  function load() { if (!wall.src) wall.src = innerWidth * devicePixelRatio > 1000 ? wall.dataset.src : wall.dataset.srcS; }
  function set(name, hex) {
    all.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.name === name); });
    now.textContent = name || "Grey, as we painted it"; reset.hidden = !name; wall.hidden = !name;
    go.textContent = name ? "Take " + name.toLowerCase() + " to my quote" : "Ask about a colour";
    field.value = name; chip.hidden = !name; chip.style.background = hex;
  }
  all.forEach(function (b) {
    b.addEventListener("pointerenter", load, { once: true });
    b.addEventListener("click", function () {
      load(); var h = b.dataset.hex, v = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; });
      mix.setAttribute("values", v[0] + " 0 0 0 0 0 " + v[1] + " 0 0 0 0 0 " + v[2] + " 0 0 0 0 0 1 0");
      wall.style.filter = "none"; void wall.offsetWidth; wall.style.filter = "url(#pa)"; set(b.dataset.name, h);
    });
  });
  reset.addEventListener("click", function () { set("", ""); });
  field.addEventListener("input", function () { chip.hidden = true; });
})();
