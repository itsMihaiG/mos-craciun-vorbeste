// Setările site-ului. Schimbă aici prețuri, date de contact și legăturile de plată.
// Prețurile trebuie să fie la fel ca în server/app.py (PRET_VIDEO, PRET_APEL, PRET_MAGIC): acolo se încasează.
window.CONFIG = {
  brand: "Moș Crăciun Vorbește",
  email: "mos.craciun.vorbeste@gmail.com", // adresa de contact din subsol, ex. "salut@domeniu.ro"
  facebook: "", // linkul paginii de Facebook, pentru caseta „Scrieți-ne pe Facebook”

  // MACHETĂ. Cât timp e true, site-ul arată date de EXEMPLU (nota Google, numărul de
  // apeluri, recenziile, contorul) și o etichetă „Machetă” în colț.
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
  demoAudio: "assets/apel-demo.mp3",

  // Produsele, în ordinea de pe site (după preț): apelul în stânga, videoclipul la mijloc, pachetul în dreapta.
  // apel: true = Moșul sună (cere telefonul; apelul pornește din linkul primit pe e-mail). video: true = faci tu videoclipul și îl trimiți pe e-mail.
  // inclus: opțiuni din `extra` care vin în preț. „separat” se calculează singur din prețurile reale de mai jos.
  produse: [
    {
      id: "apel", nume: "Apelul Moșului", sub: "Telefonul sună, Moșul vorbește", pret: 29.99, apel: true, video: false, inclus: [],
      img: "assets/p-apel.jpg", eticheta: "≈5 minute · sună când apeși", live: true,
      puncte: ["Copilul vorbește, Moșul îi răspunde", "Îi știe numele, laudele și dorința", "Tu primești pe e-mail ce și-a dorit"],
    },
    {
      id: "video", nume: "Videoclip", sub: "Îi spune pe nume", pret: 49.99, apel: false, video: true, inclus: [],
      img: "assets/p-video.jpg", eticheta: "~1 minut · gata în 24 de ore",
      puncte: ["Moșul îl strigă pe nume și îl laudă", "Îi dă un sfat blând și îi urează Crăciun fericit", "Vine pe e-mail, îl trimiți și bunicilor"],
    },
    {
      id: "magic", nume: "Pachetul Magic", sub: "Videoclip + apel + înregistrare", pret: 64.99, apel: true, video: true, inclus: ["mp3"],
      img: "assets/p-magic.jpg", eticheta: "cea mai bună ofertă", recomandat: true,
      puncte: ["Videoclipul pe numele lui, de păstrat", "Apelul Moșului, când vrei tu", "Plus toată convorbirea în MP3", "Completezi datele o singură dată"],
    },
  ],

  // Opțiuni la comandă. „doarApel” = apar doar la produsele cu apel. Cele incluse într-un produs nu mai apar separat.
  extra: [
    { id: "mp3", icon: "🎙️", nume: "Vreau înregistrarea apelului", desc: "Toată convorbirea în format MP3, pe e-mail, ca amintire.", pret: 9.99, doarApel: true },
    { id: "copil2", icon: "👫", nume: "Încă un copil", desc: "Moșul le vorbește amândurora.", pret: 14.99, cereNume: true },
  ],

  // Unde ajunge comanda. Cât timp e gol, site-ul rulează în mod de test:
  // formularul merge până la capăt, dar nu trimite nimic și nu încasează.
  orderEndpoint: "https://mos-craciun-api.onrender.com/api/order", // ex. "https://mos-craciun-api.onrender.com/api/order" (server/): creează plata Stripe și programează apelul
  orderEndpointLocal: "http://localhost:8787/api/order", // folosit DOAR când site-ul e deschis pe localhost (test de pe laptop)
  paymentLink: "", // pagina de plată deschisă după trimiterea comenzii
};
