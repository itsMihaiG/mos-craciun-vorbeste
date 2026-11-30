// Pagina de Moș Nicolae (mos-nicolae.html): aceleași produse și prețuri ca pe pagina principală (config.js),
// doar textele, pozele și numărătoarea sunt pentru 6 decembrie.
window.TEMA = {
  id: "nicolae",
  mos: "Moș Nicolae",
  sarb: "Moș Nicolae",
  maine: "vine Moș Nicolae",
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
  const scr = C.extra.find((x) => x.id === "scrisoare");
  if (scr) scr.desc = "O scrisoare pe numele lui, cu laudele lui, de printat și pus în ghetuțe.";
})();
