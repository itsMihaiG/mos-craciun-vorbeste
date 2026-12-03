// Setările site-ului. Schimbă aici prețuri, date de contact și legăturile de plată.
// Prețurile trebuie să fie la fel ca în server/app.py (PRET_VIDEO, PRET_APEL, PRET_MAGIC): acolo se încasează.
window.CONFIG = {
  brand: "Moș Crăciun Vorbește",
  email: "mos.craciun.vorbeste@gmail.com", // adresa de contact din subsol, ex. "salut@domeniu.ro"
  facebook: "", // linkul paginii de Facebook, pentru caseta „Scrieți-ne pe Facebook”

  // MACHETĂ. Cât timp e true, site-ul arată date de EXEMPLU (nota Google, numărul de
  // apeluri, recenziile, contorul). Recenziile aprobate din pagina de admin le înlocuiesc pe cele de exemplu.
  // Înainte de lansare pune false și completează mai jos doar date reale.
  demo:true, // scris fără spațiu: comanda de build de pe Render (sed „demo: true” → false) nu îl mai schimbă, deci și site-ul public e în machetă

  metaPixel: "4502690246658191", // pixelul Meta „Mos Craciun Vorbeste” (portofoliul Sanatate Plus); pornește doar după acordul la cookie-uri

  program: "zilnic 9–21", // apare în caseta de Facebook din subsol: „Suntem disponibili …”

  nota: null, // nota reală de pe Google, ex. 4.8
  numarApeluri: null, // numărul real de apeluri, ex. "1 200+"

  // Recenzii reale. Exemplu: { nume: "Client verificat", data: "12.12.2026", text: "…" }
  recenzii: [],

  // Garanția afișată lângă preț. Pune "" ca să dispară.
  garantie: "Dacă Moșul nu ajunge la el, îți dăm banii înapoi.",

  // Sunetul de la „Ascultă-l pe Moș Crăciun”. Înlocuiește cu înregistrarea unui apel adevărat (ex. "assets/apel-demo.mp3").
  demoAudio: "assets/apel-demo.mp3?v=2",

  // Produsele, în ordinea de pe site (după preț). Pe telefon, cel cu `recomandat: true` apare primul.
  // apel: true = Moșul sună (cere telefonul; apelul pornește din linkul primit pe e-mail). video: true = faci tu videoclipul și îl trimiți pe e-mail.
  // inclus: opțiuni din `extra` care vin în preț. „separat” se calculează singur din prețurile reale de mai jos.
  // Prețurile trebuie să fie la fel ca în server/app.py (PRODUSE și EXTRA).
  // vechi: prețul de dinainte, afișat tăiat. Pune-l DOAR dacă produsul chiar s-a vândut la el în ultimele 30 de zile (legea).
  // Din 04.12: „pret” = prețul încasat, redus cu 40% doar azi, pentru toți; „vechi” = prețul de listă, afișat tăiat cu badge roșu −40%.
  // Cardul răzuit (cadou.js) doar arată −40% (e deja în preț). La fel în server/app.py (PRODUSE, EXTRA, LISTA).
  produse: [
    {
      id: "apel", nume: "Apelul Moșului", sub: "Telefonul sună, Moșul vorbește", pret: 49.99, vechi: 83.32, apel: true, video: false, inclus: [],
      img: "assets/p-apel.jpg", eticheta: "≈5 minute · sună când apeși", live: true,
      puncte: ["Copilul vorbește, Moșul îi răspunde", "Îi știe numele, laudele și dorința", "Tu primești pe e-mail ce și-a dorit"],
    },
    {
      id: "amintire", nume: "Pachetul Amintire", sub: "Apel + înregistrare + scrisoare + diplomă", pret: 59.99, vechi: 99.99, apel: true, video: false, inclus: ["mp3", "scrisoare"],
      img: "assets/clipa.jpg", eticheta: "recomandat", recomandat: true,
      diploma: true,
      puncte: ["Apelul Moșului, când vrei tu", "Toată convorbirea în MP3, de păstrat", "Scrisoarea Moșului, de pus sub brad", "Diploma de copil cuminte, cu numele lui"],
    },
    {
      // Nu mai apare pe site (din 03.12): videoclipul se ia ca adaos la apel (extra „video”) sau în Pachetul Magic.
      // Rămâne aici pentru prețul videoclipului (calculul „separat”) și pentru linkurile vechi.
      id: "video", nume: "Videoclip", sub: "Îi spune pe nume", pret: 29.99, vechi: 49.98, apel: false, video: true, inclus: [], ascuns: true,
      img: "assets/p-video.jpg", eticheta: "~1 minut · gata în 24 de ore",
      puncte: ["Moșul îl strigă pe nume și îl laudă", "Îi dă un sfat blând și îi urează Crăciun fericit", "Vine pe e-mail, îl trimiți și bunicilor"],
    },
    {
      id: "magic", nume: "Pachetul Magic", sub: "Videoclip + apel + tot restul", pret: 79.99, vechi: 133.32, apel: true, video: true, inclus: ["mp3", "scrisoare"],
      img: "assets/p-magic.jpg", eticheta: "cel mai complet",
      diploma: true,
      puncte: ["Videoclipul pe numele lui, de păstrat", "Apelul Moșului, când vrei tu", "Convorbirea în MP3 și scrisoarea Moșului", "Diploma de copil cuminte, cu numele lui"],
    },
  ],

  // Un cadou care ar veni la ORICE comandă (apare pe toate cardurile). Gol: diploma vine doar în pachetele cu `diploma: true`.
  bonus: "",

  // Opțiuni la comandă. „doarApel” = apar doar la produsele cu apel; „doarCopil” = nu apar la surpriza pentru un adult.
  // Cele incluse într-un produs nu mai apar separat.
  extra: [
    { id: "mp3", icon: "🎙️", nume: "Păstrează convorbirea (MP3)", scurt: "înregistrarea convorbirii", desc: "Peste ani o să vrei să-i auzi din nou vocea de acum. Vine pe e-mail imediat după apel.", pret: 9.99, doarApel: true },
    { id: "scrisoare", icon: "💌", nume: "Scrisoarea Moșului", scurt: "scrisoarea Moșului", desc: "O scrisoare pe numele lui, cu laudele lui, de printat și pus sub brad.", pret: 9.99, doarCopil: true },
    { id: "video", icon: "🎬", nume: "Și videoclipul pe numele lui", scurt: "videoclipul", desc: "Un minut în care Moșul îl strigă pe nume și îl laudă. Vine pe e-mail în cel mult 24 de ore.", pret: 29.99, doarApel: true, video: true },
    { id: "copil2", icon: "👫", nume: "Încă un copil", desc: "Moșul le vorbește amândurora, pe nume.", pret: 14.99, cereNume: true },
  ],

  // Unde ajunge comanda. Cât timp e gol, site-ul rulează în mod de test:
  // formularul merge până la capăt, dar nu trimite nimic și nu încasează.
  orderEndpoint: "/api/order", // pe același domeniu: Render trimite /api/* la server (reguli Rewrite), fără CORS
  orderEndpointLocal: "http://localhost:8787/api/order", // folosit DOAR când site-ul e deschis pe localhost (test de pe laptop)
  paymentLink: "", // pagina de plată deschisă după trimiterea comenzii
};
