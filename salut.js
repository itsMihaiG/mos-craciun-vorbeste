// DEMO: „Ascultă-l pe Moș” din primul ecran. Părintele scrie prenumele, Moșul îl caută pe Listă și îl salută
// cu vocea lui (serverul face salutul o dată pe nume: /api/salut?n=…). Numele trece apoi în toată pagina și în formular.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.CONFIG || {};
  const NUME_RE = /^[A-Za-zĂÂÎȘȚăâîșțŞŢşţÉéÖöÜü]{2,16}(?:[- ][A-Za-zĂÂÎȘȚăâîșțŞŢşţÉéÖöÜü]{2,16})?$/;
  const cap = (n) => n.split(/([- ])/).map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join("");

  // Fată/băiat după prenume (părintele îl poate schimba în formular): -a = fată, cu excepțiile obișnuite
  const BAIETI_A = /^(luca|toma|mihnea|horia|costea|sava|ilia|nichita|matia|jean-luca|andrea)$/i;
  const FETE_ALT = /^(carmen|ingrid|miriam|ruth|ester|beatrice|alice|eve|irina|noemi|ariel|ilinca|zoe|chloe|sophie|natalie|nicole|denise|rachel)$/i;
  function ghicesteSex(n) {
    const prim = n.split(/[- ]/)[0];
    const fata = FETE_ALT.test(prim) || (/a$/i.test(prim) && !BAIETI_A.test(prim));
    const r = document.querySelector(`#orderForm input[name=sex][value="${fata ? "fata" : "baiat"}"]`);
    if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
  }

  const PERMISE = ["Maria", "Andrei", "Sofia", "David"]; // saluturi gata făcute: assets/salut/<Nume>.mp3 (zero credite)
  const form = $("#salutForm");
  const box = $("#lista"), cauta = $("#listaCauta"), gasit = $("#listaGasit");
  const play = $("#listaPlay"), citat = $("#listaCitat");
  const audio = new Audio();
  audio.preload = "auto";

  // Rândurile de pe pergament: nume care trec prin fața Moșului
  const NUME = "Ana Mihai Ioana Ștefan Eva Tudor Daria Rareș Alesia Matei Bianca Vlad Irina Luca Sara Albert Mara Toma Iris Radu Ilinca Sebastian Carla Filip Delia Victor Anastasia Petru Natalia Eric".split(" ");
  const rand = $("#listaRand");
  rand.innerHTML = Array.from({ length: 26 }, (_, i) => `<p>${[0, 1, 2, 3].map((k) => NUME[(i * 7 + k * 11) % NUME.length]).join(" · ")}</p>`).join("");

  const setPlay = (on) => {
    play.classList.toggle("is-playing", on);
    $("use", play).setAttribute("href", on ? "#pause" : "#play");
  };
  audio.addEventListener("play", () => setPlay(true));
  audio.addEventListener("pause", () => setPlay(false));
  audio.addEventListener("ended", () => setPlay(false));
  play.addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));

  const deschide = () => (box.showModal ? box.showModal() : box.setAttribute("open", ""));
  const inchide = () => { audio.pause(); if (box.open) box.close ? box.close() : box.removeAttribute("open"); };
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".lista__x, .lista__go")) inchide(); });
  box.addEventListener("close", () => audio.pause());

  function salut(n) {
    if (!PERMISE.includes(n)) return;
    $$(".prev__nume").forEach((e) => (e.textContent = n));
    window.mosTrack?.("ViewContent", { content_name: "salut", content_category: "demo" });

    // Sunetul pornește din apăsarea părintelui (altfel iPhone-ul nu-l lasă să cânte după animație)
    const url = `assets/salut/${n}.mp3?v=1`;
    let ok = true;
    audio.onerror = () => { ok = false; };
    audio.src = url;
    audio.muted = true;
    audio.play().then(() => { audio.pause(); audio.currentTime = 0; audio.muted = false; }).catch(() => { audio.muted = false; });

    $("#listaNume").textContent = n;
    box.classList.remove("is-gasit");
    cauta.hidden = false;
    gasit.hidden = true;
    citat.textContent = `„Ho, ho, ho! ${n}! Da, ${n} e pe Lista mea, la copiii cuminți!”`;
    deschide();
    setTimeout(() => {
      box.classList.add("is-gasit");
      cauta.hidden = true;
      gasit.hidden = false;
      play.hidden = !ok;
      if (ok) { audio.currentTime = 0; audio.play().catch(() => {}); }
    }, 2600);
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  $$("[data-nume-demo]").forEach((b) => b.addEventListener("click", () => salut(b.dataset.numeDemo)));

})();
