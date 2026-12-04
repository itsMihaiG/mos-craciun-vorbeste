(() => {
  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ","));

  // ---------- Date afișate ----------
  // În mod machetă (demo: true) apar date de EXEMPLU. Ele nu sunt reale și nu au voie să ajungă pe site-ul public.
  const EXEMPLU = {
    nota: "4.8",
    numarApeluri: "30 000+",
    recenzii: [
      { data: "26.11.2026", text: "A fost minunat, mulțumim!" },
      { data: "26.11.2026", text: "Băiatul meu a rămas fără cuvinte." },
      { data: "25.11.2026", text: "Foarte frumos, recomand." },
      { data: "25.11.2026", text: "Fetița vorbește și acum despre apel." },
      { data: "24.11.2026", text: "Totul a mers bine, Moșul a sunat imediat." },
      { data: "23.11.2026", text: "Drăguț, dar aș fi vrut să dureze mai mult." },
    ].map((r) => ({ nume: "Client verificat", ...r })),
  };
  const D = C.demo
    ? EXEMPLU
    : { nota: C.nota, numarApeluri: C.numarApeluri, recenzii: C.recenzii || [] };

  if (!C.demo) $$("[data-demo-only]").forEach((e) => (e.hidden = true));
  $$("[data-pay]").forEach((e) => (e.hidden = !(C.demo || C.paymentLink)));

  // Produse și prețuri
  const P = (C.produse || []).filter((p) => !p.ascuns); // nicolae.js ascunde videoclipul când nu mai ajunge la timp
  const prod = (id) => P.find((x) => x.id === id);
  const pretProd = (id) => (C.produse.find((x) => x.id === id) || {}).pret || 0; // și pentru cele ascunse (videoclipul)
  const pretOpt = (id) => C.extra.find((x) => x.id === id)?.pret || 0;
  const separat = (p) => Math.round(((p.apel ? pretProd("apel") : 0) + (p.video ? pretProd("video") : 0)) * 100 + p.inclus.reduce((s, id) => s + pretOpt(id) * 100, 0)) / 100;
  // Reducerea de pe cardul răzuit (cadou.js): aceeași rotunjire ca pe server, pe fiecare rând
  const red = () => (window.mosCadou && window.mosCadou.pct) || 0;
  const cuRed = (lei) => Math.round(lei * (100 - red())) / 100;
  // Comanda pregătită la telefon (pagina de sunat): ?oferta=pachet~opt1.opt2~bani~semnătură. Serverul verifică semnătura.
  const oferta = (() => {
    let t = new URLSearchParams(location.search).get("oferta") || "";
    try { if (/~/.test(t)) sessionStorage.setItem("mc_oferta", t); else t = sessionStorage.getItem("mc_oferta") || ""; } catch {}
    const m = t.match(/^([a-z]+)~([a-z0-9.]*)~(\d{3,6})~[0-9a-f]{12}$/);
    return m ? { tok: t, p: m[1], x: m[2] ? m[2].split(".") : [], pret: +m[3] / 100 } : null;
  })();
  const redTag = () => (red() ? `<em class="redtag">−${red()}% aplicat</em>` : "");
  const pretMin = () => cuRed(Math.min(...P.map((x) => x.pret)));
  // Reducerea afișată („doar azi”): prețul vechi tăiat + procentul. Pachetele cu roșu, cele simple cu verde.
  const off = (p) => (p && p.vechi > p.pret ? Math.round((1 - p.pret / p.vechi) * 100) : 0);
  const offCls = () => "off--hot"; // din 04.12: toate reducerile cu roșu, badge rotund care pulsează
  const ieftin = () => P.reduce((a, x) => (x.pret < a.pret ? x : a), P[0]);
  const maxOff = () => Math.max(0, ...P.map(off));
  const punePretMin = () => {
    $$("[data-pretmin]").forEach((e) => (e.textContent = fmt(pretMin())));
    const m = ieftin();
    if (red()) $$("[data-oferta]").forEach((e) => (e.innerHTML = `<s>${fmt(m.pret)} RON</s> ${redTag()}`));
    else if (off(m)) $$("[data-oferta]").forEach((e) => (e.innerHTML = `<s>${fmt(m.vechi)} RON</s> <em class="${offCls(m)}">−${off(m)}% doar azi</em>`));
    $$("[data-pret-apel]").forEach((e) => (e.textContent = fmt(cuRed(prod("apel")?.pret || 0))));
  };
  punePretMin();
  $$("[data-garantie]").forEach((e) => (C.garantie ? (e.querySelector("span") || e).textContent = C.garantie : (e.hidden = true)));

  // Sărbătoarea paginii: implicit Crăciunul; nicolae.html pune window.TEMA (Moș Nicolae, 6 decembrie)
  const T = Object.assign({ mos: "Moș Crăciun", sarb: "Crăciun", maine: "e Crăciunul", luna: 11, zi: 25, emoji: "🎄", id: "craciun", pa: "și ne vedem de Crăciun" }, window.TEMA || {});

  // Bara de sus: câte zile mai sunt (cifre reale, din calendar)
  (() => {
    const azi0 = new Date();
    const zi = (m, d) => Math.round((new Date(azi0.getFullYear(), m, d) - new Date(azi0.getFullYear(), azi0.getMonth(), azi0.getDate())) / 864e5);
    const zile = (n) => (n === 1 ? "o zi" : n % 100 >= 20 || n % 100 === 0 ? n + " de zile" : n + " zile");
    const cr = zi(T.luna, T.zi);
    const limita = `<span class="hide-m">${T.limita || " · Moșul sună când apeși tu"}</span>`;
    let t = `Comenzile pentru ${T.sarb} sunt deschise!`;
    if (cr > 3) t = `${T.emoji} Mai sunt ${zile(cr)} până la ${T.sarb}${limita}`;
    else if (cr > 1) t = `⏳ Doar ${zile(cr)} până la ${T.sarb}${limita}`;
    else if (cr === 1) t = T.ajun || `${T.emoji} Mâine ${T.maine}! Moșul mai sună și azi`;
    else if (cr === 0) t = `${T.emoji} Azi ${T.azi || "e Crăciunul"}! Moșul sună chiar acum`;
    if (maxOff() && cr > 1) t = `🔥 <b>Reduceri de până la ${maxOff()}% doar azi</b><span class="hide-m"> · ${t.replace(/<[^>]+>/g, "")}</span>`;
    $(".bar").innerHTML = t;
  })();
  // Mesajele „doar azi”: reducerea e azi, dar apelul îl face când vrea, până la sărbătoare
  if (maxOff()) {
    const LUNI = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
    const d = new Date(), azi = `${d.getDate()} ${LUNI[d.getMonth()]}`;
    $$("[data-azi]").forEach((e) => {
      e.innerHTML = `<span class="azi__ico">⏰</span><span><b>Reducerea e valabilă doar azi, ${azi}.</b> Comanzi acum la preț redus, iar apelul îl programezi în ce zi vrei tu, până la ${esc(T.sarb)}.</span>`;
      e.hidden = false;
    });
    $$("[data-azi-scurt]").forEach((e) => {
      e.innerHTML = `⏰ <b>Preț redus doar azi.</b> Moșul sună în ce zi alegi tu, până la ${esc(T.sarb)}.`;
      e.hidden = false;
    });
  }
  if (C.program) $("#program").textContent = "Suntem disponibili " + C.program;
  $$("[data-nota]").forEach((e) => (e.textContent = D.nota || ""));
  $$("[data-numar]").forEach((e) => (e.textContent = D.numarApeluri || ""));
  $$(".js-rating").forEach((e) => (e.hidden = e.classList.contains("js-count") ? !(D.nota && D.numarApeluri) : !D.nota));
  $$(".js-count:not(.js-rating)").forEach((e) => (e.hidden = !D.numarApeluri));
  if (!D.nota && !D.numarApeluri && $(".stats")) $(".stats").hidden = true;

  // Numărătoarea până la Crăciun (25 decembrie, ora 00:00)
  (() => {
    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
    const tick = () => {
      const now = new Date();
      const tinta = new Date(now.getFullYear(), T.luna, T.zi);
      const ms = Math.max(0, tinta - now);
      if (now.getMonth() === T.luna && now.getDate() === T.zi) { // chiar în ziua sărbătorii: fără zerouri
        const lbl = $(".band__lbl");
        if (lbl) lbl.textContent = `Azi ${T.azi || "e Crăciunul"}! Moșul sună chiar acum 📞`;
        $$(".band__box").forEach((b) => (b.hidden = true));
        return;
      }
      $("#cdZile").textContent = pad(Math.floor(ms / 864e5));
      $("#cdOre").textContent = pad(Math.floor(ms / 36e5) % 24);
      $("#cdMin").textContent = pad(Math.floor(ms / 6e4) % 60);
      $("#cdSec").textContent = pad(Math.floor(ms / 1e3) % 60);
    };
    tick();
    setInterval(tick, 1000);
  })();

  // Cardurile cu produse
  const puneProduse = () => ($("#prodGrid").innerHTML = P.map((p) => {
    const sep = separat(p);
    return `<article class="pc${p.recomandat ? " pc--rec" : ""}">
      <div class="pc__img"><img src="${p.img}" alt="" loading="lazy" width="740" height="420">${off(p) ? `<span class="pc__off ${offCls(p)}">−${off(p)}%</span>` : ""}
        <span class="pc__tag${p.live ? " pc__tag--live" : ""}${p.recomandat ? " pc__tag--gold" : ""}">${esc(p.eticheta || "")}</span>
        <div class="pc__over"><small>${esc(p.sub)}</small><b>${esc(p.nume)}</b></div></div>
      <button type="button" class="pc__toggle" aria-expanded="false"><span>Ce conține</span><i>+</i></button>
      <ul class="pc__list">${p.puncte.map((t) => `<li>${esc(t)}</li>`).join("")}${C.bonus ? `<li class="pc__gift">Cadou: ${esc(C.bonus.charAt(0).toLowerCase() + C.bonus.slice(1))}</li>` : ""}</ul>
      <div class="pc__foot"><span class="pc__price">${off(p) ? `<span class="pc__pct ${offCls(p)}">Redus ${off(p)}% · doar azi</span><span class="pc__was"><s>${fmt(p.vechi)} lei</s>${redTag()}</span>` : red() ? `<span class="pc__was"><s>${fmt(p.pret)} lei</s>${redTag()}</span>` : sep > p.pret + 0.01 ? `<span class="pc__was"><s>${fmt(sep)} lei</s><em>−${fmt(Math.round((sep - p.pret) * 100) / 100)} lei</em></span>` : ""}<b>${fmt(cuRed(p.pret))} lei</b></span>
        <a class="btn${p.recomandat ? "" : " btn--line"}" href="#comanda" data-produs="${p.id}">Alege</a></div>
    </article>`;
  }).join(""));
  puneProduse();

  // Pe telefon lista fiecărui card stă închisă: se deschide din „Ce conține”
  $("#prodGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".pc__toggle");
    if (!b) return;
    const open = b.closest(".pc").classList.toggle("is-open");
    b.setAttribute("aria-expanded", open);
    $("i", b).textContent = open ? "−" : "+";
  });
  $$("[data-bonus]").forEach((e) => (C.bonus ? ($("span", e).textContent = C.bonus) : (e.hidden = true)));
  if (C.email) {
    const m = $("#mailLink");
    m.href = "mailto:" + C.email;
    m.textContent = C.email;
  } else $("#mailLink").hidden = true; // fără adresă reală nu arătăm una inventată
  if (!C.facebook) $(".footer__r").hidden = true;
  else {
    const f = $("#fbLink");
    f.href = C.facebook;
    f.target = "_blank";
    f.rel = "noopener";
  }

  // ---------- Meniul de pe telefon ----------
  const burger = $(".burger");
  const nav = $("#nav");
  const menu = (open) => {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open);
  };
  burger.addEventListener("click", () => menu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && menu(false));

  // ---------- Sunet și video ----------
  const audio = new Audio(C.demoAudio || "assets/demo-audio.m4a");
  audio.preload = "none";
  const audioBtns = $$("[data-audio]");
  const stopVideos = (except) => $$("video").forEach((v) => v !== except && !v.paused && v.pause());
  const setAudio = (on) =>
    audioBtns.forEach((b) => {
      b.classList.toggle("is-playing", on);
      $("use", b).setAttribute("href", on ? "#pause" : "#play");
    });
  audioBtns.forEach((b) =>
    b.addEventListener("click", () => {
      if (audio.paused) {
        stopVideos();
        audio.play().catch(() => setAudio(false));
      } else audio.pause();
    })
  );
  audio.addEventListener("play", () => setAudio(true));
  audio.addEventListener("pause", () => setAudio(false));
  audio.addEventListener("ended", () => { audio.currentTime = 0; setAudio(false); });

  const vbox = $("#vbox"), vboxV = $("video", vbox);
  $$("[data-video]").forEach((b) =>
    b.addEventListener("click", () => {
      audio.pause();
      stopVideos(vboxV);
      if (vboxV.getAttribute("src") !== b.dataset.video) { vboxV.poster = b.dataset.poster || ""; vboxV.src = b.dataset.video; }
      vbox.showModal ? vbox.showModal() : vbox.setAttribute("open", "");
      vboxV.play().catch(() => {});
    })
  );
  const vclose = () => { vboxV.pause(); if (vbox.open) vbox.close ? vbox.close() : vbox.removeAttribute("open"); };
  vbox.addEventListener("click", (e) => { if (e.target === vbox || e.target.closest(".vbox__x, a")) vclose(); });
  vbox.addEventListener("close", () => vboxV.pause());

  $$(".vid").forEach((d) => {
    const v = $("video", d);
    $("button", d).addEventListener("click", () => {
      if (v.paused) { audio.pause(); stopVideos(v); v.play(); } else v.pause();
    });
    v.addEventListener("play", () => d.classList.add("is-playing"));
    v.addEventListener("pause", () => d.classList.remove("is-playing"));
    v.addEventListener("ended", () => { v.currentTime = 0; d.classList.remove("is-playing"); });
  });

  // ---------- Recenzii ----------
  const track = $("#revTrack");
  const paint = (list) => {
    $$(".js-reviews").forEach((e) => (e.hidden = !list.length));
    document.body.classList.toggle("no-reviews", !list.length);
    track.innerHTML = list
      .map(
        (r) => `<figure class="review">
        <header><span class="review__av"><svg aria-hidden="true"><use href="#user"/></svg></span>
        <div><b>${esc(r.nume || "Client verificat")}</b>${r.nota ? `<small class="review__stars" aria-label="${+r.nota} din 5">${"★".repeat(+r.nota)}</small>` : ""}${r.meta ? `<small>${esc(r.meta)}</small>` : ""}<small>${esc(r.data || "")}</small></div></header>
        <blockquote>${esc(r.text)}</blockquote></figure>`
      )
      .join("");
    track.scrollLeft = 0;
  };
  let wired = false;
  const wire = () => {
    if (wired) return;
    wired = true;
    // Glisare cu săgețile, cu mouse-ul sau cu degetul, plus derulare automată
    const [prev, next] = $$("[data-rev]");
    const step = () => $(".review", track).getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 24);
    const end = () => track.scrollWidth - track.clientWidth;
    const arrows = () => {
      prev.disabled = track.scrollLeft <= 6;
      next.disabled = track.scrollLeft >= end() - 6;
    };
    // Alunecare făcută de noi, nu de browser, ca să meargă la fel peste tot
    let anim = 0;
    const slideTo = (to) => {
      cancelAnimationFrame(anim);
      const from = track.scrollLeft;
      const dist = Math.max(0, Math.min(end(), to)) - from;
      if (!dist) return;
      const t0 = performance.now();
      const dur = Math.min(700, 320 + Math.abs(dist) * 0.3);
      track.classList.add("is-drag");
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        track.scrollLeft = from + dist * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        if (k < 1) anim = requestAnimationFrame(tick);
        else track.classList.remove("is-drag");
      };
      anim = requestAnimationFrame(tick);
    };
    const go = (dir) => slideTo(Math.round(track.scrollLeft / step() + dir) * step());
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    track.addEventListener("scroll", arrows, { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    });
    arrows();

    let drag = null;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button) return;
      cancelAnimationFrame(anim);
      drag = { x: e.clientX, left: track.scrollLeft };
      track.setPointerCapture(e.pointerId);
      track.classList.add("is-drag");
    });
    track.addEventListener("pointermove", (e) => {
      if (drag) track.scrollLeft = drag.left - (e.clientX - drag.x);
    });
    const drop = () => {
      if (!drag) return;
      drag = null;
      const s = step();
      const to = Math.round(track.scrollLeft / s) * s;
      if (Math.abs(to - track.scrollLeft) < 1) track.classList.remove("is-drag");
      else slideTo(to);
    };
    track.addEventListener("pointerup", drop);
    track.addEventListener("pointercancel", drop);

    let hold = false, seen = false;
    const wrap = $("#recenzii");
    ["pointerenter", "focusin", "touchstart"].forEach((ev) => wrap.addEventListener(ev, () => (hold = true), { passive: true }));
    ["pointerleave", "focusout", "touchend"].forEach((ev) => wrap.addEventListener(ev, () => (hold = false), { passive: true }));
    new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.4 }).observe(wrap);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      setInterval(() => {
        if (hold || drag || !seen || document.hidden) return;
        if (track.scrollLeft >= end() - 6) slideTo(0);
        else go(1);
      }, 4000);
  };
  paint(D.recenzii);
  if (D.recenzii.length) wire();
  // Recenziile adevărate, alese de tine în pagina de admin a serverului. Dacă există, apar doar ele.
  const recApi = (C.orderEndpoint || "").replace(/\/api\/order$/, "/api/recenzii");
  if (recApi && recApi !== C.orderEndpoint)
    fetch(recApi)
      .then((r) => (r.ok ? r.json() : []))
      .then((l) => { if (Array.isArray(l) && l.length) { paint(l); wire(); } })
      .catch(() => {});

  // ---------- Întrebări ----------
  $$(".faq__item").forEach((it) => {
    const btn = $("button", it);
    btn.addEventListener("click", () => {
      const open = it.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open);
    });
  });

  // ---------- Formular ----------
  let updSticky = () => {}; // bara de jos de pe telefon (definită mai jos)
  const form = $("#orderForm");
  const steps = $$(".step", form);
  const prog = $$(".prog li", form);
  const nextBtn = $("#nextBtn");
  const backBtn = $("#backBtn");
  const note = $("#formNote");
  const fine = $("#fine");
  const sumar = $("#sumar");
  const side = $("#side");
  const LAST = 3;
  let cur = 0;

  const f = (n) => form.elements[n];
  const val = (n) => (f(n)?.value || "").trim();

  // Produsul ales (butoanele de sus din formular) și pentru cine e surpriza
  let produsId = (prod("apel") || P[0]).id; // apelul e preselectat: prețul din reclamă = prețul de la plată
  const ales = () => prod(produsId);
  const adult = () => val("pentru") === "adult";
  const pickBox = $("#pickProd");
  // Pachetele din formular: cu reducerea de pe card / din link aplicată, ca pe cardurile de sus
  const punePick = () => (pickBox.innerHTML = P.map((p) => `<button type="button" role="radio" data-p="${p.id}"><b>${esc(p.nume)}</b><span>${red() ? `<s>${fmt(p.pret)}</s> ` : off(p) ? `<s>${fmt(p.vechi)}</s> ` : ""}${fmt(cuRed(p.pret))} lei</span>${red() ? `<i class="off--hot">−${red()}%</i>` : off(p) ? `<i class="${offCls(p)}">−${off(p)}%</i>` : ""}</button>`).join(""));
  punePick();
  const setProdus = (id) => {
    if (!prod(id)) return;
    produsId = id;
    syncProdus();
  };
  pickBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (b && !b.disabled) setProdus(b.dataset.p);
  });

  // Opțiunile suplimentare, ca niște carduri (cele incluse în produs nu mai apar)
  const extrasBox = $("#extras");
  const bumpPret = (x) => `${red() ? `<s>${fmt(x.pret)}</s> ` : ""}+${fmt(cuRed(x.pret))} RON`;
  C.extra.forEach((x) => {
    const l = document.createElement("label");
    l.className = "bump";
    l.dataset.x = x.id;
    l.innerHTML = `<input type="checkbox" name="extra" value="${x.id}"><span class="bump__ico">${x.icon || "🎁"}</span>
      <span class="bump__t"><b>${esc(x.nume)}</b>${x.desc ? `<small>${esc(x.desc)}</small>` : ""}</span><span class="bump__p">${bumpPret(x)}</span>`;
    extrasBox.append(l);
  });
  const extraVizibil = (x) => !ales().inclus.includes(x.id) && (!x.doarApel || ales().apel) && !(x.video && ales().video);
  if (oferta && prod(oferta.p)) {
    produsId = oferta.p;
    oferta.x.forEach((id) => { const i = $(`input[name=extra][value="${id}"]`, extrasBox); if (i) i.checked = true; });
  }


  const picked = (group) => $$(`[data-chips="${group}"] input:checked`, form);
  const labels = (group) => picked(group).map((i) => i.nextElementSibling.textContent);
  // Opțiunile plătite în plus (fără cele incluse în produs)
  const extraPlatite = () => C.extra.filter((x) => extraVizibil(x) && $(`input[name=extra][value="${x.id}"]`, form)?.checked);
  // Tot ce primește (pentru server și e-mailuri): incluse + plătite
  const chosenExtras = () => [...C.extra.filter((x) => ales().inclus.includes(x.id)), ...extraPlatite()];
  // Prețul stabilit la telefon se ține doar cât pachetul și opțiunile sunt cele pregătite
  const ofertaOk = () => !!oferta && produsId === oferta.p &&
    extraPlatite().map((x) => x.id).sort().join() === oferta.x.filter((id) => C.extra.some((x) => x.id === id)).sort().join();
  const total = () => ofertaOk() ? oferta.pret : Math.round([ales().pret, ...extraPlatite().map((x) => x.pret)].reduce((s, p) => s + cuRed(p) * 100, 0)) / 100;
  const isGirl = () => val("sex") === "fata";
  const doi = () => chosenExtras().some((x) => x.cereNume);
  const ageText = (a) => (a === 1 ? "1 an" : a + " ani");

  // Limită de selecții pe grupurile de etichete
  $$("[data-chips]").forEach((g) => {
    const max = +g.dataset.max;
    g.addEventListener("change", (e) => {
      const on = $$("input:checked", g);
      if (on.length > max) on.find((i) => i !== e.target).checked = false;
    });
  });

  // Vârsta
  $$("[data-age]").forEach((b) =>
    b.addEventListener("click", () => {
      const a = Math.min(14, Math.max(1, +val("varsta") + +b.dataset.age));
      f("varsta").value = a;
      $("#ageOut").textContent = a;
      render();
    })
  );

  // Cum îl strigă Moșul: pornește de la prenume, părintele îl poate schimba
  const voc = $("#voc");
  let vocManual = false;
  f("nume").addEventListener("input", () => {
    $("#vocBox").hidden = !val("nume");
    if (!vocManual) voc.value = cap(val("nume"));
  });
  $("#vocEdit").addEventListener("click", () => {
    voc.readOnly = false;
    vocManual = true;
    voc.focus();
    voc.select();
  });

  // Începutul apelului (merge în comandă, nu se mai arată pe pagină)
  function spus(i) {
    return (doi() && val("nume2") ? i.dataset.p : isGirl() && i.dataset.f) || i.value;
  }

  function script() {
    const n1 = val("vocativ") || cap(val("nume"));
    const d = doi() && val("nume2");
    const girl = isGirl();
    const txt = (i) => (d ? i.dataset.p : girl && i.dataset.f) || i.value;
    const laude = picked("laude").map(txt);
    if (val("laudaAlta")) laude.push(val("laudaAlta"));
    const sfaturi = picked("sfat").map(txt);
    if (val("sfatAlt")) sfaturi.unshift(val("sfatAlt"));
    const cadou = val("cadou");
    const p = [];
    p.push(d ? `${n1} și ${cap(val("nume2"))}! Aici e ${T.mos}.` : `${n1}! Aici e ${T.mos}.`);
    if (laude.length) p.push(`Am aflat că ${laude.join(" și că ")}. Sunt tare mândru de ${d ? "voi" : "tine"}!`);
    if (sfaturi.length) p.push(`Am și o rugăminte: ${sfaturi.join(" și ")}. Știu că ${d ? "puteți" : "poți"}.`);
    if (cadou) p.push(`Spiridușii mi-au șoptit că ${d ? "vă doriți" : "îți dorești"} ${cadou}. Am notat!`);
    p.push(d ? `Fiți cuminți ${T.pa}.` : `Fii cuminte, ${n1}, ${T.pa}.`);
    return p.join(" ");
  }

  // Numele copilului apare peste tot pe pagină ([data-nume] = textul de rezervă, ex. „copilul tău”)
  const puneNume = (n) => $$("[data-nume]").forEach((e) => (e.textContent = n || e.dataset.nume || "copilul tău"));
  window.mosPuneNume = (n) => {
    f("nume").value = n;
    f("nume").dispatchEvent(new Event("input", { bubbles: true }));
  };
  // „Cartea Moșului” din dreapta formularului se scrie singură, din ce completează părintele (doar unde există)
  function drawCarte() {
    if (!$("#carte")) return;
    const n = cap(val("nume"));
    $("#carteNume").textContent = n ? (adult() ? n : `${n}, ${ageText(+val("varsta"))}`) : "…";
    const laude = [...picked("laude").map((i) => $("span", i.closest("label")).textContent), val("laudaAlta")].filter(Boolean);
    const sfat = [...picked("sfat").map((i) => $("span", i.closest("label")).textContent), val("sfatAlt")].filter(Boolean);
    const rows = [];
    if (laude.length) rows.push(["⭐", "Merită lăudat", laude.join(", ")]);
    if (sfat.length) rows.push(["💪", "De exersat", sfat.join(", ")]);
    if (val("cadou")) rows.push(["🎁", "Își dorește", val("cadou")]);
    $("#carteList").innerHTML = rows.length
      ? rows.map(([i, h, t]) => `<li><span>${i}</span><div><b>${h}</b>${esc(t)}</div></li>`).join("")
      : `<li class="carte__gol"><span>✍️</span><div>Moșul notează aici tot ce îi spui despre ${esc(n || "copil")}.</div></li>`;
  }

  // Rândurile cu ce s-a completat deja, fiecare cu „modifică”
  function drawSumar() {
    if (cur < 1 || cur > LAST) return (sumar.hidden = true);
    const cine = adult() ? (isGirl() ? "👩🏼" : "👨🏻") : isGirl() ? "👧🏼" : "👦🏻";
    const rows = [[0, cine, adult() ? cap(val("nume")) : `${cap(val("nume"))}, ${ageText(+val("varsta"))}`]];
    if (cur >= 2) rows.push([1, "❤️", [...labels("laude"), val("laudaAlta")].filter(Boolean).join(", ")]);
    if (cur >= 3) rows.push([2, "💪", [...labels("sfat"), val("sfatAlt")].filter(Boolean).join(", ") || "fără sfaturi"]);
    sumar.hidden = false;
    sumar.innerHTML = rows
      .map(([s, e, t]) => `<div class="sumar__row"><span>${e}<b>${esc(t)}</b></span><button type="button" data-go="${s}">modifică</button></div>`)
      .join("");
  }
  sumar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (b) show(+b.dataset.go);
  });

  // Sumarul comenzii din dreapta, la ultimul pas
  function drawSummary() {
    const p = ales();
    const rows = [[p.apel ? "📞" : "🎬", p.nume, cap(val("nume")) + (doi() && val("nume2") ? " și " + cap(val("nume2")) : ""), fmt(p.pret) + " RON"]];
    C.extra.filter((x) => p.inclus.includes(x.id)).forEach((x) => rows.push([x.icon || "🎁", cap(x.nume.replace(/^Vreau (și )?/, "")), "inclus în pachet", ""]));
    extraPlatite().forEach((x) => rows.push([x.icon || "🎁", x.nume, "", "+" + fmt(x.pret) + " RON"]));
    if (p.diploma) rows.push(["📜", "Diploma de copil cuminte", "o printezi din e-mail", "inclusă"]);
    if (p.apel) rows.push(["📞", "Apelul", "pornește când apeși linkul din e-mail", ""]);
    if (p.video) rows.push(["✉️", "Videoclipul", "pe e-mail, în cel mult 24 de ore", ""]);
    if (ofertaOk()) rows.push(["🎁", "Prețul pregătit pentru tine", "stabilit la telefon", fmt(oferta.pret) + " RON"]);
    else if (red()) rows.push(["🎁", `Cadoul de la ${T.mos}`, "reducerea de pe cardul răzuit", `−${red()}%`]);
    $("#sumRows").innerHTML = rows
      .map(([e, t, s, p]) => `<li><span>${e}</span><div><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ""}</div>${p ? `<em>${p}</em>` : ""}</li>`)
      .join("");
  }

  const pay = () => `Plătește ${fmt(total())} RON`;

  // La ultimul pas: treapta următoare, cu diferența reală de preț față de ce ar costa separat
  const URM = { apel: "amintire", amintire: "magic", video: "magic" };
  const lista = (a) => (a.length > 1 ? a.slice(0, -1).join(", ") + " și " + a[a.length - 1] : a[0] || "");
  function drawUpg() {
    const box = $("#upg"), p = ales(), n = prod(URM[p.id]);
    box.hidden = true;
    if (!n || cur !== LAST) return;
    const platite = extraPlatite();
    const dupa = n.pret + platite.filter((x) => !n.inclus.includes(x.id) && !(x.video && n.video)).reduce((t, x) => t + x.pret, 0);
    const dif = Math.round((dupa - total()) * 100) / 100;
    const plus = [];
    if (n.apel && !p.apel) plus.push(["apelul Moșului", pretProd("apel")]);
    if (n.video && !p.video && !platite.some((x) => x.video)) plus.push(["videoclipul", pretProd("video")]);
    n.inclus.forEach((id) => {
      const x = C.extra.find((e) => e.id === id);
      if (x && !p.inclus.includes(id) && !platite.includes(x)) plus.push([x.scurt || x.nume, x.pret]);
    });
    const sep = Math.round(plus.reduce((t, x) => t + x[1], 0) * 100) / 100;
    if (n.diploma && !p.diploma) plus.push(["diploma de copil cuminte", 0]);
    if (!plus.length || dif < 1 || dif >= sep) return;
    box.hidden = false;
    box.innerHTML = `<span class="upg__ico">⭐</span><span class="upg__t"><b>Fă-l ${esc(n.nume)}</b>
      <small>Primești și ${esc(lista(plus.map((x) => x[0])))}: <strong>+${fmt(dif)} lei</strong> în loc de <s>${fmt(sep)} lei</s>.</small></span>
      <button type="button" data-upg="${n.id}">Adaugă</button>`;
  }
  $("#upg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-upg]");
    if (b) setProdus(b.dataset.upg);
  });

  // În dreapta formularului: ce conține varianta aleasă
  function drawKnows() {
    const p = ales();
    $("#knowsH").textContent = "Ce conține " + p.nume;
    $("#knowsList").innerHTML = [...p.puncte, ...(C.bonus ? ["Cadou: " + C.bonus.charAt(0).toLowerCase() + C.bonus.slice(1)] : [])]
      .map((t) => `<li>${esc(t)}</li>`)
      .join("");
  }

  // Ce se schimbă când alegi alt produs sau „pentru cine”
  function syncProdus() {
    const p = ales();
    const a = adult();
    $$("[data-p]", pickBox).forEach((b) => {
      const on = b.dataset.p === p.id;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", on);
    });
    $("#pickNote").textContent = p.sub || "";
    $$(".callOnly", form).forEach((e) => (e.hidden = !p.apel));
    $$(".videoOnly", form).forEach((e) => (e.hidden = p.apel));
    $(".knows__rules").hidden = !p.apel;
    $$(".bump", form).forEach((l) => (l.hidden = !extraVizibil(C.extra.find((x) => x.id === l.dataset.x))));
    prog[3].textContent = p.apel ? "Contact" : "Livrare";
    $("#emailSub").textContent = p.apel ? "Îți trimitem linkul apelului" + (p.video ? " și videoclipul" : "") + " pe mail." : "Îți trimitem videoclipul pe mail.";
    const termeni = ' și cu <a href="termeni.html" target="_blank">termenii și condițiile</a>.';
    $("#acordTxt").innerHTML = (a
      ? `Sunt de acord ca datele de mai sus să fie folosite pentru ${p.apel ? "apel" : "videoclip"}`
      : `Sunt părintele sau tutorele copilului și sunt de acord ca datele de mai sus să fie folosite pentru ${p.apel ? "apel" : "videoclip"}`) + termeni;
    $("#sideProd").textContent = p.nume;
    $("#sidePret").textContent = fmt(cuRed(p.pret));
    const old = $("#oldPrice");
    old.hidden = !off(p);
    if (off(p)) old.innerHTML = `<s>${fmt(p.vechi)} RON</s> <em class="${offCls(p)}">−${off(p)}% doar azi</em>`;
    // textele pentru copil / adult
    $$("[data-k]", form).forEach((e) => (e.textContent = a ? e.dataset.a : e.dataset.k));
    $("#ageFld").hidden = a;
    $$("[data-chips][data-set]", form).forEach((g) => {
      const on = g.dataset.set === (a ? "adult" : "copil");
      if (!on) $$("input:checked", g).forEach((i) => (i.checked = false));
      g.hidden = !on;
    });
    render();
  }
  form.addEventListener("change", (e) => {
    if (e.target.name === "pentru") setProdus(produsId);
  });

  function render() {
    $("#total").textContent = fmt(total());
    $("#sidePret").textContent = fmt(ofertaOk() ? oferta.pret : cuRed(ales().pret));
    drawKnows();
    if (cur === LAST) nextBtn.textContent = pay();
    $("#copil2Fld").hidden = !doi();
    $$("[data-copil]").forEach((e) => (e.textContent = cap(val("nume")) || "copilul"));
    drawCarte();
    puneNume(cap(val("nume")));
    drawSumar();
    drawSummary();
    drawUpg();
    updSticky();
  }

  // Pâlnia: anunțăm serverul la ce pas a ajuns vizitatorul (id aleator, fără date personale), o dată pe pas.
  const pasTrimis = new Set();
  let vid = "";
  try { vid = sessionStorage.getItem("vid") || ""; } catch {}
  if (!vid) { vid = Math.random().toString(36).slice(2) + Date.now().toString(36); try { sessionStorage.setItem("vid", vid); } catch {} }
  function pas(i) {
    if (pasTrimis.has(i) || !C.orderEndpoint) return;
    pasTrimis.add(i);
    try { navigator.sendBeacon(C.orderEndpoint.replace(/\/api\/order$/, "/api/pas"), JSON.stringify({ pas: i, v: vid })); } catch {}
  }
  // Datele de contact pleacă la server imediat ce sunt scrise (la ieșirea din câmp, la fiecare pas și la „Plătește”),
  // cu sendBeacon: ajung chiar dacă pagina se închide sau trimiterea comenzii eșuează. Doar când s-a schimbat ceva.
  let leadTrimis = "";
  function lead(extra) {
    if (!C.orderEndpoint) return;
    const email = val("email"), telefon = val("telefon");
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), okTel = telefon.replace(/\D/g, "").length >= 9;
    if (!okEmail && !okTel) return;
    const o = { v: vid, email: okEmail ? email : "", telefon: okTel ? telefon : "", copil: cap(val("nume")),
      produs: ales()?.id || "", pentru: adult() ? "adult" : "copil", total: total(), pas: String(cur),
      sarbatoare: T.id, pagina: location.pathname,
      // ce a completat deja: linkul de plată din WhatsApp face comanda din ele, fără să mai completeze o dată
      sex: val("sex"), varsta: +val("varsta") || "", vocativ: val("vocativ"),
      laude: [...picked("laude").map(spus), val("laudaAlta")].filter(Boolean).join("; "),
      exersat: [val("sfatAlt"), ...picked("sfat").map(spus)].filter(Boolean).join("; "),
      cadou: val("cadou"), extra: chosenExtras().map((x) => x.id), copil2: doi() ? cap(val("nume2")) : "",
      ...(extra || {}) };
    const key = JSON.stringify(o);
    if (key === leadTrimis) return;
    leadTrimis = key;
    try { navigator.sendBeacon(C.orderEndpoint.replace(/\/api\/order$/, "/api/lead"), key); } catch {}
  }
  ["email", "telefon"].forEach((n) => f(n)?.addEventListener("change", () => lead()));
  // Cardul răzuit (cadou.js) a dat reducerea: prețurile se refac, iar e-mailul dat acolo completează formularul
  window.addEventListener("mos:cadou", (e) => {
    if (e.detail?.email && !val("email")) f("email").value = e.detail.email;
    puneProduse();
    punePretMin();
    punePick();
    $$(".bump", extrasBox).forEach((l) => {
      const x = C.extra.find((e) => e.id === l.dataset.x);
      if (x) $(".bump__p", l).innerHTML = bumpPret(x);
    });
    setProdus(produsId);
    updSticky();
  });
  form.addEventListener("pointerdown", () => pas(0), { once: true });
  form.addEventListener("focusin", () => pas(0), { once: true });

  function show(i) {
    if (i > 0 && i <= LAST) pas(i);
    if (i > 0) lead();
    cur = i;
    steps.forEach((s, k) => s.classList.toggle("is-on", k === i));
    prog.forEach((p, k) => {
      p.classList.toggle("is-on", k === i);
      p.classList.toggle("is-done", k < i || i > LAST);
    });
    $(".prog", form).style.setProperty("--p", Math.min(i, LAST) / LAST);
    backBtn.hidden = i === 0 || i > LAST;
    nextBtn.hidden = i > LAST;
    note.hidden = i >= LAST;
    fine.hidden = i !== LAST;
    $("#safe").hidden = i !== LAST;
    $(".form__title", form).hidden = i > LAST;
    side.classList.toggle("is-summary", i >= LAST);
    $(".side__offer", side).hidden = i >= LAST;
    $("#summary").hidden = i < LAST;
    if (i <= LAST) nextBtn.textContent = i === LAST ? pay() : "Continuă";
    render();
  }

  const flag = (input, bad, errEl) => {
    input?.classList?.toggle("bad", bad);
    const e = errEl || input?.closest(".fld")?.querySelector(".err");
    if (e) e.hidden = !bad;
    return bad;
  };

  // La fel ca phone_e164 din server: România fără prefix (07xx…, 7xx…, 407xx…), altă țară doar cu „+” sau „00”.
  const telOk = (v) => {
    const s = v.replace(/[\s().\-/]/g, "");
    const intl = /^(\+|00)/.test(s);
    let d = s.replace(/\D/g, "");
    if (d.startsWith("00")) d = d.slice(2);
    if (!intl) return /^0?[237]\d{8}$/.test(d) || /^40[237]\d{8}$/.test(d);
    if (d.startsWith("40")) return /^40[237]\d{8}$/.test(d);
    return /^[1-9]\d{7,14}$/.test(d);
  };

  function validate(i) {
    let bad = false;
    if (i === 0) {
      bad = flag(f("nume"), val("nume").length < 2);
      // Pagina principală cere e-mailul la primul pas (lângă nume); pe Moș Nicolae el e tot la ultimul pas
      if (steps[0].contains(f("email"))) bad = flag(f("email"), !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email"))) || bad;
    }
    if (i === 1) bad = flag(null, !picked("laude").length && !val("laudaAlta"), $(".err", steps[1]));
    if (i === 3) {
      const apel = ales().apel;
      const b1 = apel && flag(f("telefon"), !telOk(val("telefon")));
      const b2 = flag(f("email"), !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email")));
      const b3 = doi() && flag(f("nume2"), val("nume2").length < 2);
      const b4 = flag(null, !f("acord").checked, $('[data-for="acord"]', form));
      bad = b1 || b2 || b3 || b4;
    }
    if (bad) steps[i].querySelector(".bad, .err:not([hidden])")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return !bad;
  }

  function order() {
    return {
      copil: cap(val("nume")),
      cumIlStriga: val("vocativ") || cap(val("nume")),
      sex: val("sex"),
      varsta: +val("varsta"),
      laude: [...labels("laude"), val("laudaAlta")].filter(Boolean),
      deExersat: [...labels("sfat"), val("sfatAlt")].filter(Boolean),
      // frazele exacte pe care le spune Moșul (persoana a II-a, fată/băiat, unul/doi copii)
      laudeText: [...picked("laude").map(spus), val("laudaAlta")].filter(Boolean),
      exersatText: [val("sfatAlt"), ...picked("sfat").map(spus)].filter(Boolean),
      acord: f("acord").checked,
      cadou: val("cadou"),
      copil2: doi() ? cap(val("nume2")) : "",
      telefon: val("telefon"),
      email: val("email"),
      extra: chosenExtras().map((x) => x.id),
      produs: ales().id,
      pentru: adult() ? "adult" : "copil",
      total: total(),
      ck: window.mosConsent && window.mosConsent() ? "da" : "nu", // pagina de după plată pornește pixelul doar cu acord
      ...(window.mosFb ? window.mosFb() : {}), // cookie-urile Meta (_fbp/_fbc) pentru API Conversii de pe server
      text: script(),
      sarbatoare: T.id,
      reducere: (window.mosCadou && window.mosCadou.tok) || "",
      oferta: ofertaOk() ? oferta.tok : "",
      data: new Date().toISOString(),
    };
  }

  function done(o, test) {
    $("#doneTitle").textContent = test ? "Formularul funcționează (mod de test)" : "Comanda a fost înregistrată!";
    $("#doneText").textContent = test
      ? "Comanda NU a fost trimisă și nu s-a încasat nimic. Plata și trimiterea comenzilor se activează din config.js."
      : (prod(o.produs) || ales()).apel
        ? `Îți trimitem acum pe ${o.email} linkul cu care pornești apelul. Când ${o.copil} e lângă telefon, apeși „Sună-mă acum”.`
        : `Videoclipul pentru ${o.copil} ajunge pe ${o.email} în cel mult 24 de ore.`;
    const p = prod(o.produs) || ales();
    const rows = [
      ["Surpriza", p.nume],
      [o.pentru === "adult" ? "Pentru" : "Copil", `${o.copil}${o.copil2 ? " și " + o.copil2 : ""}${o.pentru === "adult" ? "" : ", " + ageText(o.varsta)}`],
      ...(p.apel ? [["Apel", "pornește din linkul primit pe e-mail"], ["Telefon", o.telefon]] : []),
      ["E-mail", o.email],
      ["Opțiuni", extraPlatite().map((x) => x.nume).join(", ") || "fără"],
      ["Total", fmt(o.total) + " RON"],
    ];
    $("#recap").innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    show(LAST + 1);
    steps[LAST + 1].focus();
  }

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && C.orderEndpointLocal) C.orderEndpoint = C.orderEndpointLocal;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate(cur)) return;
    if (cur < LAST) {
      show(cur + 1);
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const o = order();
    pas(LAST + 1);
    lead();
    if (!C.orderEndpoint) return done(o, true);
    nextBtn.disabled = true;
    nextBtn.textContent = "Se trimite…";
    try {
      const r = await fetch(C.orderEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
      if (!r.ok) throw new Error(r.status);
      const res = await r.json().catch(() => ({}));
      try { sessionStorage.setItem("comanda", JSON.stringify(o)); } catch {}
      if (res.checkoutUrl) window.mosTrack?.("InitiateCheckout", { value: o.total, currency: "RON", content_ids: [o.produs], content_type: "product", content_category: T.id }, res.eventId);
      if (res.checkoutUrl) setTimeout(() => { location.href = res.checkoutUrl; }, window.mosConsent?.() ? 300 : 0); // pagina de plată Stripe (pauză scurtă ca pixelul să apuce să trimită)
      else if (res.test) {
        done(o, false);
        $("#doneTitle").textContent = `📞 Test: ${T.mos} te sună acum!`;
        $("#doneText").textContent = `Telefonul ${o.telefon} sună în câteva secunde (fără plată, doar de pe laptop).`;
      }
      else if (C.paymentLink) location.href = C.paymentLink;
      else done(o, false);
    } catch (err) {
      if (String(err?.message) !== "400") lead({ eroare: String(err?.message || "retea").slice(0, 60) }); // anunță-l pe Moș imediat
      nextBtn.disabled = false;
      nextBtn.textContent = pay();
      fine.textContent = String(err?.message) === "400"
        ? "Un câmp nu e completat bine. Verifică telefonul și încearcă din nou."
        : "Comanda nu a putut fi trimisă. Verifică internetul și încearcă din nou.";
    }
  });

  // Greșeli de tastare în adresa de e-mail („gmial.com” → „gmail.com”): pe e-mail trimitem linkul de apel.
  const DOMENII = ["gmail.com", "yahoo.com", "yahoo.ro", "hotmail.com", "outlook.com", "icloud.com", "live.com", "ymail.com"];
  const dist = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const hint = $("#emailHint");
  const checkEmail = () => {
    const v = val("email").trim().toLowerCase();
    const at = v.lastIndexOf("@");
    hint.hidden = true;
    if (at < 1) return;
    const dom = v.slice(at + 1);
    if (!dom || DOMENII.includes(dom)) return;
    const best = DOMENII.map((x) => [x, dist(dom, x)]).sort((a, b) => a[1] - b[1])[0];
    if (best[1] > 0 && best[1] <= 2) {
      const sug = v.slice(0, at + 1) + best[0];
      hint.innerHTML = `Ai vrut să scrii <u style="cursor:pointer">${esc(sug)}</u>?`;
      hint.hidden = false;
      hint.onclick = () => { f("email").value = sug; hint.hidden = true; render(); };
    }
  };
  f("email").addEventListener("blur", checkEmail);
  f("email").addEventListener("input", () => { if (!hint.hidden) checkEmail(); });

  backBtn.addEventListener("click", () => show(cur - 1));
  form.addEventListener("input", (e) => {
    e.target.classList?.remove("bad");
    render();
  });
  form.addEventListener("change", render);

  // ---------- Contorul de sub buton ----------
  // Doar în machetă: cifra e inventată și se mișcă singură. Pe site-ul public are voie să apară numai o cifră reală.
  const noteText = $("span", note);
  if (C.demo) {
    const oameni = (n) => `${n} ${n % 100 >= 20 || n % 100 === 0 ? "de oameni" : "oameni"} rezervă acum un apel`;
    let n = 21;
    noteText.textContent = oameni(n);
    const pas = () => {
      const d = [-2, -1, -1, 1, 1, 1, 2][Math.floor(Math.random() * 7)];
      n = Math.max(14, Math.min(29, n + d));
      note.classList.add("is-fading");
      setTimeout(() => {
        noteText.textContent = oameni(n);
        note.classList.remove("is-fading");
      }, 300);
      setTimeout(pas, 4500 + Math.random() * 5000);
    };
    setTimeout(pas, 5000);
  }

  // Bara de jos pe mobil: apare după partea de sus. În formular rămâne, cu totalul și butonul pasului,
  // cât timp butonul formularului nu e pe ecran.
  const sticky = $("#sticky"), stickyT = $("#stickyT"), stickyGo = $("#stickyGo");
  let pastHero = false, onForm = false, btnSeen = false, inForm = false;
  updSticky = () => {
    inForm = onForm && cur <= LAST;
    sticky.classList.toggle("is-form", inForm);
    sticky.classList.toggle("is-on", inForm ? !btnSeen : pastHero);
    stickyT.innerHTML = inForm ? `<b>${fmt(total())} RON</b>${redTag()} · ${esc(ales().nume)}` : `de la <b>${fmt(pretMin())} RON</b>${redTag() || (off(ieftin()) ? `<em class="sticky__off">−${off(ieftin())}%</em>` : "")}`;
    stickyGo.textContent = inForm ? (cur === LAST ? "Plătește" : "Continuă") : "Comandă";
  };
  stickyGo.addEventListener("click", (e) => {
    if (!inForm) return;
    e.preventDefault();
    form.requestSubmit ? form.requestSubmit() : nextBtn.click();
  });
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; updSticky(); }).observe($(".top"));
  new IntersectionObserver(([e]) => { onForm = e.isIntersecting; updSticky(); }).observe(form);
  new IntersectionObserver(([e]) => { btnSeen = e.isIntersecting; updSticky(); }).observe(nextBtn);

  // Iconițele se mișcă o dată, când secțiunea ajunge pe ecran (doar telefonul din buton sună mereu)
  const vazut = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); vazut.unobserve(e.target); } }),
    { threshold: 0.25 }
  );
  $$(".hero, .usp, .offer, .order").forEach((s) => vazut.observe(s));

  // Butoanele „Alege”, „Vreau apelul”, „Pentru un copil / cineva drag” de pe toată pagina
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-produs],[data-pentru]");
    if (!a || a.closest("#orderForm")) return;
    if (a.dataset.pentru) {
      const r = form.querySelector(`input[name=pentru][value="${a.dataset.pentru}"]`);
      if (r) r.checked = true;
    }
    setProdus(a.dataset.produs || produsId);
  });

  show(0);
  syncProdus();

  // Întors de la Stripe după plată
  const plata = new URLSearchParams(location.search).get("plata");
  if (plata === "ok" && new URLSearchParams(location.search).get("oferta")) {
    $("#doneTitle").textContent = "Plata a reușit! 🎄";
    $("#doneText").textContent = "Ți-am trimis pe e-mail tot ce trebuie. Mulțumim!";
    show(LAST + 1);
  } else if (plata === "ok") {
    let o = null;
    try { o = JSON.parse(sessionStorage.getItem("comanda")); } catch {}
    if (o) done(o, false);
    else { $("#doneTitle").textContent = "Plata a reușit!"; $("#doneText").textContent = "Linkul pentru apel vine pe e-mail în câteva minute."; show(LAST + 1); }
  } else if (plata === "anulata") {
    fine.textContent = "Plata nu s-a finalizat. Poți încerca din nou.";
  }

})();
