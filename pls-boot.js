/* The Pulse - Marvel GDR - avvio (marvelprovacciagdr.forumfree.it). Codice di Skylark.
   Si carica per primo dal riquadro "in cima": tema (Notte, lo schermo dell'app, oppure Giorno, la carta del Bugle)
   e ingresso riservato: chi non ha un account vede solo la schermata bloccata di The Pulse. */
(function () {
  var H = document.documentElement;
  H.classList.add("pls-skin");
  var t = null;
  try { t = JSON.parse(localStorage.getItem("pls:theme") || "null"); } catch (e) {}
  H.classList.add(t === "giorno" ? "pls-giorno" : "pls-notte");
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy)/i.test(location.search)) return;
  H.classList.add("pls-locked");
  var css = document.createElement("style");
  css.textContent =
    "html.pls-locked body>*:not(#pls-gate){display:none!important}" +
    "html.pls-locked body{overflow:hidden!important;padding:0!important;margin:0!important;background:#060607!important}" +
    "#pls-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#060607;font-family:'Inter Tight',system-ui,sans-serif;color:#eeece6;overflow:hidden}" +
    "#pls-gate::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),radial-gradient(ellipse 70% 60% at 50% 45%,rgba(255,43,43,.14),transparent 70%)}" +
    "#pls-gate .fg-card{position:relative;width:min(460px,88vw);padding:42px 34px 34px;text-align:center;border:1px solid rgba(255,255,255,.12);background:rgba(11,11,13,.86);animation:fgin .8s cubic-bezier(.2,.7,.2,1) both}" +
    "#pls-gate .fg-card::after{content:'';position:absolute;inset:10px;pointer-events:none;background:linear-gradient(#fff,#fff) 0 0/16px 1px no-repeat,linear-gradient(#fff,#fff) 0 0/1px 16px no-repeat,linear-gradient(#fff,#fff) 100% 0/16px 1px no-repeat,linear-gradient(#fff,#fff) 100% 0/1px 16px no-repeat,linear-gradient(#fff,#fff) 0 100%/16px 1px no-repeat,linear-gradient(#fff,#fff) 0 100%/1px 16px no-repeat,linear-gradient(#fff,#fff) 100% 100%/16px 1px no-repeat,linear-gradient(#fff,#fff) 100% 100%/1px 16px no-repeat;opacity:.5}" +
    "#pls-gate svg{width:70px;height:36px;margin:0 auto 14px;display:block;overflow:visible}" +
    "#pls-gate svg path{fill:none;stroke:#ff2b2b;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:120;animation:fgecg 3.2s linear infinite}" +
    "#pls-gate small{display:block;font:600 10.5px/1.3 'JetBrains Mono',monospace;letter-spacing:.22em;text-transform:uppercase;color:#ff2b2b}" +
    "#pls-gate h1{margin:10px 0 6px;font:400 clamp(54px,12vw,76px)/.9 'Anton',Impact,sans-serif;text-transform:uppercase;color:#eeece6}" +
    "#pls-gate p{margin:14px 0 24px;font:italic 400 17px/1.5 'Newsreader',Georgia,serif;color:#cfccc4}" +
    "#pls-gate .fg-b{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}" +
    "#pls-gate a{display:inline-flex;align-items:center;justify-content:center;min-width:140px;height:46px;padding:0 18px;font:750 12px/1 'Inter Tight',sans-serif;letter-spacing:.12em;text-transform:uppercase;text-decoration:none;color:#eeece6;background:rgba(255,255,255,.09);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))}" +
    "#pls-gate a.on{background:#ff2b2b;color:#fff}#pls-gate a:hover{background:#eeece6;color:#000}" +
    "#pls-gate .fg-tape{position:absolute;left:-10%;right:-10%;bottom:12%;height:38px;background:#ffd21f;color:#0b0b0b;transform:rotate(-3deg);display:flex;align-items:center;white-space:nowrap;overflow:hidden;font:800 13px/1 'Inter Tight',sans-serif;letter-spacing:.3em;text-transform:uppercase;box-shadow:0 14px 34px rgba(0,0,0,.7)}" +
    "@keyframes fgin{from{opacity:0;transform:translateY(30px) scale(.97)}}@keyframes fgecg{0%{stroke-dashoffset:120}60%,100%{stroke-dashoffset:0}}" +
    "@media (prefers-reduced-motion:reduce){#pls-gate .fg-card,#pls-gate svg path{animation:none}}";
  document.head.appendChild(css);
  var g = document.createElement("div");
  g.id = "pls-gate";
  g.innerHTML = '<div class="fg-tape">' + new Array(12).join("Accesso riservato · The Pulse · ") + "</div>" +
    '<div class="fg-card"><svg viewBox="0 0 46 24" aria-hidden="true"><path d="M0 13h11l3-8 5 15 5-19 4 12h18"/></svg><small>Daily Bugle · New York</small><h1>The Pulse</h1>' +
    "<p>Le segnalazioni sono riservate agli utenti registrati.<br>Per entrare basta un account ForumFree.</p>" +
    '<div class="fg-b"><a class="on" href="/?act=Login">Accedi</a><a href="https://accounts.forumfree.it/?act=Reg&amp;cid=1088605">Registrati</a></div></div>';
  b.appendChild(g);
})();
