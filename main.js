(function () {
  "use strict";
  var C = window.KEYGRADE || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  var motionOK = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  /* ---------------- video helpers ---------------- */
  function hasSrc(s) { return !!(s && (s.url || s.id)); }
  function attach(video, src, preview) {
    if (src.type === "mp4") { video.src = src.url; return null; }
    if (src.type !== "hls") return null;
    if (video.canPlayType("application/vnd.apple.mpegurl")) { video.src = src.url; return null; }
    if (window.Hls && window.Hls.isSupported()) {
      var h = new window.Hls({ capLevelToPlayerSize: true, startLevel: preview ? 0 : -1, maxBufferLength: preview ? 8 : 30 });
      h.loadSource(src.url); h.attachMedia(video); return h;
    }
    return null;
  }
  function safePlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); }); }
  function mutedLoop(poster) {
    var v = el("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    if (poster) v.poster = poster;
    return v;
  }

  /* ---------------- header ---------------- */
  var head = $("#site-head");
  var onScroll = function () { head.classList.toggle("scrolled", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------------- hero: timecode + showreel ---------------- */
  var tc = $("#tc"), t0 = performance.now(), lastF = -1;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick(now) {
    var f = Math.floor((now - t0) / (1000 / 24));
    if (f !== lastF) {
      lastF = f;
      var ff = f % 24, s = Math.floor(f / 24), ss = s % 60, mm = Math.floor(s / 60) % 60, hh = Math.floor(s / 3600);
      tc.lastChild.nodeValue = pad(hh) + ":" + pad(mm) + ":" + pad(ss) + ":" + pad(ff);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  var reel = C.showreel || {};
  var heroBg = $("#hero-bg");
  if (hasSrc(reel.preview) && motionOK && !saveData) {
    var rv = mutedLoop(reel.poster); rv.className = "reel"; rv.preload = "auto";
    heroBg.parentNode.insertBefore(rv, heroBg.nextSibling);
    attach(rv, reel.preview, true);
    rv.addEventListener("playing", function () { rv.classList.add("ready"); }, { once: true });
    safePlay(rv);
  } else if (motionOK) {
    heroBg.classList.add("anim");
  }
  var fullReel = hasSrc(reel.full) ? reel.full : null;
  if (fullReel) {
    var pr = $("#play-reel"); pr.hidden = false;
    if (reel.label) $("#reel-label").textContent = reel.label;
    pr.addEventListener("click", function () { openLightbox({ title: "Showreel", format: "h", source: fullReel }); });
  }

  /* ---------------- tz helpers ---------------- */
  function offsetMin(tz, d) {
    try {
      var p = {};
      new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
        .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - d.getTime()) / 60000);
    } catch (e) { return 0; }
  }
  function timeIn(tz, d) {
    try { return new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(d); }
    catch (e) { return ""; }
  }
  function fmtHour(h) {
    h = ((h % 24) + 24) % 24;
    var hh = Math.floor(h), m = Math.round((h - hh) * 60);
    if (m === 60) { hh = (hh + 1) % 24; m = 0; }
    var ap = hh < 12 ? "AM" : "PM", h12 = hh % 12 === 0 ? 12 : hh % 12;
    return h12 + ":" + pad(m) + " " + ap;
  }
  var cities = C.cities || [];
  var studio = C.studio || { timezone: "Europe/Warsaw", label: "Keygrade studio", startHour: 8, endHour: 22 };

  /* ---------------- live clocks ---------------- */
  var clocksEl = $("#clocks");
  function renderClocks() {
    var d = new Date(); clocksEl.textContent = "";
    cities.forEach(function (c) {
      var k = el("div", "clock"); k.appendChild(el("span", null, c.name)); k.appendChild(el("b", null, timeIn(c.tz, d))); clocksEl.appendChild(k);
    });
    var u = el("div", "clock us"); u.appendChild(el("span", null, studio.label)); u.appendChild(el("b", null, timeIn(studio.timezone, d))); clocksEl.appendChild(u);
  }
  renderClocks(); setInterval(renderClocks, 20000);

  /* ---------------- before / after ---------------- */
  var CHECKER = ["#735244","#C29682","#627A9D","#576C43","#8580B1","#67BDAA","#D67E2C","#505BA6","#C15A63","#5E3C6C","#9DBC40","#E0A32E","#383D96","#469449","#AF363C","#E7C71F","#BB5695","#0885A1","#F3F3F2","#C8C8C8","#A0A0A0","#7A7A79","#555555","#343434"];
  function chart(isLog) {
    var g = el("div", "layer chart" + (isLog ? " log" : " after"));
    CHECKER.forEach(function (c) { var i = el("i"); i.style.background = c; g.appendChild(i); });
    return g;
  }
  var cmp = $("#compare"), cmpRange = $("#compare-range"), cmpTabs = $("#compare-tabs"), cmpCap = $("#compare-caption");
  var frames = (C.compare || []).filter(function (f) { return f.before && f.after; });
  function setSplit(pct) { pct = Math.max(0, Math.min(100, pct)); cmp.style.setProperty("--split", pct + "%"); cmpRange.value = pct; }
  function showFrame(i) {
    cmp.querySelectorAll(".layer").forEach(function (n) { n.remove(); });
    var first = cmp.firstChild;
    if (!frames.length) {
      cmp.insertBefore(chart(true), first); cmp.insertBefore(chart(false), first);
      return;
    }
    var f = frames[i];
    var b = el("img", "layer"); b.src = f.before; b.alt = f.label + ", ungraded LOG frame"; b.decoding = "async";
    var a = el("img", "layer after"); a.src = f.after; a.alt = f.label + ", graded by Keygrade"; a.decoding = "async";
    cmp.insertBefore(b, first); cmp.insertBefore(a, first);
    cmpCap.textContent = f.label + " · drag to compare";
    cmpTabs.querySelectorAll("button").forEach(function (bt, j) { bt.setAttribute("aria-pressed", j === i ? "true" : "false"); });
  }
  if (frames.length > 1) {
    frames.forEach(function (f, i) { var bt = el("button", null, f.label); bt.type = "button"; bt.addEventListener("click", function () { showFrame(i); }); cmpTabs.appendChild(bt); });
  } else { cmpTabs.hidden = true; }
  showFrame(0); setSplit(50);
  var dragging = false;
  function fromEvent(e) { var r = cmp.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width * 100); }
  cmp.addEventListener("pointerdown", function (e) { dragging = true; cmp.setPointerCapture(e.pointerId); fromEvent(e); });
  cmp.addEventListener("pointermove", function (e) { if (dragging || e.pointerType === "mouse") fromEvent(e); });
  ["pointerup", "pointercancel"].forEach(function (t) { cmp.addEventListener(t, function () { dragging = false; }); });
  cmpRange.addEventListener("input", function () { setSplit(+cmpRange.value); });

  /* ---------------- work ---------------- */
  var grid = $("#work-grid"), filterEl = $("#work-filter");
  var previews = [];
  var CAT = { tour: "Tours", reel: "Reels", event: "Events" };
  var work = C.work || [];
  work.forEach(function (item) {
    if (item.private) { grid.appendChild(privateTile(item)); return; }
    var src = item.source || {}, playable = hasSrc(src);
    var loopSrc = item.loop ? { type: "mp4", url: item.loop } : ((src.type === "hls" || src.type === "mp4") && item.preview ? src : null);
    var ready = playable || !!loopSrc || !!item.poster;
    var t = el(playable ? "button" : "div", "tile" + (item.format === "v" ? " v" : item.format === "wide" ? " wide" : "") + (playable ? "" : " still") + (ready ? "" : " empty"));
    t.dataset.cat = item.category || "";
    if (playable) { t.type = "button"; t.setAttribute("aria-label", "Play " + item.title); }
    var p = el("div", "poster"); if (item.poster) p.style.backgroundImage = "url(\"" + encodeURI(item.poster) + "\")"; t.appendChild(p);
    if (loopSrc && motionOK && !saveData) {
      var v = mutedLoop(item.poster); t.appendChild(v); previews.push({ v: v, src: loopSrc, started: false });
    }
    t.appendChild(el("span", "fmt", item.format === "v" ? "9:16" : item.format === "wide" ? "21:9" : "16:9"));
    var m = el("div", "meta"), txt = el("div");
    txt.appendChild(el("h3", null, item.title));
    txt.appendChild(el("p", null, ready ? item.meta : item.meta + " · coming soon"));
    m.appendChild(txt); if (playable) m.appendChild(el("span", "go")); t.appendChild(m);
    if (playable) t.addEventListener("click", function () { openLightbox(item); });
    grid.appendChild(t);
  });
  function privateTile(item) {
    var t = el("div", "tile private" + (item.format === "v" ? " v" : item.format === "wide" ? " wide" : ""));
    t.dataset.cat = "private";
    var inner = el("div", "private-in");
    inner.appendChild(el("span", "label", item.label || "Private reel"));
    var h = el("h3", null, item.title || "More work under NDA."); inner.appendChild(h);
    inner.appendChild(el("p", null, item.text || ""));
    var a = el("a", "btn btn-solid", item.cta || "Request the private reel"); a.href = "#start";
    var arr = el("span", "arr", "→"); arr.setAttribute("aria-hidden", "true"); a.appendChild(arr);
    a.addEventListener("click", function () { var cb = $("#f-private"); if (cb) cb.checked = true; });
    inner.appendChild(a); t.appendChild(inner);
    return t;
  }
  var cats = []; work.forEach(function (w) { if (!w.private && w.category && cats.indexOf(w.category) < 0) cats.push(w.category); });
  if (cats.length > 1) {
    ["all"].concat(cats).forEach(function (c, i) {
      var b = el("button", null, c === "all" ? "All" : (CAT[c] || c)); b.type = "button"; b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        filterEl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        grid.querySelectorAll(".tile").forEach(function (tile) { tile.hidden = !(c === "all" || tile.dataset.cat === c || tile.dataset.cat === "private"); });
      });
      filterEl.appendChild(b);
    });
  } else { filterEl.hidden = true; }
  if (previews.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var pv = previews.filter(function (x) { return x.v === e.target; })[0]; if (!pv) return;
        if (e.isIntersecting) { if (!pv.started) { attach(pv.v, pv.src, true); pv.started = true; } safePlay(pv.v); }
        else pv.v.pause();
      });
    }, { rootMargin: "200px 0px", threshold: 0.25 });
    previews.forEach(function (pv) { io.observe(pv.v); });
  }

  /* ---------------- proof / editor ---------------- */
  var stats = C.stats || [], quotes = C.testimonials || [];
  if (stats.length || quotes.length) {
    $("#proof").hidden = false;
    if (stats.length) {
      var st = $("#stats"); st.hidden = false;
      stats.forEach(function (s) { var d = el("div"); d.appendChild(el("b", null, s.value)); d.appendChild(el("span", null, s.label)); st.appendChild(d); });
    }
    quotes.forEach(function (q) {
      var f = el("figure", "quote"); f.appendChild(el("blockquote", null, "“" + q.quote + "”"));
      var cap = el("figcaption");
      if (q.photo) { var im = el("img"); im.src = q.photo; im.alt = ""; im.loading = "lazy"; cap.appendChild(im); }
      var who = el("span"); who.appendChild(el("b", null, q.name)); who.appendChild(document.createTextNode(q.role || "")); cap.appendChild(who);
      f.appendChild(cap); $("#quotes").appendChild(f);
    });
  }
  var ed = C.editor || {};
  if (ed.name) {
    $("#editor").hidden = false;
    $("#editor-role").textContent = ed.role || "Your editor";
    $("#editor-title").textContent = ed.name;
    $("#editor-bio").textContent = ed.bio || "";
    var ph = $("#editor-photo");
    if (ed.photo) { ph.src = ed.photo; ph.alt = ed.name; } else { ph.remove(); $("#editor").querySelector(".editor").style.gridTemplateColumns = "1fr"; }
  }

  /* ---------------- overnight ribbon ---------------- */
  var cityTabs = $("#city-tabs"), statement = $("#statement"), ribbon = $("#ribbon");
  var localTz = ""; try { localTz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  var cur = 0; cities.forEach(function (c, i) { if (c.tz === localTz) cur = i; });
  function pos(h) { return Math.max(0, Math.min(100, (h - 12) / 24 * 100)); }
  function renderRibbon() {
    var c = cities[cur]; if (!c) return;
    var now = new Date();
    var delta = (offsetMin(c.tz, now) - offsetMin(studio.timezone, now)) / 60;
    var up = c.upload, dl = c.deliver + 24;
    statement.textContent = "";
    statement.appendChild(document.createTextNode("It's " + timeIn(c.tz, now) + " in " + c.name + ". Upload by "));
    statement.appendChild(el("em", null, fmtHour(up)));
    statement.appendChild(document.createTextNode(" and the edit is in your inbox by "));
    statement.appendChild(el("em", null, fmtHour(c.deliver)));
    statement.appendChild(document.createTextNode("."));
    ribbon.textContent = "";
    var axis = el("div", "axis");
    var sh = el("div", "blk shoot"); sh.style.left = pos(12) + "%"; sh.style.width = (pos(Math.min(up - 1, 17)) - pos(12)) + "%"; axis.appendChild(sh);
    for (var k = -1; k <= 2; k++) {
      var a = Math.max(studio.startHour + delta + 24 * k, up), b = Math.min(studio.endHour + delta + 24 * k, dl);
      if (b > a) { var e = el("div", "blk edit"); e.style.left = pos(a) + "%"; e.style.width = (pos(b) - pos(a)) + "%"; axis.appendChild(e); }
    }
    ribbon.appendChild(axis);
    function mark(h, label, end) { var m = el("div", "mark" + (end ? " end" : "")); m.style.left = pos(h) + "%"; m.appendChild(el("span", null, label)); ribbon.appendChild(m); }
    mark(up, "Upload " + fmtHour(up));
    mark(dl, "Delivered " + fmtHour(c.deliver), pos(dl) > 80);
    var lh = (offsetMin(c.tz, now) / 60 + now.getUTCHours() + now.getUTCMinutes() / 60 + 48) % 24;
    var n = el("div", "now"); n.style.left = (((lh - 12 + 24) % 24) / 24 * 100) + "%"; n.appendChild(el("span", null, "Now")); ribbon.appendChild(n);
    var ticks = el("div", "ticks"); ["12 PM", "6 PM", "12 AM", "6 AM", "12 PM"].forEach(function (t) { ticks.appendChild(el("span", null, t)); }); ribbon.appendChild(ticks);
    cityTabs.querySelectorAll("button").forEach(function (bt, j) { bt.setAttribute("aria-pressed", j === cur ? "true" : "false"); });
  }
  cities.forEach(function (c, i) { var b = el("button", null, c.short || c.name); b.type = "button"; b.addEventListener("click", function () { cur = i; renderRibbon(); }); cityTabs.appendChild(b); });
  renderRibbon(); setInterval(renderRibbon, 60000);

  /* ---------------- calculator ---------------- */
  var PK = { reel: { price: 60, hours: 1.5 }, tour: { price: 70, hours: 3 }, pack: { price: 100, hours: 4 } };
  var pkg = "pack", nIn = $("#calc-n"), fIn = $("#calc-founding");
  var money = function (x) { return "$" + Math.round(x).toLocaleString("en-US"); };
  function calc() {
    var n = +nIn.value, p = PK[pkg];
    var vol = n >= 25 ? 0.15 : n >= 10 ? 0.10 : 0, d = fIn.checked ? Math.max(0.2, vol) : vol;
    var total = n * p.price * (1 - d), hrs = n * p.hours;
    $("#calc-n-out").textContent = n;
    nIn.style.setProperty("--fill", ((n - 1) / 59 * 100) + "%");
    $("#calc-total").textContent = money(total);
    $("#calc-per").textContent = "per month · " + money(p.price * (1 - d)) + " per listing" + (d ? " (−" + Math.round(d * 100) + "%)" : "");
    $("#calc-hours").textContent = (Math.round(hrs * 10) / 10) + " h";
    $("#calc-evenings").textContent = "back on your calendar, about " + Math.max(1, Math.round(hrs / 3)) + " evenings";
  }
  $("#calc-pkg").querySelectorAll("button").forEach(function (b) {
    b.addEventListener("click", function () { pkg = b.dataset.p; $("#calc-pkg").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); calc(); });
  });
  nIn.addEventListener("input", calc); fIn.addEventListener("change", calc); calc();

  /* ---------------- calibration strip ---------------- */
  var ck = $("#checker"); CHECKER.forEach(function (c) { var i = el("i"); i.style.background = c; ck.appendChild(i); });

  /* ---------------- lightbox ---------------- */
  var lb = $("#lightbox"), frame = $("#lb-frame"), lbHls = null;
  function openLightbox(item) {
    var src = item.source;
    frame.className = "lb-frame" + (item.format === "v" ? " v" : "");
    frame.textContent = "";
    if (src.type === "vimeo" || src.type === "youtube") {
      var id = encodeURIComponent(src.id || src.url), f = el("iframe");
      f.allow = "autoplay; fullscreen; picture-in-picture"; f.allowFullscreen = true; f.title = item.title;
      f.src = src.type === "vimeo"
        ? "https://player.vimeo.com/video/" + id + "?autoplay=1&dnt=1&title=0&byline=0&portrait=0"
        : "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      frame.appendChild(f);
    } else {
      var v = el("video"); v.controls = true; v.playsInline = true; if (item.poster) v.poster = item.poster;
      frame.appendChild(v);
      lbHls = attach(v, src, false);
      if (lbHls) lbHls.on(window.Hls.Events.MANIFEST_PARSED, function () { safePlay(v); });
      else v.addEventListener("loadedmetadata", function () { safePlay(v); }, { once: true });
    }
    previews.forEach(function (pv) { pv.v.pause(); });
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
  }
  function closeLightbox() {
    if (lbHls) { lbHls.destroy(); lbHls = null; }
    frame.textContent = "";
    if (lb.open && lb.close) lb.close(); else lb.removeAttribute("open");
  }
  $("#lb-close").addEventListener("click", closeLightbox);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  lb.addEventListener("close", function () { if (frame.firstChild) closeLightbox(); });

  /* ---------------- form ---------------- */
  var form = $("#lead-form"), status = $("#form-status"), submit = $("#f-submit");
  function say(msg, err) { status.textContent = msg; status.classList.toggle("err", !!err); }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#f-name"), email = $("#f-email"), link = $("#f-link");
    if (!name.value.trim()) { say("Add your name.", true); name.focus(); return; }
    if (!email.value || !email.checkValidity()) { say("Add a valid email so we can send your edit back.", true); email.focus(); return; }
    if (link.value && !link.checkValidity()) { say("The footage link should start with https://", true); link.focus(); return; }
    var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
    submit.disabled = true; say("Sending…");
    fetch(C.formEndpoint || "/api/lead", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || "status " + r.status); return j; }); })
      .then(function () {
        var box = el("div", "sent");
        box.appendChild(el("p", "label", "Request received"));
        box.appendChild(el("p", "h3", "Thanks, " + data.name.split(" ")[0] + ". We'll reply within a few hours with an upload link."));
        box.appendChild(el("p", "lead", "Want to speed it up? Send the footage link to @keygrade_media on Instagram."));
        $("#form-wrap").replaceChildren(box);
      })
      .catch(function (err) {
        say((err && err.message && err.message.indexOf("status") !== 0 ? err.message + " " : "That didn't go through. ") + "You can also DM @keygrade_media on Instagram.", true);
        submit.disabled = false;
      });
  });
})();
