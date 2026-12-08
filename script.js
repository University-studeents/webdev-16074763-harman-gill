(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s) }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) };

  /* ---------- data ---------- */
  var SERVICES = [
    {
      id: "move", aud: "joint", title: "Physical activity", tag: "Move well",
      sum: "Low-impact classes designed for stiff or sore joints, suitable for beginners.",
      items: ["Gentle Joints Movement (chair and standing options)", "Water exercise at the local pool", "Walk and Talk groups", "Physio-led joint clinic, by referral or self-referral"],
      how: "Wear comfortable clothes. No experience needed. Rest whenever you like."
    },
    {
      id: "nutri", aud: "joint", title: "Healthy eating and weight support", tag: "Eat well",
      sum: "Friendly, judgement-free sessions on food, energy and managing weight in midlife.",
      items: ["Healthy Eating workshops with a registered dietitian", "Cooking on a budget classes", "One-to-one weight management check-ins", "Peer groups to share what works"],
      how: "Join a workshop, or ask for a one-to-one at reception."
    },
    {
      id: "mind", aud: "all", title: "Mental wellbeing", tag: "Feel well",
      sum: "Space to talk, relax and build coping skills, on your own or with others.",
      items: ["Mindful Mornings sessions", "Drop-in listening service", "Stress and sleep workshops", "Signposting to NHS talking therapies"],
      how: "Drop in or book. Everything you say is treated with respect."
    },
    {
      id: "family", aud: "child", title: "Family and children's support", tag: "Together",
      sum: "Activities and advice for parents, carers and children from babies to teenagers.",
      items: ["Parent and Toddler Sensory Sessions", "Family Craft and Play mornings", "Parenting workshops and drop-in advice", "Teen and Parent Wellbeing workshops"],
      how: "Children must come with an adult. A quiet space is available."
    },
    {
      id: "social", aud: "all", title: "Community and support networks", tag: "Connect",
      sum: "Meet neighbours, volunteer, or find a group that suits you.",
      items: ["Coffee and chat mornings", "Volunteering opportunities", "Carers support group", "Befriending scheme"],
      how: "Turn up, or leave your details at reception."
    }
  ];
  var EVENTS = [
    { id: "e1", d: "2026-12-09", t: "10:00", title: "Gentle Joints Movement", aud: "joint", cat: "Move", place: "Studio 2", spaces: 12, desc: "A 45 minute low-impact class with chair options." },
    { id: "e2", d: "2026-12-12", t: "10:30", title: "Family Craft and Play Morning", aud: "child", cat: "Family", place: "Main hall", spaces: 20, desc: "Creative play for ages 2 to 8 with a grown-up." },
    { id: "e3", d: "2026-12-15", t: "18:30", title: "Healthy Eating Workshop", aud: "joint", cat: "Nutrition", place: "Kitchen room", spaces: 15, desc: "Practical food ideas for energy and healthy weight in midlife." },
    { id: "e4", d: "2026-12-17", t: "10:00", title: "Parent and Toddler Sensory Session", aud: "child", cat: "Family", place: "Quiet room", spaces: 10, desc: "Soft play and songs in a calm setting." },
    { id: "e5", d: "2026-12-19", t: "11:00", title: "Winter Walk and Talk", aud: "all", cat: "Move", place: "Meet at reception", spaces: 25, desc: "A gentle 3 km walk with time for a chat." },
    { id: "e6", d: "2027-01-06", t: "10:00", title: "Gentle Joints Movement", aud: "joint", cat: "Move", place: "Studio 2", spaces: 12, desc: "A 45 minute low-impact class with chair options." },
    { id: "e7", d: "2027-01-09", t: "10:00", title: "Teen and Parent Wellbeing Workshop", aud: "child", cat: "Family", place: "Main hall", spaces: 16, desc: "Talk about stress, sleep and screen time together." },
    { id: "e8", d: "2027-01-12", t: "18:30", title: "Mindful Mornings, evening edition", aud: "all", cat: "Mind", place: "Studio 1", spaces: 18, desc: "Guided relaxation and breathing. No experience needed." },
    { id: "e9", d: "2027-01-14", t: "12:00", title: "Cooking on a Budget", aud: "joint", cat: "Nutrition", place: "Kitchen room", spaces: 12, desc: "Cook a healthy two-course meal and take the recipes home." },
    { id: "e10", d: "2027-01-21", t: "10:00", title: "Water Exercise for Joints", aud: "joint", cat: "Move", place: "Local pool", spaces: 14, desc: "Supportive, warm-water movement. Pool entry included." },
    { id: "e11", d: "2027-02-03", t: "10:00", title: "Gentle Joints Movement", aud: "joint", cat: "Move", place: "Studio 2", spaces: 12, desc: "A 45 minute low-impact class with chair options." },
    { id: "e12", d: "2027-02-06", t: "10:30", title: "Family Movement Day", aud: "child", cat: "Family", place: "Main hall", spaces: 30, desc: "Games, dance and active play for all ages." }
  ];
  var MONTHS = [[2026, 11], [2027, 0], [2027, 1]]; /* Dec 2026, Jan 2027, Feb 2027 */
  var TODAY = "2026-12-06";
  var filter = "all", mi = 0, selDay = null;

  function fmtDate(iso, o) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("en-GB", o) }
  function match(aud) { return filter === "all" || aud === "all" || aud === filter }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }

  /* ---------- menu ---------- */
  var menuBtn = $("#menuBtn"), nav = $("#nav");
  function setMenu(open) { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open) }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")) });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false) });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus() } });

  /* current section highlight */
  var links = $$("#nav a"), secs = links.map(function (a) { return $(a.getAttribute("href")) });
  function spy() {
    var y = window.scrollY + 120, cur = 0; secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current") })
  }
  window.addEventListener("scroll", spy, { passive: true }); spy();

  /* ---------- text size ---------- */
  var scale = 1;
  try { var sv = parseFloat(localStorage.getItem("cwh-fs")); if (sv >= .9 && sv <= 1.4) scale = sv } catch (e) { }
  function applyScale() { document.documentElement.style.setProperty("--fs", scale); try { localStorage.setItem("cwh-fs", scale) } catch (e) { } }
  $("#larger").addEventListener("click", function () { scale = Math.min(1.4, +(scale + .1).toFixed(2)); applyScale() });
  $("#smaller").addEventListener("click", function () { scale = Math.max(.9, +(scale - .1).toFixed(2)); applyScale() });
  applyScale();

  /* ---------- filters ---------- */
  function setFilter(f) {
    var filter = f;
    $$("#filters .chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.f === f) });
    renderServices(); renderCalendar(); renderEvents(); fillSelect();
  }
  $("#filters").addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (c) setFilter(c.dataset.f) });
  $$(".path").forEach(function (b) { b.addEventListener("click", function () { setFilter(b.dataset.go); $("#services").scrollIntoView() }) });
