import { createContext, Fragment, useContext, useEffect, useState, type ReactNode } from "react";

/**
 * English / Kinyarwanda / French for the page's interface and main sections.
 * Case studies, notes, experience entries and the CV stay in English.
 * Rich text: "\n" = line break, *text* = italic accent.
 */
export type Lang = "en" | "rw" | "fr";
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: "en", label: "EN", name: "English" },
  { id: "rw", label: "RW", name: "Ikinyarwanda" },
  { id: "fr", label: "FR", name: "Français" },
];

type QA = { q: string; a: string };
type Item = { title: string; body: string };
type Dict = {
  nav: { work: string; services: string; about: string; experience: string; stack: string; notes: string; talk: string; faq: string; contact: string };
  status: string;
  nightOwl: string;
  forYou: string;
  hero: { eyebrow: string; line1: string; line2: string; working: string; intro: string; work: string; resume: string; scroll: string; explore: string };
  work: { eyebrow: string; title: string; aside: string; footer: string; more: string; github: string; archive: string };
  services: { eyebrow: string; title: string; aside: string; items: Item[] };
  about: { eyebrow: string; title: string; lead: string; copy: (y: number) => string; years: string; products: string; tech: string; facts: Item[] };
  experience: { eyebrow: string; title: string; education: string; certifications: string; englishNote: string };
  process: { eyebrow: string; title: string; steps: Item[] };
  stack: { eyebrow: string; title: string; aside: string };
  oss: { title: string; aside: string };
  notes: { eyebrow: string; title: string; aside: string; read: string; english: string };
  kind: { eyebrow: string; title: string; aside: string; english: string };
  faq: { eyebrow: string; title: string; items: QA[] };
  contact: { eyebrow: string; open: string; title: string; text: string; cv: string; book: string; copy: string };
  form: { name: string; email: string; message: string; send: string; sending: string; again: string; sent: string };
  footer: { tagline: string; top: string };
};

