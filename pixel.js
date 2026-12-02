// Pixelul Meta (Facebook) + bannerul de cookie-uri. Acordul e considerat dat implicit: pixelul pornește la intrarea pe site,
// fără banner. Bannerul apare doar din linkul „Setări cookie-uri” (data-ck), de unde vizitatorul îl poate opri („Doar necesare”).
// ID-ul pixelului stă în config.js (metaPixel). Alegerea se ține în localStorage („ck” = „da” / „nu”; lipsă = acceptat).
(() => {
  const ID = (window.CONFIG || {}).metaPixel;
  if (!ID) return;
  const KEY = "ck";
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch {} };
  let loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    fbq("consent", "grant");
    fbq("init", ID);
    fbq("track", "PageView");
  }

  // Folosit din app.js: mosTrack("InitiateCheckout", {...}). Nu face nimic dacă vizitatorul a oprit pixelul.
  // eventID = același id pe care îl trimite și serverul (API Conversii), ca Meta să numere evenimentul o singură dată.
  window.mosTrack = (ev, params, eventID) => { if (loaded && window.fbq) fbq("track", ev, params || {}, eventID ? { eventID } : undefined); };

  // fbclid din linkul reclamei: îl ținem 7 zile, ca serverul să lege plata de clic chiar dacă cookie-ul _fbc lipsește.
  try {
    const id = new URLSearchParams(location.search).get("fbclid");
    if (id) localStorage.setItem("mc_fbc", `fb.1.${Date.now()}.${id}`);
  } catch {}
  window.mosFb = () => {
    if (get() === "nu") return {};
    const c = (n) => (document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")) || [])[1] || "";
    let fbc = c("_fbc");
    if (!fbc) {
      try {
        const v = localStorage.getItem("mc_fbc") || "";
        if (v && Date.now() - Number(v.split(".")[2]) < 7 * 864e5) fbc = v;
      } catch {}
    }
    return { fbp: c("_fbp"), fbc };
  };
  window.mosConsent = () => get() !== "nu";

  const css = `.ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#2e2e2e;
border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.25);padding:16px 18px;font:15px/1.45 Montserrat,system-ui,sans-serif}
.ck p{margin:0 0 12px}.ck a{color:#b22222}.ck__b{display:flex;gap:10px;flex-wrap:wrap}
.ck button{flex:1 1 140px;border:0;border-radius:42px;padding:11px 18px;font:700 15px Montserrat,system-ui,sans-serif;cursor:pointer}
.ck__y{background:#fdb62f;color:#780000}.ck__n{background:#f1ebe0;color:#2e2e2e}`;

  function banner() {
    if (document.querySelector(".ck")) return;
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    const d = document.createElement("div");
    d.className = "ck";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Cookie-uri");
    d.innerHTML = `<p>🍪 <b>Îi dai un cookie lui Moș Crăciun?</b> Moșul folosește cookie-uri ca site-ul să meargă bine și ca vestea despre telefoanele lui să ajungă la cât mai mulți copii. <a href="confidentialitate.html#cookie">Detalii</a></p>
<div class="ck__b"><button type="button" class="ck__n">Doar necesare</button><button type="button" class="ck__y">Îi dau un cookie 🎅</button></div>`;
    d.querySelector(".ck__y").onclick = () => { set("da"); d.remove(); load(); };
    d.querySelector(".ck__n").onclick = () => { set("nu"); d.remove(); if (loaded) location.reload(); }; // oprește pixelul deja pornit
    document.body.appendChild(d);
  }

  // Link „Setări cookie-uri” (orice element cu data-ck) redeschide bannerul.
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-ck]");
    if (!a) return;
    e.preventDefault();
    banner();
  });

  if (get() !== "nu") load(); // acceptat automat; rămâne oprit doar pentru cine a ales „Doar necesare”
})();
