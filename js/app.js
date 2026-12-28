/* Berita Terkini Surakarta. Tanpa pustaka, tanpa server: baca data/news.json lalu gambar halaman. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var safeUrl = function (u) { return /^https?:\/\//i.test(u) ? u : "#"; };

  /* ---------- ikon (garis, satu gaya) ---------- */
  var IC = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
    heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.5 3 4 3s3-1 4-3M9 9.5h.01M15 9.5h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 6l9 7 9-7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>',
    loupe: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6M11 8v6"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    pause: '<path d="M8 4v16M16 4v16"/>',
    prev: '<path d="M19 4L9 12l10 8zM5 4v16"/>',
    next: '<path d="M5 4l10 8-10 8zM19 4v16"/>',
    flag: '<path d="M5 21V4M5 4h13l-2 4 2 4H5"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    car: '<path d="M3 13l2-5h14l2 5v5h-3v-2H6v2H3z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
    siren: '<path d="M7 18v-6a5 5 0 0 1 10 0v6M4 18h16M12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>',
    building: '<path d="M4 21V9l8-6 8 6v12M9 21v-6h6v6M8 11h2M14 11h2"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 11a3.5 3.5 0 0 1-.5 7z"/>',
    rain: '<path d="M7 14a4 4 0 0 1-.5-8A6 6 0 0 1 18 7a3.5 3.5 0 0 1-.5 7zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    book: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/>',
    health: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11zM12 9v5M9.5 11.5h5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.7 1.7 0 0 1 0 3.4h-3a1.7 1.7 0 0 0 0 3.4h4.5"/>',
    spark: '<path d="M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  function icon(n, cls) { return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || IC.doc) + "</svg>"; }
  function hydrate(root) { $$("svg[data-i]", root).forEach(function (s) { s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.innerHTML = IC[s.getAttribute("data-i")] || ""; }); }

  var CAT = {
    "Kriminal": { i: "siren", c: ["#ff7cc8", "#b890f5"] },
    "Lalu Lintas": { i: "car", c: ["#7fb6ff", "#9fe9de"] },
    "Bencana & Cuaca": { i: "cloud", c: ["#8fd5ff", "#cdbcff"] },
    "Pemkot & Politik": { i: "building", c: ["#b890f5", "#ff9fd8"] },
    "Ekonomi": { i: "coin", c: ["#ffd96e", "#ffb5dc"] },
    "Budaya & Wisata": { i: "spark", c: ["#ff9fd8", "#ffe58c"] },
    "Olahraga": { i: "ball", c: ["#8fe3b9", "#a3d2ff"] },
    "Pendidikan": { i: "book", c: ["#a2b6ff", "#ffd3ee"] },
    "Kesehatan": { i: "health", c: ["#ff9fae", "#ffd3ee"] },
    "Umum": { i: "doc", c: ["#cbbcff", "#b0eaff"] }
  };
  var CATS = Object.keys(CAT);

  /* ---------- simpanan di browser ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("bts_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("bts_" + k, JSON.stringify(v)); } catch (e) { } }
  };
  var saved = new Set(store.get("saved", []));
  var read = new Set(store.get("read", []));
  var recent = store.get("recent", []);
  var lastVisit = store.get("last", null);
  var lastVisitBoot = lastVisit;
  var closedWins = new Set();

  /* ---------- keadaan ---------- */
  var ALL = [], BY = {}, UPDATED = null;
  var S = { scope: "all", cat: "", kec: "", place: "", topic: "", q: "", sort: "new", saved: false, shown: 25 };
  var viewList = [], vIdx = 0, vZoom = 1, heroList = [], heroIdx = 0, playList = [], playIdx = 0, playOn = true, quickList = [], qIdx = 0;

  /* ---------- util ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ago(iso) {
    var m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (m < 2) return "baru saja"; if (m < 60) return m + " mnt lalu";
    var h = Math.round(m / 60); if (h < 24) return h + " jam lalu";
    return Math.round(h / 24) + " hari lalu";
  }
  function wib(iso, long) {
    try { return new Date(iso).toLocaleString("id-ID", long ? { timeZone: "Asia/Jakarta", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" } : { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(/\./g, ":") + " WIB"; } catch (e) { return iso; }
  }
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2200); }
  function burst(x, y) {
    for (var i = 0; i < 9; i++) {
      var b = document.createElement("span"); b.className = "burst"; b.textContent = i % 2 ? "\u2726" : "\u2665";
      b.style.left = x + "px"; b.style.top = y + "px";
      b.style.setProperty("--dx", (Math.random() * 160 - 80) + "px"); b.style.setProperty("--dy", (Math.random() * -130 - 20) + "px");
      b.style.color = ["#ee3f73", "#9a6fe6", "#4c7cf3", "#ffb300"][i % 4];
      document.body.appendChild(b); setTimeout(function (el) { el.remove(); }.bind(null, b), 950);
    }
  }
  function fresh(it) { return lastVisitBoot && it.published > lastVisitBoot; }

  /* ---------- gambar kartu (dibuat dengan kode) ---------- */
  function art(it, o) {
    var place = (it.places && it.places[0]) || it.kec || "";
    return '<div class="art has-photo"><img class="photo-img" loading="lazy" referrerpolicy="no-referrer" src="' + esc(/^data\/img\/[\w.-]+$/.test(it.img) || /^data:image\//.test(it.img) ? it.img : safeUrl(it.img)) + '" alt="' + esc(it.title) + '">' + (place ? '<span class="place">' + esc(place) + "</span>" : "") + "</div>";
  }

  /* ---------- logo (digambar dengan JS) ---------- */
  function drawLogo() {
    var t = function (txt, x, y, sz, id) { return '<text id="' + id + '" x="' + x + '" y="' + y + '" font-family="Inter, system-ui, sans-serif" font-weight="900" font-size="' + sz + '" letter-spacing="-3">' + txt + "</text>"; };
    var defs = "<defs>" + t("Berita", 10, 58, 66, "l1") + t("Terkini", 10, 118, 66, "l2") + t("Surakarta", 10, 160, 44, "l3") +
      '<linearGradient id="lgx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#fde3ea"/><stop offset="1" stop-color="#ee3f73"/></linearGradient></defs>';
    var layer = function (id) { return '<use href="#' + id + '" fill="#26224f" stroke="#26224f" stroke-width="15" stroke-linejoin="round"/><use href="#' + id + '" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><use href="#' + id + '" fill="url(#lgx)" stroke="#ee3f73" stroke-width="1.2"/>'; };
    var spark = '<path d="M262 8l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#9a6fe6" stroke="#26224f" stroke-width="3" stroke-linejoin="round"/><path d="M290 70l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#7fb6ff" stroke="#26224f" stroke-width="2.4" stroke-linejoin="round"/>';
    $("#logo").innerHTML = '<svg viewBox="0 0 310 172" role="img" aria-label="Berita Terkini Surakarta">' + defs + layer("l1") + layer("l2") + layer("l3") + spark + "</svg>";
  }

  /* ---------- data ---------- */
  function load() {
    return fetch("data/news.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () {
      return new Promise(function (res, rej) {
        if (window.NEWS_DATA) return res(window.NEWS_DATA);
        var s = document.createElement("script"); s.src = "data/news.js"; s.onload = function () { res(window.NEWS_DATA); }; s.onerror = rej; document.head.appendChild(s);
      });
    });
  }
  function ingest(d) {
    LASTD = d;
    ALL = mineItems().concat(d.items || []).filter(function (i) { return i && i.title && i.url && i.img; });
    BY = {}; ALL.forEach(function (i) { BY[i.id] = i; i.places = i.places || []; i.topics = i.topics || []; i.also = i.also || []; i.hot = i.hot || 1; });
    UPDATED = d.updated;
  }
  var LASTD = null;
  function mineItems() { return (store.get("mine_items", []) || []).map(function (i) { i.scope = "kota"; return i; }); }
  function kota() { return ALL.slice(); }
  function score(i) { var hrs = (Date.now() - new Date(i.published)) / 36e5; return i.hot * 4 + Math.max(0, 24 - hrs) / 3 + (i.strict ? 1 : 0) + (i.places.length ? 1 : 0); }
  function filtered() {
    var q = S.q.trim().toLowerCase();
    var L = ALL.filter(function (i) {
      if (S.saved) return saved.has(i.id);
      if (S.scope === "kota" && i.scope !== "kota") return false;
      if (S.cat && i.cat !== S.cat) return false;
      if (S.kec && i.kec !== S.kec) return false;
      if (S.place && i.places.indexOf(S.place) < 0) return false;
      if (S.topic && i.topics.indexOf(S.topic) < 0) return false;
      if (q && (i.title + " " + i.source + " " + i.places.join(" ") + " " + i.topics.join(" ") + " " + i.kec).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (S.sort === "hot") L.sort(function (a, b) { return score(b) - score(a); });
    return L;
  }

  /* ---------- bagian halaman ---------- */
  function renderTicker() {
    var L = kota().slice(0, 14);
    $("#tickerTrack").innerHTML = L.map(function (i) { return '<a href="' + esc(safeUrl(i.url)) + '" target="_blank" rel="noopener">' + esc(i.title) + " (" + esc(i.source) + ")</a>"; }).join("");
    $("#marq2").innerHTML = "<b>" + ["gratis tanpa login", "diperbarui tiap 30 menit", "tiap kartu menyebut media dan jam", "tahan kartu untuk menyimpan", "klik gambar untuk memperbesar"].map(function (x) { return "\u2726 " + x.toUpperCase() + " "; }).join("   ") + "</b>";
    $("#updatedAt").textContent = UPDATED ? "diperbarui " + ago(UPDATED) : "";
  }
  function renderCats() {
    var base = S.scope === "kota" ? kota() : ALL, cnt = {};
    base.forEach(function (i) { cnt[i.cat] = (cnt[i.cat] || 0) + 1; });
    var h = '<li><button type="button" data-cat="" class="' + (!S.cat ? "on" : "") + '">' + icon("star") + "semua kategori<span class=\"n\">" + base.length + "</span></button></li>";
    h += CATS.filter(function (c) { return cnt[c]; }).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (c) {
      return '<li><button type="button" data-cat="' + esc(c) + '" class="' + (S.cat === c ? "on" : "") + '">' + icon(CAT[c].i) + esc(c) + '<span class="n">' + cnt[c] + "</span></button></li>";
    }).join("");
    $("#catLinks").innerHTML = h;
    $("#footCats").innerHTML = CATS.map(function (c) { return '<button type="button" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
  }
  function greeting() { var h = +new Date().toLocaleString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false }); return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam"; }
  function renderWelcome() {
    var today = Array.from(read).filter(function (id) { return BY[id]; }).length;
    var egg = '<img class="stk egg" src="assets/stickers/chrome-02.png" alt="">';
    $("#welcome").innerHTML = '<b class="h">Halo, warga Solo</b><p>' + greeting() + ".</p>" +
      '<div class="stat"><span>' + kota().length + ' berita Soloraya</span><span>' + today + ' sudah dibaca</span></div>' + egg;
  }
  function renderHero() {
    heroList = kota().filter(function (i) { return (Date.now() - new Date(i.published)) < 864e5; }).sort(function (a, b) { return score(b) - score(a); }).slice(0, 5);
    if (!heroList.length) heroList = kota().slice(0, 5);
    heroIdx = 0; drawHero();
  }
  function drawHero() {
    var it = heroList[heroIdx]; if (!it) { $("#headBody").innerHTML = '<p class="empty">belum ada berita</p>'; return; }
    $("#headTitleBar").textContent = "berita utama";
    $("#headBody").innerHTML = '<div class="hl" data-act="zoom" data-id="' + it.id + '"><div class="badge">' + (it.hot > 1 ? '<span class="pill hot">' + icon("bolt") + "dibahas " + it.hot + " media</span>" : "") + '<span class="pill cat">' + esc(it.cat) + "</span>" + (it.kec ? '<span class="pill kec">' + esc(it.kec) + "</span>" : "") + "</div>" + art(it, { k: "h" }) +
      '<div class="hl-nav"><button type="button" data-hero="-1" aria-label="Sebelumnya">&lsaquo;</button><button type="button" data-hero="1" aria-label="Berikutnya">&rsaquo;</button></div></div>' +
      '<div class="hl-cap"><h2>' + esc(it.title) + '</h2><div class="meta"><span class="src">' + esc(it.source) + "</span><span>" + ago(it.published) + '</span></div><div class="dots">' + heroList.map(function (_, k) { return '<i class="' + (k === heroIdx ? "on" : "") + '"></i>'; }).join("") + "</div></div>";
  }
  function renderMsg() {
    var n = lastVisitBoot ? kota().filter(function (i) { return i.published > lastVisitBoot; }).length : kota().length;
    $("#msgBody").innerHTML = '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" stroke="currentColor" stroke-width="2"/></svg><div class="col"><p>' + (lastVisitBoot ? "Ada <b>" + n + " berita baru</b> sejak kamu terakhir mampir." : "Selamat datang! Ada <b>" + n + " berita</b> kota dari 5 hari terakhir.") + '</p><button class="ok" type="button" id="msgOk">oke</button></div>';
    $("#trayNew").textContent = n ? "baru " + n : "";
  }
  function renderPlayer() {
    playList = kota().slice().sort(function (a, b) { return score(b) - score(a); }).slice(0, 10); playIdx = 0; drawPlayer();
  }
  var pTimer;
  function drawPlayer() {
    var it = playList[playIdx]; if (!it) return;
    $("#playerBody").className = "wb" + (playOn ? "" : " paused");
    $("#playerBody").innerHTML = '<div class="np"><div style="display:flex;align-items:center"><small>sedang diputar ' + (playIdx + 1) + "/" + playList.length + '</small><span class="eq"><i></i><i></i><i></i><i></i><i></i></span></div><a data-act="zoom" data-id="' + it.id + '">' + esc(it.title) + '</a><small>' + esc(it.source) + " \u00b7 " + ago(it.published) + '</small></div><div class="bar"><i id="pbar"></i></div><div class="ctrls"><button type="button" data-p="-1" aria-label="Sebelumnya">' + icon("prev") + '</button><button type="button" data-p="0" aria-label="' + (playOn ? "Jeda" : "Putar") + '">' + icon(playOn ? "pause" : "play") + '</button><button type="button" data-p="1" aria-label="Berikutnya">' + icon("next") + "</button></div>";
    clearInterval(pTimer);
    var t0 = Date.now(), dur = 7000, bar = $("#pbar");
    pTimer = setInterval(function () { if (!playOn || !bar) return; var f = Math.min(1, (Date.now() - t0) / dur); bar.style.width = f * 100 + "%"; if (f >= 1) { playIdx = (playIdx + 1) % playList.length; drawPlayer(); } }, 120);
  }
  function renderSticky() {
    var ag = kota().filter(function (i) { return /agenda|jadwal|hari ini|akhir pekan|malam ini|besok/i.test(i.title); }).slice(0, 3);
    var tops = placeCounts().slice(0, 3);
    var li = ag.map(function (i) { return '<li><a href="' + esc(safeUrl(i.url)) + '" target="_blank" rel="noopener">' + esc(i.title) + "</a></li>"; }).join("");
    if (!li) li = tops.map(function (p) { return "<li>" + esc(p[0]) + ": " + p[1] + " berita</li>"; }).join("") || "<li>Belum ada agenda hari ini</li>";
    $("#sticky").innerHTML = "<h3>jangan lupa!</h3><ul>" + li + "<li>tahan kartu untuk menyimpan</li><li>klik gambar untuk memperbesar</li></ul>";
  }
  function renderWa() {
    var L = kota().slice().sort(function (a, b) { return score(b) - score(a); }).slice(0, 5);
    var txt = "Berita Kota Solo hari ini:\n" + L.map(function (i, k) { return (k + 1) + ". " + i.title + " (" + i.source + ")"; }).join("\n") + "\n\nSelengkapnya: " + location.href.split("#")[0];
    $("#waBody").innerHTML = "<p>Kirim 5 berita terpanas ke grup WhatsApp dalam satu ketukan.</p><a class=\"btn pink\" target=\"_blank\" rel=\"noopener\" href=\"https://wa.me/?text=" + encodeURIComponent(txt) + "\">" + icon("share") + "kirim ringkasan</a>";
  }
  function renderNew() {
    var L = kota().slice(0, 6);
    $("#newGrid").innerHTML = L.map(function (i) { return '<button type="button" class="mini-card" data-act="zoom" data-id="' + i.id + '">' + art(i, { k: "n" }) + "<b>" + esc(i.title) + "</b><small>" + esc(i.source) + " \u00b7 " + ago(i.published) + "</small></button>"; }).join("");
  }
  function placeCounts() {
    var c = {}, lim = Date.now() - 72 * 36e5;
    kota().forEach(function (i) { if (new Date(i.published) < lim) return; i.places.forEach(function (p) { c[p] = (c[p] || 0) + 1; }); });
    return Object.keys(c).map(function (k) { return [k, c[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function renderPlaces() {
    var P = placeCounts().slice(0, 16), tc = {};
    kota().forEach(function (i) { i.topics.forEach(function (t) { tc[t] = (tc[t] || 0) + 1; }); });
    var T = Object.keys(tc).sort(function (a, b) { return tc[b] - tc[a]; }).slice(0, 12);
    var pol = P.slice(0, 3).map(function (p, k) { var it = kota().filter(function (i) { return i.places.indexOf(p[0]) >= 0; })[0]; return it ? '<div class="pola" data-act="place" data-v="' + esc(p[0]) + '">' + art(it, { k: "pl" }) + "<em>" + esc(p[0]) + "</em></div>" : ""; }).join("");
    $("#placeBody").innerHTML = (P.length ? '<div class="places">' + P.map(function (p, k) { return '<button type="button" class="pchip' + (k < 3 ? " top" : "") + (S.place === p[0] ? " on" : "") + '" data-place="' + esc(p[0]) + '">' + esc(p[0]) + "<b>" + p[1] + "</b></button>"; }).join("") + "</div>" : '<p class="mut">Belum ada tempat yang menonjol.</p>') +
      '<div class="polaroids">' + pol + '</div><div class="sub-h">sedang jadi omongan</div><div class="topics">' + T.map(function (t) { return '<button type="button" data-topic="' + esc(t) + '" class="' + (S.topic === t ? "on" : "") + '">#' + esc(t.toLowerCase().replace(/\s+/g, "")) + " " + tc[t] + "</button>"; }).join("") + "</div>";
  }
  function renderQueue() {
    var L = playList.length ? playList : kota().slice(0, 10);
    $("#queueBody").innerHTML = '<ol class="queue" style="list-style:none;padding:0">' + L.map(function (i, k) { return '<li class="' + (k === playIdx ? "on" : "") + '" data-act="zoom" data-id="' + i.id + '"><span class="no">' + String(k + 1).padStart(2, "0") + '</span><span class="tt">' + esc(i.title) + '</span><span class="tm">' + ago(i.published).replace(" lalu", "") + "</span></li>"; }).join("") + "</ol>";
  }
  var WX = { 0: ["cerah", "sun"], 1: ["cerah berawan", "sun"], 2: ["berawan", "cloud"], 3: ["mendung", "cloud"], 45: ["berkabut", "cloud"], 48: ["berkabut", "cloud"], 51: ["gerimis", "rain"], 53: ["gerimis", "rain"], 55: ["gerimis", "rain"], 61: ["hujan ringan", "rain"], 63: ["hujan", "rain"], 65: ["hujan lebat", "rain"], 80: ["hujan lokal", "rain"], 81: ["hujan lokal", "rain"], 82: ["hujan lebat", "rain"], 95: ["badai petir", "rain"], 96: ["badai petir", "rain"], 99: ["badai petir", "rain"] };
  var WURL = "https://api.open-meteo.com/v1/forecast?latitude=-7.5666&longitude=110.8167&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=5";
  function drawWeather(d) {
    var box = $("#weatherBody"), c = d.current, w = WX[c.weather_code] || ["berawan", "cloud"], days = d.daily;
    box.innerHTML = '<div class="wx"><div class="wx-now">' + icon(w[1]) + '<div><div class="big">' + Math.round(c.temperature_2m) + '&deg;</div><b>' + w[0] + '</b></div>' +
      '<ul class="wx-meta"><li>terasa ' + Math.round(c.apparent_temperature) + '&deg;</li><li>lembap ' + c.relative_humidity_2m + '%</li><li>angin ' + Math.round(c.wind_speed_10m) + ' km/j</li><li>hujan ' + days.precipitation_probability_max[0] + '%</li></ul></div>' +
      '<div class="wx-days">' + days.time.map(function (t, k) { var x = WX[days.weather_code[k]] || ["", "cloud"]; return "<div><small>" + (k ? new Date(t).toLocaleDateString("id-ID", { weekday: "short" }) : "hari ini") + "</small>" + icon(x[1]) + "<b>" + Math.round(days.temperature_2m_max[k]) + "&deg;</b><em>" + Math.round(days.temperature_2m_min[k]) + "&deg;</em><i>" + days.precipitation_probability_max[k] + "%</i></div>"; }).join("") + "</div>" +
      '<p class="wx-src">Kota Surakarta' + (d.saved ? " &middot; data tersimpan " + new Date(d.saved).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : " &middot; langsung") + "</p></div>";
    hydrate(box);
  }
  function renderWeather() {
    fetch(WURL).then(function (r) { return r.json(); }).then(drawWeather).catch(function () {
      fetch("data/weather.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () {
        return new Promise(function (res, rej) { if (window.WEATHER_DATA) return res(window.WEATHER_DATA); var s = document.createElement("script"); s.src = "data/weather.js"; s.onload = function () { res(window.WEATHER_DATA); }; s.onerror = rej; document.head.appendChild(s); });
      }).then(drawWeather).catch(function () { $("#weatherBody").innerHTML = '<p class="mut">Cuaca belum termuat. Cek lagi nanti.</p>'; });
    });
  }
  var MK = { tab: "indeks" };
  function fmtNum(v, cur) { if (v == null) return "-"; var d = Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 1 ? 2 : 4; return (cur === "USD" && Math.abs(v) < 1e6 ? "$" : "") + v.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: Math.abs(v) < 1000 && Math.abs(v) >= 1 ? 2 : 0 }); }
  function fmtCap(v) { if (!v) return "-"; var u = [[1e12, "T"], [1e9, "M"], [1e6, "Jt"]]; for (var i = 0; i < u.length; i++) if (v >= u[i][0]) return "$" + (v / u[i][0]).toFixed(v / u[i][0] >= 100 ? 0 : 2) + " " + u[i][1]; return "$" + Math.round(v); }
  function drawMarket(d) {
    var tabs = [["indeks", "indeks"], ["saham", "saham besar"], ["kripto", "kripto"], ["lain", "kurs dan emas"]], rows = d[MK.tab] || [], cap = MK.tab === "saham" || MK.tab === "kripto";
    $("#marketBody").innerHTML = '<div class="mk-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (MK.tab === t[0]) + '" class="fchip ' + (MK.tab === t[0] ? "on" : "") + '" data-mk="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      '<table class="mk"><thead><tr><th>nama</th><th>harga</th><th>perubahan</th>' + (cap ? "<th>kap. pasar</th>" : "") + "</tr></thead><tbody>" +
      rows.map(function (r) { var up = (r.c || 0) >= 0, c = r.c == null ? "-" : (up ? "&#9650; +" : "&#9660; ") + r.c.toFixed(2) + "%"; return "<tr><td><b>" + esc(r.n) + "</b><small>" + esc(r.s) + "</small></td><td>" + fmtNum(r.p, r.cur) + '</td><td class="' + (r.c == null ? "" : up ? "up" : "dn") + '">' + c + "</td>" + (cap ? "<td>" + fmtCap(r.m) + "</td>" : "") + "</tr>"; }).join("") +
      '</tbody></table><p class="wx-src">Tertunda dan hanya informasi, bukan saran investasi. Sumber: Yahoo Finance, CoinGecko &middot; data ' + new Date(d.saved).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + "</p>";
  }
  function renderMarket() {
    fetch("data/market.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () {
      return new Promise(function (res, rej) { if (window.MARKET_DATA) return res(window.MARKET_DATA); var s = document.createElement("script"); s.src = "data/market.js"; s.onload = function () { res(window.MARKET_DATA); }; s.onerror = rej; document.head.appendChild(s); });
    }).then(function (d) { window.__MK = d; drawMarket(d); }).catch(function () { $("#marketBody").innerHTML = '<p class="mut">Data pasar belum termuat.</p>'; });
  }
  function renderMine() {
    var last = recent.map(function (id) { return BY[id]; }).filter(Boolean)[0];
    $("#mineBody").innerHTML = '<div class="faves"><button type="button" data-mine="saved">' + icon("heart") + 'disimpan<span class="n">(' + saved.size + ')</span></button><button type="button" data-mine="read">' + icon("star") + 'sudah dibaca<span class="n">(' + read.size + ')</span></button><button type="button" data-mine="recent">' + icon("clock") + 'terakhir dilihat<span class="n">(' + recent.length + ')</span></button></div>' + (last ? '<p class="mut" style="margin-top:8px;font-size:12px">terakhir: ' + esc(last.title.slice(0, 70)) + "...</p>" : "");
  }
  function renderFilters() {
    var kecs = ["Banjarsari", "Laweyan", "Serengan", "Pasar Kliwon", "Jebres"];
    var act = [S.cat, S.kec, S.place, S.topic, S.q, S.saved ? "disimpan" : ""].filter(Boolean);
    $("#filters").innerHTML =
      '<div class="frow"><span class="lab">wilayah</span><button class="fchip ' + (S.scope === "kota" ? "on" : "") + '" data-scope="kota" type="button">kota solo</button><button class="fchip ' + (S.scope === "all" ? "on" : "") + '" data-scope="all" type="button">soloraya juga</button>' +
      '<span class="lab" style="margin-left:10px">urut</span><button class="fchip ' + (S.sort === "new" ? "on" : "") + '" data-sort="new" type="button">terbaru</button><button class="fchip ' + (S.sort === "hot" ? "on" : "") + '" data-sort="hot" type="button">lagi ramai</button>' +
      '<span class="lab" style="margin-left:10px">kecamatan</span><select class="fsel" id="selKec" aria-label="Kecamatan"><option value="">semua</option>' + kecs.map(function (k) { return '<option ' + (S.kec === k ? "selected" : "") + ">" + k + "</option>"; }).join("") + "</select></div>" +
      '<div class="frow"><span class="lab">kategori</span>' + CATS.map(function (c) { return '<button class="fchip ' + (S.cat === c ? "on" : "") + '" data-cat="' + esc(c) + '" type="button">' + esc(c) + "</button>"; }).join("") + "</div>" +
      (act.length ? '<div class="frow"><span class="active-f">menyaring: ' + esc(act.join(" + ")) + '</span><button class="fchip" type="button" data-reset="1">hapus saringan</button></div>' : "");
  }
  function cardHtml(it) {
    var also = it.also.length ? '<div class="tip"><b>dibahas juga oleh</b>' + it.also.map(function (a) { return esc(a.source); }).join(", ") + "</div>" : '<div class="tip none"></div>';
    var ST = ["chrome-06","y2k-04","half-04","retro-12","y2k-06","chrome-07","retro-05","y2k-03"], sk = hash(it.id) % 4 === 0 ? '<img class="stk cs" src="assets/stickers/' + ST[hash(it.id) % ST.length] + '.png" alt="">' : "";
    return '<article class="card ' + (read.has(it.id) ? "read" : "") + '" data-id="' + it.id + '">' + sk + also + '<div class="cph" data-act="zoom" data-id="' + it.id + '">' + art(it, { k: "c" }) + '</div><div class="ctx"><h3><a href="' + esc(safeUrl(it.url)) + '" target="_blank" rel="noopener" data-act="read" data-id="' + it.id + '" style="text-decoration:inherit">' + esc(it.title) + '</a></h3>' + (it.desc ? '<p class="c-desc">' + esc(it.desc) + "</p>" : "") + '<div class="meta">' +
      (it.mine ? '<span class="pill new">kirimanmu</span>' : "") + (fresh(it) ? '<span class="pill new">baru</span>' : "") + (it.hot > 1 ? '<span class="pill hot">' + icon("bolt") + it.hot + " media</span>" : "") + '<span class="src">' + esc(it.source) + "</span><span>" + ago(it.published) + "</span>" + (it.kec ? '<span class="pill kec">' + esc(it.kec) + "</span>" : "") + '<span class="pill cat">' + esc(it.cat) + "</span>" + (it.places[0] ? '<button type="button" class="pill loc" data-place="' + esc(it.places[0]) + '" style="cursor:pointer">' + icon("pin") + esc(it.places[0]) + "</button>" : "") + '</div><div class="acts"><button type="button" class="fav ' + (saved.has(it.id) ? "on" : "") + '" data-act="save" data-id="' + it.id + '" aria-label="Simpan" aria-pressed="' + saved.has(it.id) + '">' + icon("heart") + '</button><button type="button" data-act="zoom" data-id="' + it.id + '" aria-label="Perbesar">' + icon("loupe") + '</button><button type="button" data-act="wa" data-id="' + it.id + '" aria-label="Bagikan ke WhatsApp">' + icon("share") + '</button><a href="' + esc(safeUrl(it.url)) + '" target="_blank" rel="noopener" data-act="read" data-id="' + it.id + '" aria-label="Buka di ' + esc(it.source) + '">' + icon("link") + '</a></div></div><i class="hold-ring"></i></article>';
  }
  function renderFeed() {
    viewList = filtered();
    var part = viewList.slice(0, S.shown);
    $("#feed").innerHTML = part.length ? part.map(cardHtml).join("") : (ALL.length ? '<p class="empty">Tidak ada berita dengan saringan ini. Coba hapus saringan atau pilih "soloraya juga".</p>' : '<p class="empty">Belum ada berita berfoto. Jalankan scripts/fetch_news.py untuk mengambil foto.</p>');
    $("#feedCount").textContent = "menampilkan " + part.length + " dari " + viewList.length;
    $("#btnMore").hidden = part.length >= viewList.length;
  }
  function renderAll() { renderTicker(); renderCats(); renderWelcome(); renderHero(); renderMsg(); renderPlayer(); renderSticky(); renderWa(); renderNew(); renderPlaces(); renderQueue(); renderMine(); renderFilters(); renderFeed(); hydrate(document); }
  function refreshFilterViews() { renderCats(); renderPlaces(); renderFilters(); renderFeed(); hydrate(document); }

  /* ---------- penampil zoom ---------- */
  function openViewer(id, list) {
    if (list) { viewList = list; }
    var k = viewList.findIndex(function (i) { return i.id === id; });
    if (k < 0) { viewList = [BY[id]].filter(Boolean); k = 0; }
    vIdx = k; vZoom = 1; drawViewer(); $("#viewer").hidden = false; document.body.style.overflow = "hidden"; $("#vClose").focus();
    markRead(id, true);
  }
  function drawViewer() {
    var it = viewList[vIdx]; if (!it) return;
    $("#vTitleBar").textContent = "foto " + (vIdx + 1) + " dari " + viewList.length;
    $("#vStage").innerHTML = art(it, { k: "v" }); applyZoom();
    var links = [{ source: it.source, url: it.url }].concat(it.also);
    $("#vInfo").innerHTML = '<div class="meta">' + (it.hot > 1 ? '<span class="pill hot">' + icon("bolt") + "dibahas " + it.hot + " media</span>" : "") + '<span class="pill cat">' + esc(it.cat) + "</span>" + (it.kec ? '<span class="pill kec">' + esc(it.kec) + "</span>" : "") + it.places.map(function (p) { return '<span class="pill loc">' + icon("pin") + esc(p) + "</span>"; }).join("") + "</div><h2>" + esc(it.title) + '</h2><div class="meta"><span class="src">' + esc(it.source) + "</span><span>" + wib(it.published, true) + '</span></div><div class="v-links">' + links.map(function (l, k) { return '<a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener">' + icon("link") + (k ? "Juga di " : "Baca selengkapnya di ") + esc(l.source) + "</a>"; }).join("") + '</div><div class="acts" style="margin-top:10px"><button type="button" class="fav ' + (saved.has(it.id) ? "on" : "") + '" data-act="save" data-id="' + it.id + '" aria-label="Simpan">' + icon("heart") + '</button><button type="button" data-act="wa" data-id="' + it.id + '" aria-label="Bagikan ke WhatsApp">' + icon("share") + "</button></div>";
    hydrate($("#viewer"));
  }
  function applyZoom() { var a = $("#vStage .art"); if (a) a.style.transform = "scale(" + vZoom + ")"; $("#vZ").textContent = Math.round(vZoom * 100) + "%"; }
  function closeViewer() { $("#viewer").hidden = true; document.body.style.overflow = ""; }
  function stepViewer(d) { vIdx = (vIdx + d + viewList.length) % viewList.length; vZoom = 1; drawViewer(); markRead(viewList[vIdx].id, true); }

  /* ---------- baca, simpan, bagikan ---------- */
  function markRead(id, soft) {
    if (!read.has(id)) { read.add(id); store.set("read", Array.from(read).slice(-600)); }
    recent = [id].concat(recent.filter(function (x) { return x !== id; })).slice(0, 30); store.set("recent", recent);
    $$('.card[data-id="' + id + '"]').forEach(function (c) { c.classList.add("read"); });
    renderMine(); hydrate($("#mineBody")); renderWelcome(); hydrate($("#welcome"));
  }
  function toggleSave(id, x, y) {
    if (saved.has(id)) { saved.delete(id); toast("dihapus dari simpanan"); } else { saved.add(id); toast("disimpan di browser ini"); if (x != null) burst(x, y); }
    store.set("saved", Array.from(saved));
    $$('[data-act=save][data-id="' + id + '"]').forEach(function (b) { b.classList.toggle("on", saved.has(id)); b.setAttribute("aria-pressed", saved.has(id)); });
    renderMine(); hydrate($("#mineBody"));
    if (S.saved) renderFeed();
  }
  function shareWa(id) { var it = BY[id]; if (!it) return; window.open("https://wa.me/?text=" + encodeURIComponent(it.title + " (" + it.source + ")\n" + it.url), "_blank", "noopener"); }

  /* ---------- mode 30 detik ---------- */
  function openQuick() { quickList = kota().slice().sort(function (a, b) { return score(b) - score(a); }).slice(0, 10); qIdx = 0; drawQuick(); $("#quick").hidden = false; document.body.style.overflow = "hidden"; $("#qNext").focus(); }
  function drawQuick() {
    var it = quickList[qIdx]; if (!it) return;
    $("#qStage").innerHTML = art(it, { k: "q" }) + "<h2>" + esc(it.title) + '</h2><div class="meta"><span class="src">' + esc(it.source) + "</span><span>" + ago(it.published) + "</span>" + (it.hot > 1 ? '<span class="pill hot">' + it.hot + " media</span>" : "") + '</div><div class="acts" style="margin-top:10px"><a href="' + esc(safeUrl(it.url)) + '" target="_blank" rel="noopener" data-act="read" data-id="' + it.id + '" aria-label="Buka">' + icon("link") + "</a></div>";
    $("#qPos").textContent = (qIdx + 1) + " / " + quickList.length; hydrate($("#quick"));
  }

  /* ---------- jendela ---------- */
  function winTitle(w) { return ($(".tb b", w) || {}).textContent || "jendela"; }
  function renderTasks() {
    $("#tasks").innerHTML = Array.from(closedWins).map(function (id) { var w = $('[data-win="' + id + '"]'); return '<button type="button" class="task" data-restore="' + id + '">' + esc(w ? winTitle(w) : id) + "</button>"; }).join("");
  }
  function winCtl(btn) {
    var w = btn.closest(".win"); if (!w) return;
    var c = btn.getAttribute("data-c");
    if (c === "min") w.classList.toggle("min");
    else if (c === "max") { w.classList.toggle("max"); document.body.style.overflow = w.classList.contains("max") ? "hidden" : ""; }
    else if (c === "close") {
      if (w.classList.contains("vwin")) return closeViewer();
      if (w.classList.contains("qwin")) return closeQuick();
      var id = w.getAttribute("data-win"); if (id) { w.classList.add("closed"); closedWins.add(id); renderTasks(); }
    }
  }
  function closeQuick() { $("#quick").hidden = true; document.body.style.overflow = ""; }

  /* ---------- tahan kartu ---------- */
  var holdT, holdEl, suppress = false;
  document.addEventListener("pointerdown", function (e) {
    var c = e.target.closest && e.target.closest(".card"); if (!c || e.target.closest("button,select")) return;
    holdEl = c; c.classList.add("holding"); var x = e.clientX, y = e.clientY;
    holdT = setTimeout(function () { suppress = true; setTimeout(function () { suppress = false; }, 500); toggleSave(c.getAttribute("data-id"), x, y); c.classList.remove("holding"); }, 600);
  });
  function endHold() { clearTimeout(holdT); if (holdEl) holdEl.classList.remove("holding"); holdEl = null; }
  ["pointerup", "pointercancel", "pointerleave", "dragstart"].forEach(function (n) { document.addEventListener(n, endHold, true); });
  document.addEventListener("pointermove", function (e) { if (holdEl && (Math.abs(e.movementX) + Math.abs(e.movementY) > 8)) endHold(); });

  /* ---------- klik ---------- */
  function goTo(id) {
    var el = id === "top" ? document.body : document.getElementById(id); if (!el) return;
    if (el.classList && el.classList.contains("closed")) { el.classList.remove("closed"); closedWins.delete(el.getAttribute("data-win")); renderTasks(); }
    if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" }); else el.scrollIntoView({ behavior: "smooth", block: "start" });
    $$(".nav button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-go") === id); });
  }
  function applyFilter(patch) { Object.assign(S, { cat: "", kec: "", place: "", topic: "", q: "", saved: false, shown: 25 }, patch || {}); $("#q").value = S.q; refreshFilterViews(); }
  document.addEventListener("click", function (e) {
    if (suppress) { e.preventDefault(); e.stopPropagation(); return; }
    var t = e.target;
    var ctl = t.closest("[data-c]"); if (ctl) { return winCtl(ctl); }
    var el;
    if ((el = t.closest("[data-go]"))) { e.preventDefault(); $("#startMenu").hidden = true; return goTo(el.getAttribute("data-go")); }
    if ((el = t.closest("[data-restore]"))) { var w = $('[data-win="' + el.getAttribute("data-restore") + '"]'); if (w) w.classList.remove("closed"); closedWins.delete(el.getAttribute("data-restore")); renderTasks(); return; }
    if ((el = t.closest("[data-cat]"))) { var cv = el.getAttribute("data-cat"); applyFilter({ cat: S.cat === cv ? "" : cv }); return goTo("semua"); }
    if ((el = t.closest("[data-place]"))) { var pv = el.getAttribute("data-place"); applyFilter({ place: S.place === pv ? "" : pv }); return goTo("semua"); }
    if ((el = t.closest("[data-topic]"))) { var tv = el.getAttribute("data-topic"); applyFilter({ topic: S.topic === tv ? "" : tv }); return goTo("semua"); }
    if ((el = t.closest("[data-scope]"))) { S.scope = el.getAttribute("data-scope"); S.shown = 25; refreshFilterViews(); return; }
    if ((el = t.closest("[data-sort]"))) { S.sort = el.getAttribute("data-sort"); refreshFilterViews(); return; }
    if (t.closest("[data-reset]")) { applyFilter(); return; }
    if ((el = t.closest("[data-hero]"))) { heroIdx = (heroIdx + +el.getAttribute("data-hero") + heroList.length) % heroList.length; drawHero(); hydrate($("#headBody")); e.stopPropagation(); return; }
    if ((el = t.closest("[data-p]"))) { var d = +el.getAttribute("data-p"); if (d === 0) playOn = !playOn; else playIdx = (playIdx + d + playList.length) % playList.length; drawPlayer(); renderQueue(); hydrate($("#playerBody")); hydrate($("#queueBody")); return; }
    if ((el = t.closest("[data-mine]"))) {
      var m = el.getAttribute("data-mine");
      if (m === "saved") { applyFilter({ saved: true }); S.scope = "all"; refreshFilterViews(); }
      else { var ids = m === "read" ? Array.from(read) : recent; var L = ids.map(function (id) { return BY[id]; }).filter(Boolean); if (!L.length) return toast("belum ada"); openViewer(L[0].id, L); return; }
      return goTo("semua");
    }
    if (t.id === "msgOk") { lastVisit = new Date().toISOString(); store.set("last", lastVisit); $("#winPesan").classList.add("closed"); closedWins.add("pesan"); renderTasks(); $("#trayNew").textContent = ""; return; }
    if (t.closest("#btnQuick")) return openQuick();
    if (t.closest("#btnReload")) { return reload(true); }
    if ((el = t.closest("[data-mk]")) && window.__MK) { MK.tab = el.getAttribute("data-mk"); drawMarket(window.__MK); return; }
    if (t.closest("#btnMore")) { S.shown += 25; renderFeed(); hydrate($("#feed")); return; }
    if ((el = t.closest("[data-mode]"))) {
      var md = el.getAttribute("data-mode"); $$("#heroChips button").forEach(function (b) { b.classList.toggle("on", b === el); });
      if (md === "hot") applyFilter({}), S.sort = "hot", S.scope = "kota"; else if (md === "new") applyFilter({}), S.sort = "new", S.scope = "kota"; else applyFilter({}), S.scope = "kota";
      refreshFilterViews(); return goTo("semua");
    }
    if ((el = t.closest("[data-act]"))) {
      var act = el.getAttribute("data-act"), id = el.getAttribute("data-id");
      if (act === "read") { markRead(id); return; }
      if (act === "save") { e.preventDefault(); var r = el.getBoundingClientRect(); return toggleSave(id, r.left + r.width / 2, r.top); }
      if (act === "wa") { e.preventDefault(); return shareWa(id); }
      if (act === "zoom") { e.preventDefault(); var inFeed = el.closest("#feed"), inHero = el.closest("#headBody"); return openViewer(id, inFeed ? viewList : inHero ? heroList : null); }
      if (act === "place") { applyFilter({ place: el.getAttribute("data-v") }); return goTo("semua"); }
    }
    if (t.closest("#btnStart")) { var sm = $("#startMenu"); sm.hidden = !sm.hidden; $("#btnStart").setAttribute("aria-expanded", String(!sm.hidden)); return; }
    if (!t.closest("#startMenu")) $("#startMenu").hidden = true;
    if (t.closest("#sm")) { }
    if (t.id === "vPrev") return stepViewer(-1); if (t.id === "vNext") return stepViewer(1);
    if (t.closest("#vIn")) { vZoom = Math.min(3, vZoom + .25); return applyZoom(); } if (t.closest("#vOut")) { vZoom = Math.max(1, vZoom - .25); return applyZoom(); }
    if (t.id === "qNext") { qIdx = (qIdx + 1) % quickList.length; return drawQuick(); } if (t.id === "qPrev") { qIdx = (qIdx - 1 + quickList.length) % quickList.length; return drawQuick(); }
    if (t === $("#viewer")) closeViewer(); if (t === $("#quick")) closeQuick();
  });
  document.addEventListener("dblclick", function (e) { var a = e.target.closest("#vStage"); if (a) { vZoom = vZoom > 1 ? 1 : 2; applyZoom(); } });
  document.addEventListener("wheel", function (e) { if (e.target.closest("#vStage") && !$("#viewer").hidden) { e.preventDefault(); vZoom = Math.min(3, Math.max(1, vZoom + (e.deltaY < 0 ? .2 : -.2))); applyZoom(); } }, { passive: false });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeViewer(); closeQuick(); $("#startMenu").hidden = true; $$(".win.max").forEach(function (w) { w.classList.remove("max"); document.body.style.overflow = ""; }); }
    if (!$("#viewer").hidden) { if (e.key === "ArrowRight") stepViewer(1); if (e.key === "ArrowLeft") stepViewer(-1); if (e.key === "+" || e.key === "=") { vZoom = Math.min(3, vZoom + .25); applyZoom(); } if (e.key === "-") { vZoom = Math.max(1, vZoom - .25); applyZoom(); } }
    if (!$("#quick").hidden) { if (e.key === "ArrowRight") $("#qNext").click(); if (e.key === "ArrowLeft") $("#qPrev").click(); }
  });
  document.addEventListener("change", function (e) { if (e.target.id === "selKec") { S.kec = e.target.value; S.shown = 25; refreshFilterViews(); } });
  $("#searchForm").addEventListener("submit", function (e) { e.preventDefault(); applyFilter({ q: $("#q").value }); goTo("semua"); });
  $("#q").addEventListener("input", function () { if (!$("#q").value && S.q) applyFilter(); });

  function buildStart() {
    $("#startMenu").innerHTML = '<header>berita terkini surakarta</header>' + [["kota solo saja", "pin", "kota"], ["soloraya juga", "globe", "all"], ["lagi ramai", "bolt", "hot"], ["disimpan", "heart", "saved"], ["mode 30 detik", "play", "quick"], ["muat ulang berita", "clock", "reload"]].map(function (m) { return '<button type="button" data-sm="' + m[2] + '">' + icon(m[1]) + m[0] + "</button>"; }).join("");
    hydrate($("#startMenu"));
    $("#startMenu").addEventListener("click", function (e) {
      var b = e.target.closest("[data-sm]"); if (!b) return; var v = b.getAttribute("data-sm"); $("#startMenu").hidden = true;
      if (v === "quick") return openQuick(); if (v === "reload") return reload(true);
      if (v === "saved") applyFilter({ saved: true }); else { applyFilter(); S.scope = v === "all" ? "all" : "kota"; S.sort = v === "hot" ? "hot" : "new"; refreshFilterViews(); }
      goTo("semua");
    });
  }

  function tick() { $("#clock").textContent = new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" }).replace(".", ":") + " WIB"; }

  function reload(manual) {
    return load().then(function (d) { ingest(d); renderAll(); if (manual) toast("berita dimuat ulang"); }).catch(function () { if (manual) toast("gagal memuat, coba lagi"); else $("#feed").innerHTML = '<p class="empty">Data berita belum bisa dimuat. Jalankan scripts/fetch_news.py dulu, atau tunggu pembaruan otomatis.</p>'; });
  }


  /* ---------- kirim berita (tersimpan di browser pengirim) ---------- */
  var subImg = "", subLinkData = null;
  function subOpen(o) { $("#sub").hidden = !o; if (o) { subList(); var t = $("#sm_time"); if (t && !t.value) { var n = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16); t.value = n; } } }
  function subTab(k) { $$("[data-subtab]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-subtab") === k); }); $("#subLink").hidden = k !== "link"; $("#subManual").hidden = k !== "manual"; }
  function subSave(it) {
    var L = store.get("mine_items", []) || []; L.unshift(it); L = L.slice(0, 30);
    try { localStorage.setItem("bts_mine_items", JSON.stringify(L)); } catch (e) { toast("penyimpanan browser penuh, hapus kiriman lama"); return false; }
    if (LASTD) { ingest(LASTD); renderAll(); } subList(); return true;
  }
  function subList() {
    var L = store.get("mine_items", []) || [];
    $("#subList").innerHTML = L.length ? "<b>kiriman saya (" + L.length + ")</b>" + L.map(function (i) { return '<div class="sub-row"><span>' + esc(i.title.slice(0, 60)) + '</span><button type="button" class="mini" data-subdel="' + esc(i.id) + '">hapus</button></div>'; }).join("") : "";
  }
  function shrink(src, cb) {
    var im = new Image(); im.crossOrigin = "anonymous";
    im.onload = function () { try { var w = Math.min(720, im.naturalWidth), h = Math.round(im.naturalHeight * w / im.naturalWidth), c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); cb(c.toDataURL("image/jpeg", 0.74)); } catch (e) { cb(null); } };
    im.onerror = function () { cb(null); }; im.src = src;
  }
  function fileToData(f, cb) { var r = new FileReader(); r.onload = function () { shrink(r.result, cb); }; r.onerror = function () { cb(null); }; r.readAsDataURL(f); }
  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function subFetch() {
    var u = $("#sl_url").value.trim(), note = $("#slNote"), prev = $("#slPrev");
    if (!/^https?:\/\//i.test(u)) { note.textContent = "Tempel link lengkap yang diawali https://"; return; }
    note.textContent = "mengambil berita..."; prev.hidden = true; subLinkData = null;
    fetch("https://api.microlink.io/?url=" + encodeURIComponent(u)).then(function (r) { return r.json(); }).then(function (j) {
      if (j.status !== "success" || !j.data || !j.data.title) throw 0;
      var d = j.data, img = d.image && d.image.url;
      subLinkData = { title: d.title, desc: (d.description || "").slice(0, 300), source: d.publisher || hostOf(u), url: d.url || u, published: d.date || new Date().toISOString(), img: img || "" };
      var show = function (im) {
        subLinkData.img = im || ""; subLinkData.imgOk = !!im;
        prev.innerHTML = (im ? '<img src="' + esc(im) + '" alt="" referrerpolicy="no-referrer">' : "") + "<div><b>" + esc(d.title) + "</b><small>" + esc(subLinkData.source) + "</small></div>" +
          (im ? "" : '<label class="fld"><span>Foto tidak ditemukan, unggah foto *</span><input type="file" id="sl_img" accept="image/*"></label>') + '<button type="button" class="btn" id="slOk">tayangkan</button>';
        prev.hidden = false; note.textContent = "";
      };
      if (!img) return show("");
      shrink(img, function (data) { show(data || img); });
    }).catch(function () { note.textContent = "Link tidak bisa dibaca otomatis. Pakai tab isi manual."; });
  }
  function subPublishLink() {
    var d = subLinkData; if (!d) return;
    var go = function (img) {
      if (!img) { $("#slNote").textContent = "Foto wajib ada."; return; }
      var ok = subSave({ id: "m" + Date.now(), title: d.title, source: d.source, domain: hostOf(d.url), url: d.url, published: d.published, cat: "Umum", kec: "", places: [], topics: [], strict: true, hot: 1, img: img, desc: d.desc, mine: true });
      if (ok) { toast("berita ditayangkan di browser ini"); $("#slPrev").hidden = true; $("#sl_url").value = ""; subLinkData = null; subOpen(false); goTo("terbaru"); }
    };
    var fi = $("#sl_img");
    if (d.img) go(d.img); else if (fi && fi.files[0]) fileToData(fi.files[0], function (x) { go(x); }); else go("");
  }
  function subPublishManual(e) {
    e.preventDefault();
    var f = $("#sm_img").files[0], note = $("#smNote"); if (!f) { note.textContent = "Foto wajib ada."; return; }
    var title = $("#sm_title").value.trim(), place = $("#sm_place").value.trim();
    fileToData(f, function (img) {
      if (!img) { note.textContent = "Foto tidak bisa dibaca."; return; }
      var id = "m" + Date.now(), t = $("#sm_time").value;
      var ok = subSave({ id: id, title: title, source: $("#sm_src").value.trim() || "Laporan pribadi", domain: "", url: location.origin + location.pathname + "#" + id, published: t ? new Date(t + ":00+07:00").toISOString() : new Date().toISOString(), cat: $("#sm_cat").value || "Umum", kec: $("#sm_kec").value, places: place ? [place] : [], topics: [], strict: true, hot: 1, img: img, desc: $("#sm_desc").value.trim(), mine: true });
      if (ok) { toast("berita ditayangkan di browser ini"); $("#subManual").reset(); note.textContent = ""; subOpen(false); goTo("terbaru"); }
    });
  }
  document.addEventListener("click", function (e) {
    var t = e.target, el;
    if (t.closest("[data-sub=open]")) { e.preventDefault(); subOpen(true); return; }
    if (t.closest("#subClose")) { subOpen(false); return; }
    if (t.id === "sub") { subOpen(false); return; }
    if ((el = t.closest("[data-subtab]"))) { subTab(el.getAttribute("data-subtab")); return; }
    if (t.closest("#slGet")) { subFetch(); return; }
    if (t.closest("#slOk")) { subPublishLink(); return; }
    if ((el = t.closest("[data-subdel]"))) { var id = el.getAttribute("data-subdel"); store.set("mine_items", (store.get("mine_items", []) || []).filter(function (i) { return i.id !== id; })); if (LASTD) { ingest(LASTD); renderAll(); } subList(); return; }
  });
  document.addEventListener("submit", function (e) { if (e.target.id === "subManual") subPublishManual(e); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("#sub").hidden) subOpen(false); });

  drawLogo(); hydrate(document); buildStart(); tick(); setInterval(tick, 20000);
  renderWeather();
  renderMarket();
  reload(false).then(function () {
    setInterval(function () { reload(false); }, 10 * 60 * 1000);
    window.addEventListener("pagehide", function () { store.set("last", new Date().toISOString()); });
  });
})();
