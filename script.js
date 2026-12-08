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
    filter = f;
    $$("#filters .chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.f === f) });
    renderServices(); renderCalendar(); renderEvents(); fillSelect();
  }
  $("#filters").addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (c) setFilter(c.dataset.f) });
  $$(".path").forEach(function (b) { b.addEventListener("click", function () { setFilter(b.dataset.go); $("#services").scrollIntoView() }) });
})();