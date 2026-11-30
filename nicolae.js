// Pagina de Moș Nicolae (mos-nicolae.html): aceleași produse și prețuri ca pe pagina principală (config.js),
// doar textele, pozele și numărătoarea sunt pentru 6 decembrie.
// După 6 decembrie Moș Nicolae a trecut: pagina trimite singură la cea de Crăciun (cu tot cu reducerea din link).
(() => {
  const azi = new Date();
  if ((azi.getMonth() === 11 && azi.getDate() > 6) || azi.getMonth() < 9) location.replace("/" + location.search + location.hash);
})();
window.TEMA = {
  id: "nicolae",
  mos: "Moș Nicolae",
  sarb: "Moș Nicolae",
  maine: "vine Moș Nicolae",
  azi: "e Moș Nicolae",
  ajun: "👢 La noapte vine Moș Nicolae! Moșul mai sună și azi",
  limita: " · comanzi acum, Moșul sună când apeși tu, până pe 6 decembrie",
  luna: 11, // decembrie (lunile încep de la 0)
  zi: 6,
  emoji: "👢",
  pa: "și lustruiește-ți ghetuțele",
};

(() => {
  const C = window.CONFIG;
  C.brand = "Moș Nicolae Vorbește";
  const img = { apel: "assets/nicolae/p-apel.jpg", amintire: "assets/nicolae/clipa.jpg", video: "assets/nicolae/p-video.jpg", magic: "assets/nicolae/p-magic.jpg" };
  const puncte = {
    amintire: ["Apelul Moșului, când vrei tu", "Toată convorbirea în MP3, de păstrat", "Scrisoarea Moșului, de pus în ghetuțe", "Diploma de copil cuminte, cu numele lui"],
    video: ["Moșul îl strigă pe nume și îl laudă", "Îi dă un sfat blând și îi urează ghetuțe pline", "Vine pe e-mail, îl trimiți și bunicilor"],
  };
  C.produse.forEach((p) => {
    if (img[p.id]) p.img = img[p.id];
    if (puncte[p.id]) p.puncte = puncte[p.id];
  });
  // Videoclipul se face de mână în cel mult 24 de ore: comandat din 5 decembrie nu mai ajunge la timp
  const azi = new Date();
  if (azi.getMonth() === 11 && azi.getDate() >= 5) C.produse.forEach((p) => { if (p.video) p.ascuns = true; });
  // Doar aici: și apelul de la Moș Crăciun, la jumătate de preț (la fel ca în server/app.py, EXTRA „craciun”)
  const apel = C.produse.find((p) => p.id === "apel");
  C.extra.unshift({ id: "craciun", icon: "🎄", nume: "Și Moș Crăciun să sune", scurt: "apelul de la Moș Crăciun",
    desc: `Al doilea apel, de Crăciun, la jumătate de preț${apel ? ` (în loc de ${String(apel.pret).replace(".", ",")} lei)` : ""}. Îl pornești când vrei, până pe 24 decembrie.`,
    pret: 14.99, doarApel: true });
  const scr = C.extra.find((x) => x.id === "scrisoare");
  if (scr) scr.desc = "O scrisoare pe numele lui, cu laudele lui, de printat și pus în ghetuțe.";
})();
