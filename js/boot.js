/* Membangun halaman dari data/site.json (struktur) lalu memuat app.js. */
(function () {
  var SVGNS = "http://www.w3.org/2000/svg";
  var FIX = { lineargradient: "linearGradient", viewbox: "viewBox", preserveaspectratio: "preserveAspectRatio" };
  function build(n, svg) {
    if (typeof n === "string") return document.createTextNode(n);
    var isSvg = svg || n.t === "svg", t = FIX[n.t] || n.t;
    var el = isSvg ? document.createElementNS(SVGNS, t) : document.createElement(t);
    var a = n.a || {};
    for (var k in a) { el.setAttribute(isSvg ? (FIX[k] || k) : k, a[k]); }
    (n.c || []).forEach(function (c) { el.appendChild(build(c, isSvg)); });
    return el;
  }
  function render(site) {
    document.documentElement.lang = site.head.lang;
    document.title = site.head.title;
    var root = document.getElementById("root"), f = document.createDocumentFragment();
    site.body.forEach(function (n) { f.appendChild(build(n, false)); });
    root.replaceWith(f);
    var s = document.createElement("script"); s.src = "js/app.js"; document.body.appendChild(s);
  }
  fetch("data/site.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () {
    return new Promise(function (res, rej) {
      if (window.SITE_DATA) return res(window.SITE_DATA);
      var s = document.createElement("script"); s.src = "data/site.js"; s.onload = function () { res(window.SITE_DATA); }; s.onerror = rej; document.head.appendChild(s);
    });
  }).then(render);
})();