const en: Dict = {
  nav: { work: "Work", services: "Services", about: "About", experience: "Experience", stack: "Stack", notes: "Notes", talk: "Let’s talk", faq: "FAQ", contact: "Contact" },
  status: "Open to new roles",
  nightOwl: "Hello, night owl",
  forYou: "for you",
  hero: {
    eyebrow: "GILBERT MUHIRE · SOFTWARE ENGINEER · BUILDER · SYSTEMS THINKER", line1: "HELLO,", line2: "WORLD", working: "WORKING EVERYWHERE",
    intro: "I’m Gilbert Muhire, a software engineer in Kigali turning complex problems into useful products, dependable systems, and thoughtful digital experiences.",
    work: "See my work", resume: "Résumé", scroll: "SCROLL TO EXPLORE ↓", explore: "Explore selected work",
  },
  work: { eyebrow: "SELECTED WORK / 2024—26", title: "Ideas into *impact.*", aside: "A few things I’m building.\nMore than pixels, built for people.", footer: "BUILT WITH CURIOSITY AND A HEALTHY RESPECT FOR EDGE CASES.", more: "Everything\nI’ve *built.*", github: "MORE ON GITHUB", archive: "FULL ARCHIVE" },
  services: {
    eyebrow: "WHAT I DO", title: "Where I add\n*the most value.*", aside: "From the database to the deploy pipeline.\nOne engineer who sees the whole system.",
    items: [
      { title: "Backend & APIs", body: "Services, REST APIs and data models that are fast, secure and easy for other teams to build on." },
      { title: "Full-stack products", body: "End-to-end features, from the database to the interface people actually click on." },
      { title: "Payments & commerce", body: "Checkout, payment integrations, POS and ERP workflows that keep money and stock in sync." },
      { title: "Cloud & DevOps", body: "Infrastructure, deployment pipelines and monitoring so the product keeps working after launch." },
    ],
  },
  about: {
    eyebrow: "A LITTLE ABOUT ME", title: "I care about the *whole system.*",
    lead: "Not just shipping code. Understanding the problem, designing the right solution, and making sure it keeps working long after launch.",
    copy: (y) => `I’m a software engineer with ${y}+ years building, integrating, deploying and supporting systems across fintech, payments, e-commerce, ERP and POS. My work moves between backend services, APIs, databases, cloud infrastructure and the user experience that ties everything together, from first requirements to production support. I hold a BSc in Software Engineering (AUCA) and an Advanced Diploma in IT (IPRC Kigali).`,
    years: "YEARS SHIPPING", products: "PRODUCTS BUILT", tech: "TECHNOLOGIES",
    facts: [
      { title: "Product-minded", body: "Start with the real problem. Build what matters." },
      { title: "Infrastructure-aware", body: "Reliable systems are part of the product." },
      { title: "Always learning", body: "Curious about the next layer of the stack." },
    ],
  },
  experience: { eyebrow: "WHERE I’VE BEEN", title: "Work in\n*the real world.*", education: "Education", certifications: "Certifications", englishNote: "" },
  process: {
    eyebrow: "HOW I WORK", title: "Simple process.\n*Serious results.*",
    steps: [
      { title: "Understand", body: "Talk to the people with the problem. Write down what success looks like before writing code." },
      { title: "Design", body: "Sketch the data model, the API and the flow. Pick boring, proven tools where they fit." },
      { title: "Build", body: "Ship in small, reviewable slices with tests where they matter and a working demo early." },
      { title: "Operate", body: "Deploy, monitor and iterate. A product isn’t done at launch — that’s where it starts." },
    ],
  },
  stack: { eyebrow: "TOOLS OF THE TRADE", title: "Good tools.\n*Better questions.*", aside: "I choose technology to fit the problem, not the other way around." },
  oss: { title: "Recently *shipped.*", aside: "Pulled live from GitHub.\nWhat I’ve been pushing lately." },
  kind: { eyebrow: "KIND WORDS", title: "What people *say.*", aside: "From teammates at ZEBRACODE, Ishyiga\nand partners at BK TechHouse.", english: "" },
  notes: { eyebrow: "NOTES / FROM THE FIELD", title: "Problems I’ve *solved.*", aside: "Payments, compliance and commerce\nin Rwanda, written down.", read: "read", english: "" },
  faq: {
    eyebrow: "GOOD TO KNOW", title: "Questions,\n*answered.*",
    items: [
      { q: "Are you available for new work?", a: "Yes — I’m open to select full-time roles, contracts and collaborations, especially in backend, payments, infrastructure and product engineering." },
      { q: "Do you work remotely?", a: "Yes. I’m based in Kigali, Rwanda (CAT, UTC+2) and work with teams everywhere — Kigali time overlaps well with Europe and part of the US working day." },
      { q: "What kind of projects fit best?", a: "Products where the backend, the data and the user experience all matter: commerce and payments, business tools, compliance and security, and infrastructure for small teams." },
      { q: "What’s the best way to reach you?", a: "Use the form below or email me directly. A short note about the problem, timeline and team is plenty to start." },
    ],
  },
  contact: { eyebrow: "HAVE A GOOD PROBLEM?", open: "OPEN TO COLLABORATION ↗", title: "Let’s make\n*something matter.*", text: "Interested in engineering, infrastructure, or products that solve real problems? I’d like to hear about it.", cv: "Download CV", book: "Book a 15-min call", copy: "Email address copied" },
  form: { name: "NAME", email: "EMAIL", message: "MESSAGE", send: "SEND MESSAGE", sending: "SENDING", again: "Send another", sent: "Message sent. I’ll get back to you soon." },
  footer: { tagline: "DESIGNED WITH INTENTION. BUILT WITH CODE.", top: "BACK TO TOP" },
};