/* ---------- services accordion ---------- */
  function renderServices() {
    var list = SERVICES.filter(function (s) { return match(s.aud) });
    $("#acc").innerHTML = list.map(function (s, i) {
      return '<details class="svc"' + (i === 0 ? " open" : "") + '><summary><h3>' + esc(s.title) + '</h3><span class="tag">' + esc(s.tag) + '</span></summary>' +
        '<div class="svc-body"><p>' + esc(s.sum) + '</p><ul>' + s.items.map(function (x) { return "<li>" + esc(x) + "</li>" }).join("") + '</ul><p><b>How to join:</b> ' + esc(s.how) + '</p>' +
        '<a class="btn small" href="#events">See related events</a></div></details>';
    }).join("");
    $("#svcCount").textContent = list.length + " of " + SERVICES.length + " services shown";
  }
  $("#expand").addEventListener("click", function () { $$("#acc details").forEach(function (d) { d.open = true }) });
  $("#collapse").addEventListener("click", function () { $$("#acc details").forEach(function (d) { d.open = false }) });

  /* ---------- calendar ---------- */
  $("#dows").innerHTML = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (d) { return '<div class="dow" aria-hidden="true">' + d + "</div>" }).join("");
  function monthEvents() {
    var y = MONTHS[mi][0], m = MONTHS[mi][1];
    return EVENTS.filter(function (e) { var p = e.d.split("-"); return +p[0] === y && +p[1] - 1 === m && match(e.aud) })
  }
  function renderCalendar() {
    var y = MONTHS[mi][0], m = MONTHS[mi][1];
    $("#monthLabel").textContent = new Date(y, m, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    $("#prev").disabled = mi === 0; $("#next").disabled = mi === MONTHS.length - 1;
    var first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), evs = monthEvents(), html = "";
    for (var i = 0; i < first; i++)html += "<div></div>";
    for (var d = 1; d <= n; d++) {
      var iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
      var c = evs.filter(function (e) { return e.d === iso }).length;
      html += '<button type="button" class="day' + (c ? " has" : "") + (iso === TODAY ? " today" : "") + '" data-d="' + iso + '" aria-pressed="' + (selDay === iso) + '"' + (c ? "" : " disabled") +
        ' aria-label="' + fmtDate(iso, { weekday: "long", day: "numeric", month: "long" }) + (c ? ", " + c + " event" + (c > 1 ? "s" : "") : ", no events") + '">' + d + "</button>";
    }
    $("#days").innerHTML = html;
  }
  $("#days").addEventListener("click", function (e) {
    var b = e.target.closest(".day"); if (!b || b.disabled) return;
    selDay = selDay === b.dataset.d ? null : b.dataset.d; renderCalendar(); renderEvents();
    var f = $('.day[data-d="' + selDay + '"]'); if (f) f.focus();
  });
  $("#prev").addEventListener("click", function () { if (mi > 0) { mi--; selDay = null; renderCalendar(); renderEvents() } });
  $("#next").addEventListener("click", function () { if (mi < MONTHS.length - 1) { mi++; selDay = null; renderCalendar(); renderEvents() } });
  $("#clearDay").addEventListener("click", function () { selDay = null; renderCalendar(); renderEvents() });

  function renderEvents() {
    var evs = monthEvents().filter(function (e) { return !selDay || e.d === selDay });
    var lab = new Date(MONTHS[mi][0], MONTHS[mi][1], 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    $("#listTitle").textContent = selDay ? fmtDate(selDay, { weekday: "long", day: "numeric", month: "long" }) : "All events in " + lab;
    $("#clearDay").hidden = !selDay;
    $("#evlist").innerHTML = evs.length ? evs.map(function (e) {
      return '<article class="ev"><div class="ev-date"><b>' + fmtDate(e.d, { day: "numeric" }) + '</b><span>' + fmtDate(e.d, { weekday: "short" }) + '</span></div>' +
        '<div><h3>' + esc(e.title) + '</h3><p>' + esc(e.desc) + '</p><div class="meta"><span class="tag">' + esc(e.cat) + '</span><span class="tag">' + e.t + '</span><span class="tag">' + esc(e.place) + '</span><span class="tag">' + e.spaces + ' places</span></div></div>' +
        '<button class="btn small" data-book="' + e.id + '">Book</button></article>';
    }).join("") : '<p class="empty">No events match this choice. Try another month or choose Everything.</p>';
  }
  $("#evlist").addEventListener("click", function (e) {
    var b = e.target.closest("[data-book]"); if (!b) return;
    restart(); $("#evSel").value = b.dataset.book; showInfo(); $("#book").scrollIntoView();
  });

  /* ---------- booking wizard ---------- */
  var step = 1;
  function fillSelect() {
    var cur = $("#evSel").value;
    var opts = EVENTS.filter(function (e) { return match(e.aud) });
    $("#evSel").innerHTML = '<option value="">Choose a session</option>' + opts.map(function (e) {
      return '<option value="' + e.id + '">' + fmtDate(e.d, { weekday: "short", day: "numeric", month: "short" }) + ", " + e.t + " - " + esc(e.title) + "</option>"
    }).join("");
    if (opts.some(function (e) { return e.id === cur })) $("#evSel").value = cur;
    showInfo();
  }
  function evById(id) { return EVENTS.filter(function (e) { return e.id === id })[0] }
  function showInfo() { var e = evById($("#evSel").value); $("#evInfo").textContent = e ? e.desc + " Location: " + e.place + ". " + e.spaces + " places." : "" }
  $("#evSel").addEventListener("change", showInfo);

  function setErr(id, msg, input) { $(id).textContent = msg || ""; if (input) { if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid") } }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) }
  function validate(n) {
    var ok = true, first = null;
    if (n === 1) { var s = $("#evSel"); if (!s.value) { setErr("#evErr", "Please choose a session to continue.", s); ok = false; first = s } else setErr("#evErr", "", s) }
    if (n === 2) {
      var f = $("#fn"), m = $("#em");
      if (!f.value.trim()) { setErr("#fnErr", "Please enter your full name.", f); ok = false; first = first || f } else setErr("#fnErr", "", f);
      if (!validEmail(m.value.trim())) { setErr("#emErr", "Please enter an email address like name@example.com.", m); ok = false; first = first || m } else setErr("#emErr", "", m);
    }
    if (n === 3) { var k = $("#ok"); if (!k.checked) { setErr("#okErr", "Please tick the box to confirm.", k); ok = false; first = k } else setErr("#okErr", "", k) }
    if (first) first.focus();
    return ok;
  }
  function showStep(n, focus) {
    step = n;
    [1, 2, 3].forEach(function (i) { $("#s" + i).hidden = i !== n });
    $$("#steps li").forEach(function (li, i) { li.className = i + 1 < n ? "done" : i + 1 === n ? "cur" : ""; if (i + 1 === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current") });
    $("#back").hidden = n === 1;
    $("#nextStep").textContent = n === 3 ? "Confirm booking" : "Next";
    if (n === 3) {
      var e = evById($("#evSel").value), acc = $$('input[name="acc"]:checked').map(function (x) { return x.value });
      $("#review").innerHTML = "<dt>Session</dt><dd>" + esc(e.title) + "</dd><dt>When</dt><dd>" + fmtDate(e.d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", " + e.t + "</dd><dt>Where</dt><dd>" + esc(e.place) + "</dd><dt>Name</dt><dd>" + esc($("#fn").value.trim()) + "</dd><dt>Email</dt><dd>" + esc($("#em").value.trim()) + "</dd><dt>People</dt><dd>" + $("#pp").value + "</dd><dt>Prepare</dt><dd>" + (acc.length ? esc(acc.join(", ")) : "Nothing extra") + "</dd>";
    }
    var h = $("#s" + n); var t = h.querySelector("select,input"); if (focus && t && n !== 3) t.focus();
  }
  $("#nextStep").addEventListener("click", function () {
    if (!validate(step)) return;
    if (step < 3) { showStep(step + 1, true); return }
    var e = evById($("#evSel").value);
    $("#ref").textContent = "CWH-" + String(Math.floor(10000 + Math.random() * 89999));
    $("#doneMsg").textContent = "Thank you, " + $("#fn").value.trim().split(" ")[0] + ". We would send a confirmation to " + $("#em").value.trim() + " for " + e.title + " on " + fmtDate(e.d, { day: "numeric", month: "long" }) + " at " + e.t + ". (Prototype: nothing was actually sent.)";
    $("#wizForm").hidden = true; $("#steps").hidden = true; $("#done").hidden = false; $("#done").focus();
  });
  $("#back").addEventListener("click", function () { if (step > 1) showStep(step - 1, true) });
  function restart() {
    $("#wizForm").hidden = false; $("#steps").hidden = false; $("#done").hidden = true; $("#wizForm").reset();
    ["#evErr", "#fnErr", "#emErr", "#okErr"].forEach(function (i) { setErr(i, "") }); showStep(1)
  }
  $("#again").addEventListener("click", function () { restart(); $("#evSel").focus() });
  $("#wizForm").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); $("#nextStep").click() } });

  /* ---------- contact ---------- */
  $("#cForm").addEventListener("submit", function (e) {
    e.preventDefault(); var em = $("#ce"), m = $("#cm"), ok = true;
    if (!validEmail(em.value.trim())) { setErr("#ceErr", "Please enter an email address like name@example.com.", em); ok = false } else setErr("#ceErr", "", em);
    if (!m.value.trim()) { setErr("#cmErr", "Please write a short message.", m); ok = false } else setErr("#cmErr", "", m);
    if (!ok) { $("#cOk").textContent = ""; return }
    $("#cOk").textContent = "Thank you. In the live site we would reply within two working days. (Prototype: nothing was sent.)";
    $("#cForm").reset();
  });

  /* ---------- init ---------- */
  renderServices(); renderCalendar(); renderEvents(); fillSelect(); showStep(1);
})();

/* ===== effects: mouse-following glow ===== */
(function () {
  if (!window.matchMedia || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var hero = document.querySelector("#home");
  if (hero) hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    hero.style.setProperty("--hx", (e.clientX - r.left) + "px");
    hero.style.setProperty("--hy", (e.clientY - r.top) + "px");
  });
  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest && e.target.closest(".card,.path,.ev,details.svc,.panel");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
})();
