/* Page scrollbar, macOS-style overlay
   Browsers with "classic" scrollbars (Windows, macOS with a mouse attached, device-preview frames) reserve a strip
   on the right for the page scrollbar, and a transparent track there shows the white page background behind it.
   This hides the native page scrollbar and draws a thin floating thumb over the content instead: it appears while
   scrolling or when the pointer nears the right edge, fades out after a moment, and can be dragged.
   Scrollbars inside panels/lists (menus, dropdowns, modals) keep the global thin style. */
(function () {
  if (window.__reeSB) return; window.__reeSB = 1;
  var css = document.createElement("style");
  css.textContent =
    "html{scrollbar-width:none}html::-webkit-scrollbar{display:none;width:0;height:0}" +
    "#ree-sb{position:fixed;top:0;right:0;width:14px;height:100%;z-index:2147482990;pointer-events:none}" +
    "#ree-sb i{position:absolute;right:3px;width:6px;min-height:36px;border-radius:6px;background:rgba(70,80,100,.55);" +
    "box-shadow:0 0 0 1px rgba(255,255,255,.35);opacity:0;transition:opacity .35s ease,width .15s ease,right .15s ease,background-color .15s;pointer-events:auto;cursor:default}" +
    "#ree-sb.on i{opacity:1}#ree-sb i:hover,#ree-sb.drag i{width:9px;right:2px;background:rgba(45,52,68,.78)}" +
    "html.ree-lock #ree-sb{display:none}@media (pointer:coarse){#ree-sb{display:none}}";
  (document.head || document.documentElement).appendChild(css);

  var bar, th, t, drag = null;
  function de() { return document.scrollingElement || document.documentElement; }
  function upd() {
    if (!th) return;
    var s = de(), H = s.scrollHeight, V = innerHeight;
    if (H <= V + 2) { th.style.display = "none"; return; }
    th.style.display = "";
    var h = Math.max(36, V * V / H), y = (V - h) * (s.scrollTop / (H - V));
    th.style.height = h + "px"; th.style.transform = "translateY(" + y + "px)";
  }
  function show() { if (!bar) return; bar.classList.add("on"); clearTimeout(t); t = setTimeout(function () { if (!drag && !bar.matches(":hover")) bar.classList.remove("on"); }, 1100); }
  function init() {
    bar = document.createElement("div"); bar.id = "ree-sb"; bar.setAttribute("aria-hidden", "true");
    th = document.createElement("i"); bar.appendChild(th); document.body.appendChild(bar);
    addEventListener("scroll", function () { upd(); show(); }, { passive: true });
    addEventListener("resize", upd);
    if (window.ResizeObserver) new ResizeObserver(upd).observe(document.body);
    addEventListener("mousemove", function (e) { if (e.clientX > innerWidth - 24) show(); }, { passive: true });
    th.addEventListener("mouseenter", show);
    th.addEventListener("mousedown", function (e) {
      e.preventDefault(); var s = de();
      drag = { y: e.clientY, top: s.scrollTop }; bar.classList.add("drag", "on");
    });
    addEventListener("mousemove", function (e) {
      if (!drag) return; var s = de(), H = s.scrollHeight, V = innerHeight, h = Math.max(36, V * V / H);
      s.scrollTop = drag.top + (e.clientY - drag.y) * (H - V) / (V - h);
    });
    addEventListener("mouseup", function () { if (drag) { drag = null; bar.classList.remove("drag"); show(); } });
    upd(); setInterval(upd, 1000);
  }
  if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);
})();