const rw: Dict = {
  nav: { work: "Imishinga", services: "Serivisi", about: "Ibyanjye", experience: "Uburambe", stack: "Ikoranabuhanga", notes: "Inyandiko", talk: "Tuvugane", faq: "Ibibazo", contact: "Twandikire" },
  status: "Niteguye akazi gashya",
  nightOwl: "Hello, night owl", // TODO: Kinyarwanda wording
  forYou: "iwawe",
  hero: {
    eyebrow: "MUHIRE GILBERT · INJENIYERI WA POROGARAMU · UWUBAKA · UTEKEREZA KURI SISITEMU", line1: "MURAHO,", line2: "ISI", working: "NKORANA N’ABO AHO BARI HOSE",
    intro: "Ndi Muhire Gilbert, injeniyeri wa porogaramu uhindura ibibazo bikomeye mo ibicuruzwa by’ingirakamaro, sisitemu zizewe n’ubunararibonye bwa digitale bwatekerejweho neza.",
    work: "Reba ibyo nakoze", resume: "CV", scroll: "MANUKA UREBE ↓", explore: "Reba imishinga yatoranyijwe",
  },
  work: { eyebrow: "IMISHINGA YATORANYIJWE / 2024—26", title: "Ibitekerezo bivamo *impinduka.*", aside: "Bimwe mu byo ndimo kubaka.\nBirenze amashusho, byubakiwe abantu.", footer: "BYUBATSWE MU MATSIKO NO KWITA KU TUNTU DUTO.", more: "Ibyo nubatse\n*byose.*", github: "IBINDI KURI GITHUB", archive: "IBYO NUBATSE BYOSE" },
  services: {
    eyebrow: "IBYO NKORA", title: "Aho ntanga\n*umusaruro kurusha.*", aside: "Kuva kuri database kugeza ku gushyira porogaramu ku murongo.\nInjeniyeri umwe ubona sisitemu yose.",
    items: [
      { title: "Backend na API", body: "Serivisi, REST API n’imiterere y’amakuru byihuta, bifite umutekano kandi byoroshye ku yandi makipe kubyubakiraho." },
      { title: "Ibicuruzwa bya full-stack", body: "Ibiranga porogaramu byuzuye, kuva kuri database kugeza ku gice abantu bakoresha." },
      { title: "Kwishyura n’ubucuruzi", body: "Kwishyura kuri interineti, guhuza uburyo bwo kwishyura, POS na ERP bituma amafaranga n’ububiko bihuza." },
      { title: "Cloud na DevOps", body: "Ibikorwa remezo, gushyira porogaramu ku murongo no kuzikurikirana kugira ngo zikomeze gukora nyuma yo gutangizwa." },
    ],
  },
  about: {
    eyebrow: "BIKE KU BYANJYE", title: "Nita kuri *sisitemu yose.*",
    lead: "Si ugutanga kode gusa. Ni ugusobanukirwa ikibazo, gutegura igisubizo gikwiye, no kureba ko gikomeza gukora igihe kirekire nyuma yo gutangizwa.",
    copy: (y) => `Ndi injeniyeri wa porogaramu ufite uburambe bw’imyaka ${y}+ mu kubaka, guhuza, gushyira ku murongo no gukurikirana sisitemu mu by’imari, kwishyura, ubucuruzi bwo kuri interineti, ERP na POS. Akazi kanjye gahera kuri serivisi za backend, API, database n’ibikorwa remezo bya cloud kugeza ku bunararibonye bw’ukoresha, kuva ku bikenewe bya mbere kugeza ku gukurikirana porogaramu ziri ku murongo. Mfite impamyabumenyi ya kaminuza (BSc) muri Software Engineering (AUCA) na Advanced Diploma muri IT (IPRC Kigali).`,
    years: "IMYAKA Y’UBURAMBE", products: "IBICURUZWA NUBATSE", tech: "IKORANABUHANGA",
    facts: [
      { title: "Ntekereza ku gicuruzwa", body: "Tangira ku kibazo nyacyo. Ubake ibifite akamaro." },
      { title: "Nita ku bikorwa remezo", body: "Sisitemu zizewe ni igice cy’igicuruzwa." },
      { title: "Nkomeza kwiga", body: "Mfite amatsiko ku cyiciro gikurikiraho cy’ikoranabuhanga." },
    ],
  },
  experience: { eyebrow: "AHO NANYUZE", title: "Akazi\n*mu buzima nyabwo.*", education: "Amashuri", certifications: "Impamyabushobozi", englishNote: "Ibisobanuro by’akazi biri mu Cyongereza." },
  process: {
    eyebrow: "UKO NKORA", title: "Inzira yoroshye.\n*Umusaruro ufatika.*",
    steps: [
      { title: "Gusobanukirwa", body: "Kuganira n’abafite ikibazo. Kwandika icyo gutsinda bisobanuye mbere yo kwandika kode." },
      { title: "Gutegura", body: "Gushushanya imiterere y’amakuru, API n’uko ibintu bigenda. Guhitamo ibikoresho byizewe kandi byageragejwe." },
      { title: "Kubaka", body: "Gutanga ibice bito byoroshye gusuzuma, hamwe n’igerageza aho rikenewe, no kwerekana ikintu gikora hakiri kare." },
      { title: "Gukurikirana", body: "Gushyira ku murongo, gukurikirana no kunoza. Igicuruzwa ntikirangira gitangijwe — ni ho gitangirira." },
    ],
  },
  stack: { eyebrow: "IBIKORESHO BY’AKAZI", title: "Ibikoresho byiza.\n*Ibibazo byiza kurushaho.*", aside: "Mpitamo ikoranabuhanga rijyanye n’ikibazo, si ikibazo kijyanye n’ikoranabuhanga." },
  oss: { title: "Ibyo natanze *vuba.*", aside: "Bivuye kuri GitHub ako kanya.\nIbyo maze iminsi nshyiraho." },
  kind: { eyebrow: "AMAGAMBO MEZA", title: "Icyo abantu *bavuga.*", aside: "Bagenzi banjye bo muri ZEBRACODE, Ishyiga\nn’abafatanyabikorwa bo muri BK TechHouse.", english: "Ubuhamya buri mu Cyongereza." },
  notes: { eyebrow: "INYANDIKO / BIVUYE MU KAZI", title: "Ibibazo *nakemuye.*", aside: "Kwishyura, kubahiriza amategeko n’ubucuruzi\nmu Rwanda, byanditswe.", read: "gusoma", english: "Inyandiko ziri mu Cyongereza." },
  faq: {
    eyebrow: "BYIZA KUMENYA", title: "Ibibazo\n*n’ibisubizo.*",
    items: [
      { q: "Uraboneka ku kazi gashya?", a: "Yego — niteguye imyanya y’akazi ka buri munsi, amasezerano n’ubufatanye byatoranyijwe, cyane cyane muri backend, kwishyura, ibikorwa remezo na product engineering." },
      { q: "Ukora uri kure?", a: "Yego. Mba i Kigali, mu Rwanda (CAT, UTC+2) kandi nkorana n’amakipe aho ari hose — isaha y’i Kigali ihura neza n’u Burayi n’igice cy’amasaha y’akazi muri Amerika." },
      { q: "Ni iyihe mishinga ikubereye?", a: "Ibicuruzwa aho backend, amakuru n’ubunararibonye bw’ukoresha byose bifite akamaro: ubucuruzi no kwishyura, ibikoresho by’ubucuruzi, kubahiriza amategeko n’umutekano, n’ibikorwa remezo by’amakipe mato." },
      { q: "Ni gute nakubona byoroshye?", a: "Koresha ifishi iri hasi cyangwa unyandikire kuri imeyili. Ubutumwa bugufi ku kibazo, igihe n’ikipe birahagije ngo dutangire." },
    ],
  },
  contact: { eyebrow: "UFITE IKIBAZO CYIZA?", open: "NITEGUYE GUFATANYA ↗", title: "Reka twubake\n*ikintu gifite akamaro.*", text: "Ushishikajwe n’ubuhanga, ibikorwa remezo cyangwa ibicuruzwa bikemura ibibazo nyabyo? Nifuza kubyumva.", cv: "Kuramo CV", book: "Fata gahunda y’iminota 15", copy: "Imeyili yakoporowe" },
  form: { name: "IZINA", email: "IMEYILI", message: "UBUTUMWA", send: "OHEREZA UBUTUMWA", sending: "BIROHEREZWA", again: "Ohereza ubundi", sent: "Ubutumwa bwoherejwe. Ndagusubiza vuba." },
  footer: { tagline: "BYATEKEREJWE NEZA. BYUBATSWE NA KODE.", top: "SUBIRA HEJURU" },
};

