// Cardul de răzuit: cine stă pe site și nu începe comanda (sau revine fără să fi comandat) primește un card
// „răzuiește și vezi cadoul de la Moș”. Sub card e reducerea de 40%; o primește după ce își lasă e-mailul.
// Codul (semnat de server) stă în browser și pleacă singur cu comanda; vine și pe e-mail, cu link care îl aplică.
(() => {
  const C = window.CONFIG || {};
  const T = Object.assign({ mos: "Moș Crăciun", id: "craciun", emoji: "🎄" }, window.TEMA || {});
  const API = (C.orderEndpoint || "").replace(/\/api\/order$/, "/api/cadou");
  const NIC = T.id === "nicolae";
  // Din 04.12: cardul arată −40%, care e deja în prețurile site-ului (apelul 49,99 în loc de 83,32); codul „MOR” nu scade nimic în plus.
  // Codurile vechi își păstrează prețul promis: „MOC” = −40% (apelul 29,99), „MOS” = −46% (~26,99). La fel pe server.
  const PCT = 40;
  const DUPA = 1; // secunde: apare imediat ce intri (prima vizită)
  const REVENIRE = 1; // secunde, când revine cineva care n-a comandat
  const PAUZA = 2 * 86400e3; // după „X”, nu-l mai arătăm 2 zile

  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };
  const ss = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} },
  };
  const SUNA_PCT = 20; // codurile „MOT…” vin din linkurile trimise din pagina de sunat (server: SUNA_REDUCERE)
  const OFERTA_PCT = 50; // „MOU…”: ultimul e-mail după card (server: OFERTA_REDUCERE); expiră la ziua din cod
  const ziRo = () => Math.floor(Date.parse(new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Bucharest" })) / 864e5);
  const valid = (t) => /^MO[STUCR][0-9A-F]{6}\.[0-9a-f]{12}$/.test(t || "") && (!/^MOU/.test(t) || parseInt(t.slice(3, 7), 16) >= ziRo());
  const pctDe = (tok) => (/^MOR/.test(tok || "") ? 0 : /^MOC/.test(tok || "") ? 40 : /^MOS/.test(tok || "") ? 46 : /^MOU/.test(tok || "") ? OFERTA_PCT : /^MOT/.test(tok || "") ? SUNA_PCT : 0);
  const afisat = (tok) => (/^MOR/.test(tok || "") ? PCT : pctDe(tok)); // la „MOR”: reducerea din prețurile site-ului

  function aplica(tok, email, anunta) {
    window.mosCadou = { tok, pct: pctDe(tok) };
    const vechi = ls.get("mc_cadou");
    if (/^MOU/.test(tok) && valid(vechi) && !/^MOU/.test(vechi)) ls.set("mc_cadou_baza", vechi); // după −50%, revine la cel vechi
    ls.set("mc_cadou", tok);
    if (email) ls.set("mc_cadou_email", email);
    window.dispatchEvent(new CustomEvent("mos:cadou", { detail: { email: email || ls.get("mc_cadou_email") || "" } }));
    if (anunta) setTimeout(() => toast(`🎁 Reducerea de ${afisat(tok)}% de la ${T.mos} e aplicată`)); // după ce e gata css-ul de mai jos
  }

  // Link din e-mail (?cadou=…) sau cod primit mai demult pe acest dispozitiv
  const q = new URLSearchParams(location.search).get("cadou");
  if (valid(q)) aplica(q, "", true);
  else if (valid(ls.get("mc_cadou"))) aplica(ls.get("mc_cadou"), "", false);
  else if (valid(ls.get("mc_cadou_baza"))) aplica(ls.get("mc_cadou_baza"), "", false);

  const vizite = +(ls.get("mc_vizite") || 0) + (ss.get("mc_numarat") ? 0 : 1);
  if (!ss.get("mc_numarat")) { ls.set("mc_vizite", String(vizite)); ss.set("mc_numarat", "1"); }

  const css = `
.rz{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;
background:rgba(30,6,6,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;transition:opacity .25s}
.rz.on{opacity:1}
.rz__c{position:relative;width:100%;max-width:400px;background:linear-gradient(180deg,#fff9ef,#fff);border-radius:22px;
padding:26px 22px 20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);font-family:Montserrat,system-ui,sans-serif;color:#2e2e2e;
transform:translateY(18px) scale(.96);transition:transform .35s cubic-bezier(.2,1.3,.4,1);
max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;user-select:none;-webkit-user-select:none}
.rz input{user-select:text;-webkit-user-select:text}
.rz.gata .rz__p,.rz.gata .rz__h,.rz.gata .rz__e{display:none}
.rz.gata .rz__card{aspect-ratio:16/6;transition:aspect-ratio .35s}
.rz.gata .rz__sub b{font-size:44px}
.rz.gata .rz__sub span{font-size:13.5px;margin-top:2px}
.rz.on .rz__c{transform:none}
.rz__x{position:absolute;top:8px;right:8px;width:38px;height:38px;border:0;border-radius:50%;background:#f3ebdf;color:#5b4a4a;
font-size:22px;line-height:38px;cursor:pointer}
.rz__x:hover{background:#eadfce}
.rz__e{font-size:40px;line-height:1;margin-bottom:6px;animation:rzb 1.6s ease-in-out infinite}
@keyframes rzb{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg) scale(1.08)}}
.rz h3{margin:0 26px 6px;font-size:21px;line-height:1.25;color:#780000;font-weight:800}
.rz p{margin:0 0 14px;font-size:15px;line-height:1.45}
.rz__card{position:relative;margin:0 auto 12px;width:100%;max-width:320px;aspect-ratio:16/9;border-radius:16px;overflow:hidden;
box-shadow:0 6px 18px rgba(120,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none}
.rz__sub{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
background:radial-gradient(circle at 50% 40%,#fff6d8,#ffe08a 70%,#f7c64a);color:#780000}
.rz__sub b{font-size:58px;line-height:1;font-weight:900;letter-spacing:-1px}
.rz__sub span{font-size:15px;font-weight:700;margin-top:4px}
.rz canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;transition:opacity .5s}
.rz__h{font-size:13px;color:#8a7272;min-height:18px;margin-bottom:6px}
.rz form{display:flex;flex-direction:column;gap:10px;margin-top:4px}
.rz input{font:16px Montserrat,system-ui,sans-serif;padding:13px 14px;border:2px solid #e8dccb;border-radius:12px;outline:none;width:100%;box-sizing:border-box}
.rz input:focus{border-color:#fdb62f}
.rz__b{border:0;border-radius:42px;padding:14px 18px;font:800 16px Montserrat,system-ui,sans-serif;cursor:pointer;
background:#b22222;color:#fff;box-shadow:0 6px 0 #780000;transition:transform .1s}
.rz__b:active{transform:translateY(3px);box-shadow:0 3px 0 #780000}
.rz__b:disabled{opacity:.6}
.rz .rz__n{font-size:12.5px;line-height:1.4;color:#8a7272;margin:18px 0 0}
.rz__err{color:#c8102e;font-size:13px;text-align:left}
.rz__err:empty{display:none}
.rz__f{position:absolute;pointer-events:none;font-size:22px;animation:rzf 1.4s ease-out forwards}
@keyframes rzf{to{transform:translate(var(--x),var(--y)) rotate(360deg);opacity:0}}
.rz-t{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:10001;background:#2e2e2e;color:#fff;
padding:12px 18px;border-radius:30px;font:600 14px Montserrat,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);
max-width:calc(100% - 32px);text-align:center;transition:opacity .4s}
@media (prefers-reduced-motion:reduce){.rz__e{animation:none}.rz__c{transition:none}}`;

  function style() {
    if (document.getElementById("rz-css")) return;
    const st = document.createElement("style");
    st.id = "rz-css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function toast(text) {
    style();
    const t = document.createElement("div");
    t.className = "rz-t";
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 500); }, 3500);
  }

  // ---------- Când îl arătăm ----------
  let atins = false; // a început formularul: nu-l mai deranjăm
  const form = document.getElementById("orderForm");
  ["focusin", "pointerdown"].forEach((ev) => form && form.addEventListener(ev, () => (atins = true), { once: true }));

  const comandat = () => !!ss.get("comanda") || /[?&]plata=ok/.test(location.search);
  const ruleaza = () => [...document.querySelectorAll("video, audio")].some((m) => !m.paused && !m.ended);
  let miscat = 0; // ultima derulare: cardul apare într-o pauză, nu peste degetul care derulează
  window.addEventListener("scroll", () => (miscat = Date.now()), { passive: true });
  const poate = () =>
    !window.mosCadou && !atins && !comandat() && !ss.get("mc_rz_vazut") && !document.querySelector("dialog[open], .rz") && !ruleaza() &&
    Date.now() - +(ls.get("mc_rz_x") || 0) > PAUZA && !!API;

  const prag = vizite > 1 ? REVENIRE : DUPA;
  let sec = 0;
  const tic = setInterval(() => {
    if (document.visibilityState !== "visible") return;
    sec++;
    if (sec >= prag && Date.now() - miscat > 1200 && poate()) { clearInterval(tic); deschide(); }
    if (atins || window.mosCadou) clearInterval(tic);
  }, 1000);
  // Pe calculator: când mouse-ul pleacă spre bara de sus (închide tabul), dacă a stat măcar puțin
  document.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget && e.clientY <= 0 && sec >= 8 && poate()) { clearInterval(tic); deschide(); }
  });

  const arata = () => { if (!poate()) return false; clearInterval(tic); deschide(); return true; };
  // Pe telefon nu există „mouse spre bara de sus”. Semnele de plecare sunt altele:
  // 1) derulează repede înapoi în sus (caută bara de adrese / butonul înapoi), 2) pleacă din tab și revine.
  if (matchMedia("(pointer:coarse)").matches) {
    let y0 = scrollY, t0 = Date.now(), yUlt = scrollY, iese = false, tIes = 0, nav = 0, plecat = 0;
    document.addEventListener("click", (e) => { if (e.target.closest?.('a[href^="#"], button')) nav = Date.now(); }, true);
    window.addEventListener("scroll", () => {
      const now = Date.now(), y = scrollY;
      // a urcat peste 450 px în jumătate de secundă, nu dintr-un link de pe pagină
      if (y0 - y > 450 && sec >= 10 && now - nav > 1500) iese = true;
      if (y > yUlt) iese = false; // s-a răzgândit și coboară iar
      if (now - t0 > 500 || y > y0) { y0 = y; t0 = now; } // fereastră de 0,5 s; orice derulare în jos o repornește
      yUlt = y;
      clearTimeout(tIes);
      if (iese) tIes = setTimeout(() => { iese = false; arata(); }, 350); // apare când derularea s-a oprit
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") plecat = Date.now();
      else if (plecat && Date.now() - plecat > 4000 && sec >= 8) setTimeout(arata, 700);
    });
  }

  // Unde se pierd oamenii: evenimente proprii în pixel (CardRazuit, CardInchis cu etapa), lângă ViewContent și Lead
  const ev = (nume, p) => { try { window.fbq?.("trackCustom", nume, p || {}); } catch {} };

  // ---------- Fereastra ----------
  function deschide() {
    style();
    ss.set("mc_rz_vazut", "1");
    const wrap = document.createElement("div");
    wrap.className = "rz";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", `Cadou de la ${T.mos}`);
    wrap.innerHTML = `<div class="rz__c">
<button type="button" class="rz__x" aria-label="Închide">×</button>
<div class="rz__e">${NIC ? "👢" : "🎁"}</div>
<h3>${NIC ? "Moș Nicolae ți-a lăsat ceva în ghetuță!" : `${T.mos} ți-a lăsat un cadou!`}</h3>
<p class="rz__p">${NIC ? "Răzuiește ghetuța cu degetul ca să vezi ce ai primit ✨" : `Răzuiește cardul cu degetul ca să vezi ce ai primit ${T.emoji}`}</p>
<div class="rz__card"><div class="rz__sub"><b>−${PCT}%</b><span>la orice surpriză de la ${T.mos.replace("Moș ", "Moș&nbsp;")}</span></div><canvas></canvas></div>
<div class="rz__h">👆 Trage cu degetul peste ${NIC ? "ghetuță" : "card"}</div>
<div class="rz__2" hidden>
<p><b>Bravo! Ai câștigat ${PCT}% reducere.</b><br>Scrie-ți e-mailul și se aplică pe loc.</p>
<form novalidate><input type="email" name="email" autocomplete="email" inputmode="email" placeholder="adresa ta de e-mail" required>
<div class="rz__err"></div><button type="submit" class="rz__b">Aplică reducerea de ${PCT}% 🎁</button></form>
</div>
<div class="rz__3" hidden><p><b>Gata! Reducerea de ${PCT}% e a ta.</b><br>E deja scăzută din prețuri. Ți-am trimis-o și pe e-mail, ca s-o ai și mai târziu.</p>
<button type="button" class="rz__b rz__go">Alege surpriza ${T.emoji}</button></div></div>`;
    document.body.appendChild(wrap);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => wrap.classList.add("on"));

    const inchide = (x) => {
      if (x) ls.set("mc_rz_x", String(Date.now()));
      if (!window.mosCadou) ev("CardInchis", { etapa: !mutari ? "neatins" : !gata ? "nerazuit" : "email", sarbatoare: T.id });
      wrap.classList.remove("on");
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", esc);
      setTimeout(() => wrap.remove(), 260);
    };
    const esc = (e) => { if (e.key === "Escape") inchide(!window.mosCadou); };
    document.addEventListener("keydown", esc);
    wrap.querySelector(".rz__x").onclick = () => inchide(!window.mosCadou);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) inchide(!window.mosCadou); });
    window.mosTrack?.("ViewContent", { content_name: "card_razuit" });

    // ---------- Răzuirea ----------
    const card = wrap.querySelector(".rz__card");
    const cv = wrap.querySelector("canvas");
    const hint = wrap.querySelector(".rz__h");
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    function picteaza() {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return void setTimeout(picteaza, 120); // pagina nu e încă afișată: mai încercăm
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#c0392b"); g.addColorStop(0.5, "#e04a3a"); g.addColorStop(1, "#8e1b12");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // fulgi și steluțe, ca o hârtie de cadou
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.font = "16px serif";
      for (let y = 10; y < H; y += 26) for (let x = (y / 26) % 2 ? 4 : 18; x < W; x += 28) ctx.fillText(y % 52 ? "❄" : "✦", x, y + 8);
      ctx.textAlign = "center";
      if (NIC) { // ghetuța lui Moș Nicolae: blăniță albă sus, ghetuța mare la mijloc
        ctx.fillStyle = "rgba(255,255,255,.92)";
        ctx.fillRect(0, 0, W, 16);
        for (let x = 0; x <= W; x += 22) { ctx.beginPath(); ctx.arc(x, 16, 11, 0, Math.PI * 2); ctx.fill(); }
        ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 6;
        ctx.font = "54px serif";
        ctx.fillText("👢", W / 2, H / 2 + 26);
        ctx.fillStyle = "#fff";
        ctx.font = "800 19px Montserrat, system-ui, sans-serif";
        ctx.fillText("RĂZUIEȘTE GHETUȚA", W / 2, H - 20);
      } else {
        // panglica aurie
        ctx.fillStyle = "#f6c445";
        ctx.fillRect(W / 2 - 9, 0, 18, H);
        ctx.fillRect(0, H / 2 - 9, W, 18);
        ctx.fillStyle = "#fff";
        ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 6;
        ctx.font = "800 20px Montserrat, system-ui, sans-serif";
        ctx.fillText("RĂZUIEȘTE AICI", W / 2, H / 2 - 22);
        ctx.font = "30px serif";
        ctx.fillText("🎁", W / 2, H / 2 + 14);
      }
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "destination-out";
    }
    picteaza();

    let jos = false, last = null, mutari = 0, gata = false;
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function zgarie(x, y) {
      ctx.lineWidth = 34; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      if (last) ctx.moveTo(last[0], last[1]); else ctx.moveTo(x - 0.1, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      last = [x, y];
      if (++mutari % 6 === 0) verifica();
    }
    function verifica() {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let gol = 0, n = 0;
      for (let i = 3; i < d.length; i += 4 * 40) { n++; if (d[i] < 30) gol++; }
      if (gol / n > 0.55) descopera();
    }
    function descopera() {
      if (gata) return;
      gata = true;
      ev("CardRazuit", { sarbatoare: T.id });
      cv.style.opacity = "0";
      setTimeout(() => cv.remove(), 500);
      wrap.classList.add("gata");
      confetti(card);
      if (navigator.vibrate) try { navigator.vibrate(40); } catch {}
      setTimeout(() => { wrap.querySelector(".rz__2").hidden = false; wrap.querySelector("input").focus({ preventScroll: true }); }, 450);
    }
    cv.addEventListener("pointerdown", (e) => { if (gata) return; jos = true; last = null; cv.setPointerCapture?.(e.pointerId); zgarie(...pt(e)); hint.textContent = "Încă puțin…"; });
    cv.addEventListener("pointermove", (e) => { if (jos) zgarie(...pt(e)); });
    const sus = () => { jos = false; last = null; if (!gata) verifica(); };
    cv.addEventListener("pointerup", sus);
    cv.addEventListener("pointercancel", sus);
    setTimeout(() => { if (!gata && !mutari) hint.innerHTML = `👆 Apasă și trage cu degetul peste ${NIC ? "ghetuța roșie" : "cardul roșu"}`; }, 6000);

    function confetti(el) {
      const r = el.getBoundingClientRect(), wr = wrap.querySelector(".rz__c").getBoundingClientRect();
      const em = ["🎉", "✨", "⭐", T.emoji, "🎁", "❄️"];
      for (let i = 0; i < 18; i++) {
        const s = document.createElement("span");
        s.className = "rz__f";
        s.textContent = em[i % em.length];
        s.style.left = r.left - wr.left + r.width / 2 + "px";
        s.style.top = r.top - wr.top + r.height / 2 + "px";
        const a = (Math.PI * 2 * i) / 18;
        s.style.setProperty("--x", Math.cos(a) * (90 + Math.random() * 60) + "px");
        s.style.setProperty("--y", Math.sin(a) * (70 + Math.random() * 50) + "px");
        wrap.querySelector(".rz__c").appendChild(s);
        setTimeout(() => s.remove(), 1500);
      }
    }

    // ---------- E-mailul ----------
    const fm = wrap.querySelector("form");
    const err = wrap.querySelector(".rz__err");
    fm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = fm.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "Scrie o adresă de e-mail corectă."; return; }
      err.textContent = "";
      const b = fm.querySelector("button");
      b.disabled = true;
      b.textContent = "O clipă…";
      let vid = ""; try { vid = sessionStorage.getItem("vid") || ""; } catch {}
      try {
        const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, v: vid, sarbatoare: T.id, pagina: location.pathname }) });
        const res = await r.json().catch(() => ({}));
        if (!r.ok || !valid(res.token)) throw new Error(res.error || r.status);
        aplica(res.token, email, false);
        window.mosTrack?.("Lead", { content_name: "card_razuit", value: PCT, currency: "RON" });
        wrap.querySelector(".rz__2").hidden = true;
        wrap.querySelector(".rz__3").hidden = false;
      } catch (x) {
        b.disabled = false;
        b.textContent = `Aplică reducerea de ${PCT}% 🎁`;
        err.textContent = String(x?.message) === "email" ? "Scrie o adresă de e-mail corectă." : "Nu a mers acum. Mai încearcă o dată.";
      }
    });
    wrap.querySelector(".rz__go").onclick = () => {
      inchide(false);
      (document.getElementById("comanda") || document.querySelector("form"))?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }

  // Pentru test: în consolă, mosCard() deschide cardul imediat
  window.mosCard = () => { ss.set("mc_rz_vazut", ""); deschide(); };
})();
