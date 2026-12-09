(function () {
    "use strict";
    var $ = function (s) { return document.querySelector(s) };
    var USER = "admin", PASS = "Hub@2026";
    var single = !!$("#adminPage"), ADMIN = single ? "#admin" : "admin.html";
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
    function getUser() { return window.CWH_S.getUser() }
    function isAdmin() { return window.CWH_S.getAdmin() }
    function setAdmin(v) { window.CWH_S.setAdmin(v) }
    function setUser(u) { window.CWH_S.setUser(u) }

    var dlg = document.createElement("dialog"); dlg.id = "authDlg"; dlg.setAttribute("aria-labelledby", "authT");
    dlg.innerHTML = '<div class="dlg"><div class="dlg-top"><h2 id="authT" style="font-size:1.4rem">Log in</h2><button class="iconbtn" id="authX" type="button" aria-label="Close">&times;</button></div>' +
        '<div id="aChoose"><p class="hint" style="margin-bottom:.8rem">Who is logging in?</p><div style="display:grid;gap:.7rem"><button class="btn" id="chUser" type="button">Log in as user</button><button class="btn ghost" id="chAdmin" type="button">Log in as admin</button></div></div>' +
        '<form id="aUser" novalidate hidden><div class="field"><label for="auN">Your name</label><input id="auN" autocomplete="name"></div><div class="field"><label for="auE">Email address</label><input id="auE" type="email" autocomplete="email"></div><span class="err" id="auErr" role="alert"></span><div class="dlg-act"><button class="btn ghost" type="button" data-back>Back</button><button class="btn" type="submit">Log in</button></div></form>' +
        '<form id="aAdmin" novalidate hidden><div class="field"><label for="adU">Admin username</label><input id="adU" autocomplete="username"></div><div class="field"><label for="adP">Password</label><input id="adP" type="password" autocomplete="current-password"></div><span class="err" id="adErr" role="alert"></span><div class="dlg-act"><button class="btn ghost" type="button" data-back>Back</button><button class="btn" type="submit">Log in</button></div></form></div>';
    document.body.appendChild(dlg);
    function pane(p) { $("#aChoose").hidden = p !== "c"; $("#aUser").hidden = p !== "u"; $("#aAdmin").hidden = p !== "a"; $("#authT").textContent = p === "u" ? "User login" : p === "a" ? "Admin login" : "Log in"; var f = p === "u" ? $("#auN") : p === "a" ? $("#adU") : $("#chUser"); f.focus() }
    function open() { pane("c"); dlg.showModal() }
    function close() { dlg.close() }
    $("#authX").onclick = close;
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close() });
    $("#chUser").onclick = function () { pane("u") }; $("#chAdmin").onclick = function () { pane("a") };
    Array.prototype.forEach.call(dlg.querySelectorAll("[data-back]"), function (b) { b.onclick = function () { pane("c") } });
    $("#aUser").addEventListener("submit", function (e) {
        e.preventDefault(); var n = $("#auN").value.trim(), m = $("#auE").value.trim();
        if (!n || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { $("#auErr").textContent = "Please enter your name and a valid email address."; return }
        $("#auErr").textContent = ""; setUser({ name: n, email: m }); setAdmin(false); close(); changed()
    });
    $("#aAdmin").addEventListener("submit", function (e) {
        e.preventDefault();
        if ($("#adU").value.trim() !== USER || $("#adP").value !== PASS) { $("#adErr").textContent = "The username or password is not correct. Please try again."; return }
        $("#adErr").textContent = ""; $("#adP").value = ""; setUser(null); setAdmin(true); close(); changed(); if (single) location.hash = "#admin"; else if (!/admin\.html$/.test(location.pathname)) location.href = "admin.html"
    });
    function logout() { setAdmin(false); setUser(null); changed(); if (single && location.hash === "#admin") location.hash = "#shop"; else if (!single && /admin\.html$/.test(location.pathname)) location.href = "index.html" }
    function prefill() { var u = getUser(); if (!u) return;[["#ofn", u.name], ["#oem", u.email], ["#rvn", u.name], ["#fn", u.name], ["#em", u.email], ["#cn", u.name], ["#ce", u.email]].forEach(function (x) { var el = $(x[0]); if (el && !el.value) el.value = x[1] }) }
    function render() {
        var a = $("#authArea"); if (!a) return; var u = getUser();
        if (isAdmin()) a.innerHTML = '<a class="iconbtn stafflink" href="' + ADMIN + '">Admin dashboard</a><button class="iconbtn" id="authOut" type="button">Log out</button>';
        else if (u) a.innerHTML = '<span class="hello">Hi, ' + esc(u.name.split(" ")[0]) + '</span><button class="iconbtn" id="authOut" type="button">Log out</button>';
        else a.innerHTML = '<button class="iconbtn" id="authIn" type="button">Login</button>';
        var i = $("#authIn"), o = $("#authOut"); if (i) i.onclick = open; if (o) o.onclick = logout; prefill()
    }
    function changed() { render(); window.dispatchEvent(new Event("cwh-auth")) }
    window.addEventListener("cwh-auth", render);
    render();
})();