const fr: Dict = {
  nav: { work: "Projets", services: "Services", about: "À propos", experience: "Parcours", stack: "Stack", notes: "Notes", talk: "Parlons-en", faq: "FAQ", contact: "Contact" },
  status: "Ouvert à de nouveaux postes",
  nightOwl: "Salut, oiseau de nuit",
  forYou: "chez vous",
  hero: {
    eyebrow: "GILBERT MUHIRE · INGÉNIEUR LOGICIEL · BÂTISSEUR · PENSÉE SYSTÈME", line1: "BONJOUR,", line2: "LE MONDE", working: "EN REMOTE, PARTOUT",
    intro: "Je suis Gilbert Muhire, ingénieur logiciel à Kigali : je transforme des problèmes complexes en produits utiles, en systèmes fiables et en expériences numériques soignées.",
    work: "Voir mes projets", resume: "CV", scroll: "DÉFILEZ POUR EXPLORER ↓", explore: "Voir les projets",
  },
  work: { eyebrow: "PROJETS CHOISIS / 2024—26", title: "Des idées qui ont de *l’impact.*", aside: "Quelques projets en cours.\nPlus que des pixels, pensés pour les gens.", footer: "CONSTRUIT AVEC CURIOSITÉ ET UN SAIN RESPECT DES CAS LIMITES.", more: "Tout ce que\nj’ai *construit.*", github: "PLUS SUR GITHUB", archive: "TOUTES LES RÉALISATIONS" },
  services: {
    eyebrow: "CE QUE JE FAIS", title: "Là où j’apporte\n*le plus de valeur.*", aside: "De la base de données au déploiement.\nUn ingénieur qui voit tout le système.",
    items: [
      { title: "Backend et API", body: "Services, API REST et modèles de données rapides, sécurisés et faciles à intégrer pour les autres équipes." },
      { title: "Produits full-stack", body: "Des fonctionnalités de bout en bout, de la base de données à l’interface que les gens utilisent vraiment." },
      { title: "Paiements et commerce", body: "Paiement en ligne, intégrations de paiement, POS et ERP qui gardent l’argent et le stock synchronisés." },
      { title: "Cloud et DevOps", body: "Infrastructure, pipelines de déploiement et supervision pour que le produit fonctionne longtemps après le lancement." },
    ],
  },
  about: {
    eyebrow: "UN PEU SUR MOI", title: "Je pense au *système entier.*",
    lead: "Pas seulement livrer du code : comprendre le problème, concevoir la bonne solution et m’assurer qu’elle fonctionne longtemps après le lancement.",
    copy: (y) => `Ingénieur logiciel avec ${y}+ ans d’expérience à concevoir, intégrer, déployer et maintenir des systèmes dans la fintech, les paiements, l’e-commerce, l’ERP et le POS. Je travaille des services backend, API et bases de données jusqu’à l’infrastructure cloud et l’expérience utilisateur, des premiers besoins jusqu’au support en production. Je suis titulaire d’une licence en génie logiciel (AUCA) et d’un diplôme avancé en informatique (IPRC Kigali).`,
    years: "ANS D’EXPÉRIENCE", products: "PRODUITS CRÉÉS", tech: "TECHNOLOGIES",
    facts: [
      { title: "Orienté produit", body: "Partir du vrai problème. Construire ce qui compte." },
      { title: "Attentif à l’infrastructure", body: "Des systèmes fiables font partie du produit." },
      { title: "Toujours en apprentissage", body: "Curieux de la prochaine couche de la stack." },
    ],
  },
  experience: { eyebrow: "MON PARCOURS", title: "Du travail\n*sur le terrain.*", education: "Formation", certifications: "Certifications", englishNote: "Le détail des postes est en anglais." },
  process: {
    eyebrow: "MA MÉTHODE", title: "Une méthode simple.\n*Des résultats sérieux.*",
    steps: [
      { title: "Comprendre", body: "Parler aux personnes qui vivent le problème. Définir le succès avant d’écrire du code." },
      { title: "Concevoir", body: "Esquisser le modèle de données, l’API et le parcours. Choisir des outils éprouvés quand ils conviennent." },
      { title: "Construire", body: "Livrer par petites étapes faciles à relire, tester là où c’est important et montrer une démo tôt." },
      { title: "Exploiter", body: "Déployer, surveiller et itérer. Un produit n’est pas fini au lancement : c’est là qu’il commence." },
    ],
  },
  stack: { eyebrow: "LES OUTILS DU MÉTIER", title: "De bons outils.\n*De meilleures questions.*", aside: "Je choisis la technologie en fonction du problème, pas l’inverse." },
  oss: { title: "Livré *récemment.*", aside: "En direct de GitHub.\nCe que j’ai publié dernièrement." },
  kind: { eyebrow: "ILS EN PARLENT", title: "Ce qu’ils *disent.*", aside: "Des collègues de ZEBRACODE et d’Ishyiga\net des partenaires de BK TechHouse.", english: "Les témoignages sont en anglais." },
  notes: { eyebrow: "NOTES / DU TERRAIN", title: "Problèmes *résolus.*", aside: "Paiements, conformité et commerce\nau Rwanda, par écrit.", read: "de lecture", english: "Les notes sont en anglais." },
  faq: {
    eyebrow: "BON À SAVOIR", title: "Vos questions,\n*mes réponses.*",
    items: [
      { q: "Êtes-vous disponible ?", a: "Oui — je suis ouvert à des postes à temps plein, des missions et des collaborations choisies, surtout en backend, paiements, infrastructure et product engineering." },
      { q: "Travaillez-vous à distance ?", a: "Oui. Je suis basé à Kigali, au Rwanda (CAT, UTC+2) et je travaille avec des équipes partout — l’heure de Kigali s’accorde bien avec l’Europe et une partie de la journée américaine." },
      { q: "Quels projets vous conviennent le mieux ?", a: "Des produits où le backend, les données et l’expérience utilisateur comptent tous : commerce et paiements, outils métier, conformité et sécurité, infrastructure pour petites équipes." },
      { q: "Comment vous contacter ?", a: "Utilisez le formulaire ci-dessous ou écrivez-moi directement. Quelques lignes sur le problème, le délai et l’équipe suffisent pour commencer." },
    ],
  },
  contact: { eyebrow: "UN BEAU PROBLÈME À RÉSOUDRE ?", open: "OUVERT À LA COLLABORATION ↗", title: "Créons ensemble\n*quelque chose qui compte.*", text: "Ingénierie, infrastructure ou produits qui résolvent de vrais problèmes ? J’aimerais en entendre parler.", cv: "Télécharger le CV", book: "Réserver un appel de 15 min", copy: "Adresse e-mail copiée" },
  form: { name: "NOM", email: "E-MAIL", message: "MESSAGE", send: "ENVOYER", sending: "ENVOI…", again: "Envoyer un autre message", sent: "Message envoyé. Je vous réponds bientôt." },
  footer: { tagline: "CONÇU AVEC INTENTION. CONSTRUIT EN CODE.", top: "RETOUR EN HAUT" },
};

const DICTS: Record<Lang, Dict> = { en, rw, fr };
const KEY = "lang";
const initial = (): Lang => {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "rw" || q === "fr") return q;
    const s = localStorage.getItem(KEY);
    if (s === "en" || s === "rw" || s === "fr") return s;
    const nav = (navigator.language || "en").slice(0, 2);
    if (nav === "rw" || nav === "fr") return nav;
  } catch { /* ignore */ }
  return "en";
};

const Ctx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({ lang: "en", t: en, setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem(KEY, l); } catch { /* ignore */ } };
  useEffect(() => { document.documentElement.lang = lang === "rw" ? "rw" : lang; }, [lang]);
  return <Ctx.Provider value={{ lang, t: DICTS[lang], setLang }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

/** Renders "\n" as line breaks and *text* as the italic accent. */
export function Rich({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(/(\*[^*]+\*)/).map((part, pi) =>
            part.startsWith("*") && part.endsWith("*") ? <i key={pi}>{part.slice(1, -1)}</i> : <Fragment key={pi}>{part}</Fragment>)}
        </Fragment>
      ))}
    </>
  );
}
