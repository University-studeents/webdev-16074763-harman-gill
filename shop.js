(function () {
    "use strict";
    var C = window.CWH, $ = C.$, $$ = C.$$, esc = C.esc, money = C.money, D = C.D, save = C.save, byId = C.byId, price = C.price, pic = C.pic, stars = C.stars;
    var cart = {}, filter = "all";

    /* ---- shop ---- */
    function avg(id) { var r = D.reviews.filter(function (x) { return x.pid === id }); return r.length ? { n: r.length, a: r.reduce(function (s, x) { return s + x.rating }, 0) / r.length } : null }
    function renderShop() {
        $("#products").innerHTML = D.products.filter(function (p) { return filter === "all" || p.cat === filter }).map(function (p) {
            var a = avg(p.id), out = p.stock <= 0;
            return '<article class="prod">' + pic(p, "pic") + '<div class="in"><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc || "") + '</p><span class="price">' + (p.offer ? '<s class="was">' + money(p.price) + '</s> ' + money(price(p)) + ' <span class="offer">' + p.offer + '% off</span>' : money(p.price)) + '</span><span class="stock' + (p.stock > 0 && p.stock <= 5 ? ' low' : '') + '">' + (out ? 'Out of stock' : p.stock <= 5 ? 'Only ' + p.stock + ' left' : 'In stock') + '</span><div class="row"><button class="btn small" data-add="' + p.id + '"' + (out ? ' disabled' : '') + '>Add to basket</button><button class="btn ghost small" data-rev="' + p.id + '">Reviews' + (a ? ' (' + a.n + ')' : '') + '</button></div>' + (a ? '<span class="stars" aria-label="' + a.a.toFixed(1) + ' out of 5">' + stars(Math.round(a.a)) + '</span>' : '') + '</div></article>'
        }).join("");
    }
    function renderBasket() {
        var ids = Object.keys(cart), tot = 0, n = 0;
        $("#bItems").innerHTML = ids.length ? ids.map(function (id) {
            var p = byId(id); if (!p) return ""; var q = cart[id]; tot += q * price(p); n += q;
            return '<div class="bline"><span>' + esc(p.name) + ' (' + money(price(p)) + ')</span><span class="qty"><button class="iconbtn" data-q="-1" data-id="' + id + '" aria-label="Fewer ' + esc(p.name) + '">&minus;</button><b aria-live="polite">' + q + '</b><button class="iconbtn" data-q="1" data-id="' + id + '" aria-label="More ' + esc(p.name) + '">+</button></span></div>'
        }).join("") + '<p class="price" style="margin-top:.5rem">Total: ' + money(tot) + '</p>' : '<p class="hint">Your basket is empty.</p>';
        $("#bCount").textContent = n ? "(" + n + " items)" : ""; $("#checkout").hidden = !ids.length;
    }
    $("#shopFilters").addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (!c) return; filter = c.dataset.c; $$("#shopFilters .chip").forEach(function (x) { x.setAttribute("aria-pressed", x === c) }); renderShop() });
    $("#products").addEventListener("click", function (e) {
        var a = e.target.closest("[data-add]");
        if (a) { var p = byId(a.dataset.add); cart[p.id] = Math.min((cart[p.id] || 0) + 1, p.stock); renderBasket(); $("#orderOk").textContent = p.name + " added to your basket."; return }
        var r = e.target.closest("[data-rev]"); if (r) openRev(r.dataset.rev)
    });
    $("#bItems").addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (!b) return; var id = b.dataset.id, p = byId(id); cart[id] = Math.min(p.stock, (cart[id] || 0) + Number(b.dataset.q)); if (cart[id] <= 0) delete cart[id]; renderBasket() });
    $("#checkout").addEventListener("submit", function (e) {
        e.preventDefault();
        var nm = $("#ofn").value.trim(), em = $("#oem").value.trim(), ok = true;
        $("#ofnErr").textContent = nm ? "" : "Please enter your name."; $("#oemErr").textContent = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? "" : "Please enter a valid email address.";
        if (!nm || $("#oemErr").textContent) return;
        var items = Object.keys(cart).map(function (id) { var p = byId(id); p.stock -= cart[id]; return { id: id, name: p.name, qty: cart[id], price: price(p) } });
        var id = "WH-" + (1000 + D.orders.length + 1);
        D.orders.unshift({ id: id, date: new Date().toISOString().slice(0, 10), name: nm, email: em, status: "New", items: items }); save(); cart = {};
        $("#checkout").reset(); renderBasket(); renderShop(); var o = $("#orderOk"); o.textContent = "Thank you. Your order " + id + " is placed."; o.focus()
    });
    var revId = null;
    function openRev(id) {
        revId = id; var p = byId(id), rs = D.reviews.filter(function (x) { return x.pid === id });
        $("#revTitle").textContent = "Reviews: " + p.name;
        $("#revList").innerHTML = rs.length ? rs.map(function (x) { return '<div class="rev"><span class="stars">' + stars(x.rating) + '</span> <b>' + esc(x.name) + '</b><p>' + esc(x.text) + '</p></div>' }).join("") : '<p class="hint">No reviews yet. Be the first.</p>';
        $("#revPanel").hidden = false; $("#revPanel").scrollIntoView({ behavior: "smooth", block: "center" })
    }
    $("#revClose").addEventListener("click", function () { $("#revPanel").hidden = true });
    $("#revForm").addEventListener("submit", function (e) {
        e.preventDefault(); var t = $("#rvt").value.trim();
        $("#rvtErr").textContent = t ? "" : "Please write a short review."; if (!t) return;
        D.reviews.unshift({ pid: revId, name: $("#rvn").value.trim() || "Anonymous", rating: +$("#rvr").value, text: t, date: new Date().toISOString().slice(0, 10) }); save(); $("#revForm").reset(); openRev(revId); renderShop()
    });

    window.addEventListener("cwh-data", function () { renderShop(); renderBasket() });
    renderShop(); renderBasket();
})();
