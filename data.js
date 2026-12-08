(function () {
    "use strict";
    var $ = function (s, r) { return (r || document).querySelector(s) };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) };
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
    function money(n) { return "\u00A3" + Number(n).toFixed(2) }
    /* ---- relevant illustrations drawn as SVG (shape strings on a 120x90 canvas) ---- */
    var ART = {
        bottle: '<rect x="50" y="24" width="20" height="10" rx="3" fill="#B24A33"/><rect x="44" y="34" width="32" height="46" rx="9" fill="#0F5257"/><rect x="50" y="46" width="20" height="14" rx="3" fill="#DCEBE4"/>',
        mat: '<rect x="18" y="52" width="84" height="14" rx="7" fill="#0F5257"/><circle cx="26" cy="59" r="12" fill="#B24A33"/><circle cx="26" cy="59" r="5" fill="#FBF6EE"/>',
        bands: '<ellipse cx="40" cy="50" rx="22" ry="14" fill="none" stroke="#B24A33" stroke-width="7"/><ellipse cx="72" cy="46" rx="22" ry="14" fill="none" stroke="#0F5257" stroke-width="7"/><rect x="52" y="40" width="16" height="12" rx="3" fill="#E8A93B"/>',
        waist: '<path d="M14 40 Q60 62 106 40" fill="none" stroke="#0F5257" stroke-width="8" stroke-linecap="round"/><rect x="38" y="42" width="44" height="28" rx="9" fill="#B24A33"/><path d="M42 54h36" stroke="#FBF6EE" stroke-width="3"/>',
        weights: '<rect x="22" y="36" width="12" height="26" rx="4" fill="#0F5257"/><rect x="34" y="44" width="52" height="10" fill="#B24A33"/><rect x="86" y="36" width="12" height="26" rx="4" fill="#0F5257"/>',
        book: '<path d="M60 26 Q40 18 20 26 V68 Q40 60 60 68Z" fill="#0F5257"/><path d="M60 26 Q80 18 100 26 V68 Q80 60 60 68Z" fill="#E8A93B"/><circle cx="82" cy="44" r="9" fill="#B24A33"/><path d="M82 35q4-5 8-4" stroke="#0F5257" stroke-width="3" fill="none"/>',
        box: '<rect x="22" y="34" width="34" height="30" rx="5" fill="#0F5257"/><rect x="64" y="34" width="34" height="30" rx="5" fill="#B24A33"/><rect x="22" y="28" width="34" height="8" rx="3" fill="#E8A93B"/><rect x="64" y="28" width="34" height="8" rx="3" fill="#E8A93B"/>',
        snack: '<rect x="24" y="34" width="72" height="34" rx="6" fill="#E8A93B"/><circle cx="42" cy="50" r="8" fill="#B24A33"/><circle cx="62" cy="50" r="8" fill="#0F5257"/><circle cx="80" cy="50" r="7" fill="#DCEBE4"/>',
        tote: '<path d="M42 38q0-18 18-18t18 18" fill="none" stroke="#0F5257" stroke-width="5"/><path d="M34 38h52l6 38H28z" fill="#B24A33"/><path d="M50 54l6 6 12-12" stroke="#FBF6EE" stroke-width="4" fill="none"/>',
        craft: '<rect x="26" y="40" width="68" height="30" rx="5" fill="#0F5257"/><path d="M34 40l10-18 10 18z" fill="#E8A93B"/><circle cx="74" cy="30" r="8" fill="#B24A33"/><rect x="66" y="48" width="22" height="6" fill="#DCEBE4"/>',
        colour: '<rect x="30" y="18" width="48" height="58" rx="4" fill="#E8A93B"/><circle cx="54" cy="44" r="12" fill="#FBF6EE"/><path d="M84 30l12 30-8 4-12-30z" fill="#B24A33"/>',
        puzzle: '<rect x="26" y="26" width="34" height="34" fill="#0F5257"/><rect x="60" y="26" width="34" height="34" fill="#E8A93B"/><rect x="26" y="60" width="34" height="14" fill="#B24A33"/><circle cx="60" cy="43" r="7" fill="#B24A33"/><circle cx="60" cy="60" r="7" fill="#0F5257"/>',
        sensory: '<circle cx="38" cy="50" r="16" fill="#B24A33"/><rect x="58" y="38" width="26" height="26" rx="5" fill="#0F5257"/><path d="M92 60l8-22 8 22z" fill="#E8A93B"/>',
        teddy: '<circle cx="38" cy="26" r="8" fill="#B8864E"/><circle cx="82" cy="26" r="8" fill="#B8864E"/><circle cx="60" cy="36" r="20" fill="#C9965E"/><ellipse cx="60" cy="66" rx="20" ry="18" fill="#C9965E"/><circle cx="53" cy="33" r="3" fill="#1F2A28"/><circle cx="67" cy="33" r="3" fill="#1F2A28"/><ellipse cx="60" cy="42" rx="6" ry="4" fill="#F6E3B8"/>',
        journal: '<rect x="34" y="16" width="52" height="62" rx="6" fill="#0F5257"/><rect x="40" y="16" width="4" height="62" fill="#E8A93B"/><path d="M52 34q8-8 16 0 8 8 0 16-8 8-16 0" fill="none" stroke="#FBF6EE" stroke-width="3"/>',
        box2: '<rect x="30" y="30" width="60" height="40" rx="6" fill="#0F5257"/><path d="M30 44h60" stroke="#E8A93B" stroke-width="5"/>'
    };
    function art(k) { var a = ART[k] || ART.box2; return "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCEBE4"/><stop offset="1" stop-color="#F6E3B8"/></linearGradient></defs><rect width="120" height="90" fill="url(#g)"/>' + a + '</svg>') }

    var SEED = [
        ["Reusable Water Bottle", 9.99, 40, "Movement", "bottle", "Keeps you hydrated at classes and walks."],
        ["Yoga Mat", 17.99, 18, "Movement", "mat", "Cushioned mat for gentle stretching and floor work."],
        ["Resistance Bands Set", 6.99, 35, "Movement", "bands", "Light bands for joint-friendly strength."],
        ["Walking Waist Bag", 12.99, 22, "Movement", "waist", "Hands-free storage for walks."],
        ["Fitness Hand Weights", 9.99, 25, "Movement", "weights", "Light weights for easy home exercise."],
        ["Healthy Recipe Book", 10.99, 20, "Healthy eating", "book", "Simple, budget-friendly meals."],
        ["Meal Prep Containers", 12.99, 30, "Healthy eating", "box", "Sets of containers for planning the week."],
        ["Healthy Snack Box", 5.99, 50, "Healthy eating", "snack", "A box of tasty, balanced snacks."],
        ["Reusable Shopping Bags", 4.99, 60, "Healthy eating", "tote", "Strong, washable bags."],
        ["Children's Craft Kit", 7.99, 28, "Children", "craft", "Everything for a creative afternoon."],
        ["Children's Colouring Book", 3.99, 45, "Children", "colour", "Calm colouring fun."],
        ["Educational Wooden Puzzle", 8.99, 16, "Children", "puzzle", "Learning through play."],
        ["Sensory Toys Set", 6.99, 4, "Children", "sensory", "Soft textures for sensory play."],
        ["Soft Teddy Bear", 9.99, 14, "Children", "teddy", "A cuddly friend."],
        ["Mindfulness Journal", 8.99, 26, "Calm", "journal", "Prompts for calm and reflection."]
    ];
    var KEY = "cwhShop2";
    function load() {
        try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.products) return s } catch (e) { }
        return {
            nid: 16, products: SEED.map(function (p, i) { return { id: "p" + (i + 1), name: p[0], price: p[1], stock: p[2], cat: p[3], art: p[4], desc: p[5], img: "", offer: 0 } }),
            orders: [{ id: "WH-1001", date: "2026-12-02", name: "Sample customer", email: "sample@example.com", status: "Dispatched", items: [{ id: "p2", name: "Yoga Mat", qty: 1, price: 17.99 }, { id: "p3", name: "Resistance Bands Set", qty: 1, price: 6.99 }] }],
            reviews: [{ pid: "p2", name: "Maddison", rating: 5, text: "Comfortable and great for my gentle joint class.", date: "2026-12-03" }, { pid: "p14", name: "Eva", rating: 5, text: "My daughter loves it and takes it everywhere.", date: "2026-12-04" }, { pid: "p7", name: "Sam", rating: 4, text: "Sturdy, and they stack neatly.", date: "2026-12-05" }]
        }
    }
    var D = load();
    function save() { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) { } window.dispatchEvent(new Event("cwh-data")) }
    function slug(n) { return n.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }
    function price(p) { return Math.round(p.price * (100 - (p.offer || 0))) / 100 }
    function pic(p, cls) { return '<img ' + (cls ? 'class="' + cls + '" ' : "") + 'alt="' + esc(p.name) + '" src="' + (p.img || "images/" + slug(p.name) + ".jpg") + '" data-fb="' + art(p.art) + '" onerror="this.onerror=null;this.src=this.dataset.fb">' }
    function byId(id) { return D.products.filter(function (p) { return p.id === id })[0] }

    function stars(n) { return "\u2605".repeat(n) + "\u2606".repeat(5 - n) }

    /* state kept in memory first (works even when storage or form submit is blocked) */
    var S = { admin: false, user: null };
    try { S.admin = sessionStorage.getItem("cwhAdmin") === "1" } catch (e) { }
    try { S.user = JSON.parse(localStorage.getItem("cwhUser")) } catch (e) { }
    window.CWH_S = {
        getAdmin: function () { return S.admin },
        setAdmin: function (v) { S.admin = !!v; try { sessionStorage.setItem("cwhAdmin", v ? "1" : "0") } catch (e) { } },
        getUser: function () { return S.user },
        setUser: function (u) { S.user = u || null; try { if (u) localStorage.setItem("cwhUser", JSON.stringify(u)); else localStorage.removeItem("cwhUser") } catch (e) { } }
    };
    /* submit buttons work even where the page blocks native form submission */
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('button[type="submit"]'); if (!b || !b.form) return; e.preventDefault(); b.form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })) }, true);
    window.CWH = { $: $, $$: $$, esc: esc, money: money, art: art, D: D, save: save, byId: byId, slug: slug, price: price, pic: pic, stars: stars };
})();
