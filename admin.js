(function () {
    "use strict";
    var C = window.CWH, $ = C.$, $$ = C.$$, esc = C.esc, money = C.money, D = C.D, save = C.save, byId = C.byId, price = C.price, pic = C.pic, stars = C.stars;
    var USER = "admin", PASS = "Hub@2026", tab = "prod";
    function authed() { return window.CWH_S.getAdmin() }
    function setAuth(v) { window.CWH_S.setAdmin(v) }
    function msg(t) { $("#admMsg").textContent = t }
    function show() { var a = authed(); $("#loginPage").hidden = a; $("#dash").hidden = !a; if (a) render() }
    $("#login").addEventListener("submit", function (e) {
        e.preventDefault();
        if ($("#user").value.trim() === USER && $("#pass").value === PASS) { setAuth(true); $("#loginErr").textContent = ""; $("#pass").value = ""; show() }
        else $("#loginErr").textContent = "The username or password is not correct. Please try again."
    });
    $("#logout").addEventListener("click", function () { setAuth(false); show(); window.dispatchEvent(new Event("cwh-auth")) });
    window.addEventListener("cwh-auth", show);
    window.addEventListener("hashchange", show);
    $(".tabs").addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (!c) return; tab = c.dataset.t; render() });
    function total(o) { return o.items.reduce(function (t, i) { return t + i.qty * i.price }, 0) }
    function render() {
        $$(".tabs .chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.t === tab) });
        $("#tProd").hidden = tab !== "prod"; $("#tOrd").hidden = tab !== "ord"; $("#tRev").hidden = tab !== "rev";
        var rev = D.orders.reduce(function (s, o) { return s + total(o) }, 0), low = D.products.filter(function (p) { return p.stock <= 5 }).length;
        $("#stats").innerHTML = '<div class="fact"><b>' + D.products.length + '</b>Products</div><div class="fact"><b>' + D.orders.length + '</b>Orders</div><div class="fact"><b>' + money(rev) + '</b>Order value</div><div class="fact"><b>' + low + '</b>Low or no stock</div><div class="fact"><b>' + D.reviews.length + '</b>Reviews</div>';
        $("#pBody").innerHTML = D.products.map(function (p) {
            var id = p.id, n = esc(p.name);
            return '<tr><td>' + pic(p) + '<label class="up">Change photo<input type="file" accept="image/*" data-photo="' + id + '" hidden></label></td><td><b>' + n + '</b><br><small>' + esc(p.cat) + '</small></td><td><input type="number" step="0.01" min="0" value="' + p.price + '" data-f="price" data-id="' + id + '" aria-label="Price for ' + n + '"></td><td><input type="number" step="1" min="0" max="90" value="' + (p.offer || 0) + '" data-f="offer" data-id="' + id + '" aria-label="Offer percent for ' + n + '"></td><td><input type="number" step="1" min="0" value="' + p.stock + '" data-f="stock" data-id="' + id + '" aria-label="Stock for ' + n + '"></td><td><button class="btn small" data-save="' + id + '">Save</button> <button class="btn danger small" data-del="' + id + '">Remove</button></td></tr>'
        }).join("");
        $("#tOrd").innerHTML = D.orders.length ? D.orders.map(function (o, i) { return '<div class="ordcard"><b>' + esc(o.id) + '</b> &middot; ' + esc(o.date) + ' &middot; ' + esc(o.name) + ' (' + esc(o.email) + ')<span>' + o.items.map(function (x) { return x.qty + " x " + esc(x.name) }).join(", ") + '</span><b>Total ' + money(total(o)) + '</b><label>Status <select data-os="' + i + '">' + ["New", "Packed", "Dispatched", "Complete"].map(function (s) { return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>' }).join("") + '</select></label></div>' }).join("") : '<p class="hint">No orders yet.</p>';
        $("#tRev").innerHTML = D.reviews.length ? D.reviews.map(function (r, i) { var p = byId(r.pid); return '<div class="ordcard"><span><span class="stars">' + stars(r.rating) + '</span> <b>' + esc(p ? p.name : "Removed product") + '</b></span><span>' + esc(r.text) + '</span><small>' + esc(r.name) + ', ' + esc(r.date) + '</small><button class="btn danger small" data-rd="' + i + '" style="justify-self:start">Delete review</button></div>' }).join("") : '<p class="hint">No reviews yet.</p>'
    }
    /* resize any chosen photo to a web-sized JPEG before saving */
    function readPhoto(f, cb) { var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var w = Math.min(700, im.width), h = Math.round(im.height * w / im.width), c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); cb(c.toDataURL("image/jpeg", .82)) }; im.onerror = function () { cb(null) }; im.src = fr.result }; fr.readAsDataURL(f) }
    $("#dash").addEventListener("change", function (e) {
        var t = e.target;
        if (t.dataset.os != null) { D.orders[+t.dataset.os].status = t.value; save(); msg("Order status updated.") }
        if (t.dataset.photo && t.files[0]) { var p = byId(t.dataset.photo); readPhoto(t.files[0], function (u) { if (!u) { msg("That file could not be read as a picture."); return } p.img = u; save(); msg("Photo updated for " + p.name + "."); render() }) }
    });
    $("#dash").addEventListener("click", function (e) {
        var s = e.target.closest("[data-save]"), d = e.target.closest("[data-del]"), r = e.target.closest("[data-rd]");
        if (s) {
            var p = byId(s.dataset.save), g = function (f) { return $('[data-f="' + f + '"][data-id="' + p.id + '"]').value }, pr = parseFloat(g("price")), of = parseInt(g("offer"), 10) || 0, st = parseInt(g("stock"), 10);
            if (!(pr >= 0) || !(st >= 0) || of < 0 || of > 90) { msg("Please enter a valid price, an offer from 0 to 90 and a stock number."); return }
            p.price = pr; p.offer = of; p.stock = st; save(); msg(p.name + " updated. Customers now see " + money(price(p)) + (of ? " (" + of + "% off)" : "") + "."); render()
        }
        if (d) { var q = byId(d.dataset.del); if (!confirm("Remove " + q.name + " from the shop?")) return; D.products.splice(D.products.indexOf(q), 1); save(); msg(q.name + " removed."); render() }
        if (r) { D.reviews.splice(+r.dataset.rd, 1); save(); render() }
    });
    $("#addForm").addEventListener("submit", function (e) {
        e.preventDefault();
        var n = $("#apn").value.trim(), pr = parseFloat($("#app").value), st = parseInt($("#aps").value, 10), f = $("#api").files[0];
        if (!n || !(pr >= 0) || !(st >= 0)) { $("#addErr").textContent = "Please enter a name, a price and a stock quantity."; return }
        $("#addErr").textContent = "";
        function add(img) { D.products.push({ id: "p" + (D.nid++), name: n, price: pr, stock: st, cat: $("#apc").value, art: "box2", desc: $("#apd").value.trim(), img: img || "", offer: 0 }); save(); $("#addForm").reset(); msg(n + " added to the shop."); render() }
        if (f) readPhoto(f, function (u) { add(u) }); else add("")
    });
    show();
})();
