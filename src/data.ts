/**
 * Single source of truth for the portfolio's content.
 * Edit text here; components read from these exports.
 */

/** Tab title of the home page (keep in sync with <title> in index.html). */
export const HOME_TITLE = "Gilbert Muhire (Muhire Gilbert) — Software Engineer in Kigali, Rwanda";

export const site = {
  name: "Gilbert Muhire",
  role: "Software Engineer",
  url: "https://gilbertmuhire.zebracode.app",
  email: "muhiregilbert27@gmail.com",
  /** Same number as on the CV. Shown in Recruiter Mode. */
  phone: "+250 780 125 242",
  github: "https://github.com/dev-gilbert",
  githubUser: "dev-gilbert",
  linkedin: "https://linkedin.com/in/gilbert-muhire",
  location: "Kigali, Rwanda",
  status: "Open to new roles",
  cv: "/Gilbert-Muhire-CV.pdf",
  /** Experience is counted in calendar years from here: 2026 → 4+, 2027 → 5+ (Kigali time). */
  careerStartYear: 2022,
  productsBuilt: 10,
  /** Your Cal.com (or similar) booking link, e.g. "https://cal.com/gilbert-muhire/15min". Empty = button hidden. */
  booking: "https://cal.com/muhire-gilbert-qh8fch/15min",
  bookingLong: "https://cal.com/muhire-gilbert-qh8fch/30min",
};

/** Current year in Kigali, so the count flips at midnight on 1 January Rwanda time. */
export const kigaliYear = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Africa/Kigali", year: "numeric" }).format(new Date()));

/** "4" in 2026, "5" in 2027, and so on. Shown as "4+". */
export const yearsOfExperience = () => kigaliYear() - site.careerStartYear;

/**
 * The CV PDF for the current experience count. Pre-built copies live in public/cv/
 * (Gilbert-Muhire-CV-4.pdf, -5.pdf, ...); the newest one is used once the list runs out.
 */
export const CV_YEARS = [4, 5, 6, 7, 8, 9];
export const cvUrl = () => {
  const y = Math.min(Math.max(yearsOfExperience(), CV_YEARS[0]), CV_YEARS[CV_YEARS.length - 1]);
  return `/cv/Gilbert-Muhire-CV-${y}.pdf`;
};

export type Project = {
  slug: string;
  number: string;
  name: string;
  role: string;
  problem: string;
  approach: string;
  highlights: string[];
  type: string;
  year: string;
  status?: string;
  description: string;
  tags: string[];
  className: string;
  visual: "studio" | "commerce" | "cloud" | "system";
  /** Empty when there is no public link (e.g. client or employer systems). */
  link: string;
  linkLabel: string;
  /** Professional = paid work for an employer; cofounded / independent = my own products. */
  kind?: "professional" | "cofounded" | "independent";
  /** For professional work: who it was for. */
  employer?: string;
  /** Shown on case studies of employer systems: what can and can't be shared. */
  note?: string;
  team?: { name: string; role: string }[];
  /** Real footage captured from the live site by .github/workflows/capture.yml (files in public/work/<slug>/). */
  media?: { dir: string; domain: string; video: string; poster: string; mobile: string; shots: { file: string; label: string }[] };
};

const footage = (slug: string, domain: string, labels: string[]) => ({
  dir: `/work/${slug}/`, domain, video: "tour.mp4", poster: "hero.jpg", mobile: "mobile.jpg",
  shots: ["hero.jpg", "s1.jpg", "s2.jpg", "s3.jpg", "s4.jpg"].map((file, i) => ({ file, label: labels[i] })),
});

export const projects: Project[] = [
  {
    slug: "zebracode",
    kind: "cofounded",
    number: "01",
    name: "ZebraCode",
    role: "Co-founder & software developer",
    problem: "Businesses in Rwanda and beyond need websites, apps and software they can rely on, and people need practical ways to build digital skills, adopt AI and reach opportunities abroad. Usually that means juggling several different providers.",
    approach: "ZebraCode brings it together as one Kigali-based team: thirteen services from web, mobile and custom software to UI/UX, digital marketing, AI training and study-abroad support, plus an Academy with six practical courses and its own flagship product, SwiftMarket.",
    highlights: ["13 services delivered by one team", "ZEBRACODE Academy with 6 courses in development, design, marketing and AI", "Six-step process from discovery to launch and long-term support"],
    type: "Digital products & technology studio",
    year: "2026",
    status: "Live",
    description: "A Kigali technology studio that designs and builds websites, apps and software, and helps people grow digital skills, adopt AI and reach opportunities abroad.",
    tags: ["Web & mobile", "Software", "UI/UX", "AI training"],
    className: "zebracode",
    visual: "studio",
    link: "https://zebracode.app",
    linkLabel: "VISIT ZEBRACODE.APP",
    media: footage("zebracode", "zebracode.app", ["Home", "Thirteen services, one team", "Six steps from idea to launch", "Products and design concepts", "ZEBRACODE Academy"]),
    team: [
      { name: "Muheto Hodal", role: "System Manager" },
      { name: "Muhire Gilbert", role: "Software Design Engineer" },
      { name: "Hakizimana Pascal", role: "UI/UX Designer" },
    ],
  },
  {
    slug: "swiftmarket",
    kind: "cofounded",
    number: "02",
    name: "SwiftMarket",
    role: "Co-founder & software developer",
    problem: "Most African merchants already sell online, but across WhatsApp chats, screenshots, manual stock checks, Mobile Money confirmations and phone calls to riders. Orders get lost and there are no central records.",
    approach: "One commerce platform built for how Africa already does business: a mobile-first storefront, ordering through WhatsApp, Mobile Money as a first-class payment rail, real-time inventory, delivery tracking and an AI assistant that works from the store’s own data.",
    highlights: [
      "MTN Mobile Money, Airtel Money, cards and PayPal with automatic reconciliation",
      "WhatsApp commerce: browse, order and get updates without leaving the chat",
      "Delivery zones, rider assignment and proof of delivery (photo, OTP or signature)",
      "Built for low-end Android and 3G: < 2.5s storefront load target",
    ],
    type: "Commerce platform for Africa",
    year: "2026",
    status: "In development · Rwanda pilot",
    description: "The operating system for commerce in Africa: sell online and through WhatsApp, get paid with Mobile Money, and manage inventory, delivery and customers in one place.",
    tags: ["Commerce", "Mobile Money", "WhatsApp", "AI"],
    className: "swiftmarket",
    visual: "commerce",
    link: "https://www.swiftmarket.app",
    linkLabel: "VISIT SWIFTMARKET.APP",
    media: footage("swiftmarket", "swiftmarket.app", ["Home", "WhatsApp commerce", "Payments made for Africa", "Merchant dashboard", "From checkout to doorstep"]),
  },
  {
    slug: "cloudguard",
    kind: "independent",
    number: "03",
    name: "CloudGuard",
    role: "Full-stack & infrastructure engineer",
    problem: "Organisations run real cloud and server infrastructure but lack the visibility and security controls that large companies get from dedicated platform teams.",
    approach: "Designed CloudGuard Africa as a multi-tenant platform for monitoring and managing infrastructure, working across the frontend, backend, authentication, RBAC, monitoring, audit logging, alerts and a server-agent architecture.",
    highlights: [
      "Multi-tenant with tenant isolation and role-based access control",
      "Cookie-based authentication with MFA and full audit trails",
      "Server agents for infrastructure posture monitoring and alerts",
    ],
    type: "Cloud infrastructure & security",
    year: "2026",
    description: "A multi-tenant platform for organisations to monitor server posture, manage cloud infrastructure and stay on top of security risks.",
    tags: ["Next.js", "FastAPI", "PostgreSQL", "Redis", "Celery", "Go"],
    className: "cloudguard",
    visual: "cloud",
    link: "https://github.com/dev-gilbert",
    linkLabel: "VIEW ON GITHUB",
  },
];

export const services = [
  {
    title: "Backend & APIs",
    body: "Services, REST APIs and data models that are fast, secure and easy for other teams to build on.",
    points: ["Python · FastAPI · Node.js", "PostgreSQL & Redis", "Auth, validation, rate limits"],
  },
  {
    title: "Full-stack products",
    body: "End-to-end features, from the database to the interface people actually click on.",
    points: ["React · Next.js · TypeScript", "Dashboards & internal tools", "Accessible, responsive UI"],
  },
  {
    title: "Payments & commerce",
    body: "Checkout, payment integrations, POS and ERP workflows that keep money and stock in sync.",
    points: ["Payment provider integrations", "POS / ERP workflows", "Reporting APIs"],
  },
  {
    title: "Cloud & DevOps",
    body: "Infrastructure, deployment pipelines and monitoring so the product keeps working after launch.",
    points: ["Docker · Linux · AWS", "CI/CD pipelines", "Observability & alerting"],
  },
];

export const process = [
  { title: "Understand", body: "Talk to the people with the problem. Write down what success looks like before writing code." },
  { title: "Design", body: "Sketch the data model, the API and the flow. Pick boring, proven tools where they fit." },
  { title: "Build", body: "Ship in small, reviewable slices with tests where they matter and a working demo early." },
  { title: "Operate", body: "Deploy, monitor and iterate. A product isn’t done at launch — that’s where it starts." },
];

export const stack: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C++", "Rust"] },
  { group: "Backend", items: ["FastAPI", "Node.js", "REST APIs", "API integration", "Authentication", "Celery"] },
  { group: "Frontend", items: ["React", "Next.js", "HTML", "CSS"] },
  { group: "Data", items: ["PostgreSQL", "MySQL", "Redis", "PostGIS", "SQLAlchemy"] },
  { group: "Cloud & DevOps", items: ["AWS", "DigitalOcean", "OVH", "Linux", "Docker", "CI/CD", "Git", "Monitoring"] },
  { group: "Business systems", items: ["ERP", "POS", "E-commerce", "Payment systems", "Tax reporting integration"] },
];

export const skillCount = stack.reduce((n, g) => n + g.items.length, 0);

export const experience = [
  {
    date: "JUN 2023 — NOW",
    place: "KIGALI, RWANDA",
    title: "Software Engineer",
    company: "Algorithm Inc. Ltd / Ishyiga Software",
    body: "Build, integrate and deploy production systems for ERP, POS, payments and e-commerce. Contributed to Ishyiga POS/ERP platforms serving 600+ daily active users at 99.9% uptime through peak transaction periods; integrated UrubutoPay for live digital payments and worked on Rwanda Revenue Authority (RRA) integrations for tax reporting. Run infrastructure across DigitalOcean, AWS and OVH, own CI/CD and production support, review code and mentor interns.",
    tags: ["ERP / POS", "Payments", "RRA integration", "Cloud & DevOps", "Mentoring"],
  },
  {
    date: "2026",
    place: "KIGALI, RWANDA",
    title: "Digital Strategy / IT & Customer Support",
    company: "TimTom Aviation",
    body: "Supported airline ticketing and customer service operations, from ticket processing to customer communication and sales outreach, and used digital tools to improve workflows and service delivery.",
    tags: ["Digital operations", "Customer support"],
  },
  {
    date: "2021 — 2022",
    place: "KIGALI, RWANDA",
    title: "IT Support / IT Operations",
    company: "Innovative Isiine",
    body: "Supported Microsoft 365, Windows, user accounts, devices, networking and cloud services; wrote documentation, trained users and scripted repetitive IT processes.",
    tags: ["Microsoft 365", "Networking", "Automation"],
  },
];

export const education = [
  { title: "BSc in Software Engineering", place: "Adventist University of Central Africa (AUCA)", date: "Nov 2026" },
  { title: "Advanced Diploma in Information Technology", place: "IPRC Kigali", date: "May 2023" },
];

export const certifications = ["DevOps Advanced Certification — DTP (2023)", "Cisco CyberOps Associate — Cisco (2023)", "UI/UX Design — Solvit Africa (2026)"];

export const faq = [
  {
    q: "Are you available for new work?",
    a: "Yes — I’m open to select full-time roles, contracts and collaborations, especially in backend, payments, infrastructure and product engineering.",
  },
  {
    q: "Do you work remotely?",
    a: "Yes. I’m based in Kigali, Rwanda (CAT, UTC+2) and work with teams everywhere — Kigali time overlaps well with Europe and part of the US working day.",
  },
  {
    q: "What kind of projects fit best?",
    a: "Products where the backend, the data and the user experience all matter: commerce and payments, business tools, compliance and security, and infrastructure for small teams.",
  },
  {
    q: "What’s the best way to reach you?",
    a: "Use the form below or email me directly. A short note about the problem, timeline and team is plenty to start.",
  },
];

/**
 * Real quotes only, from people who agreed to be quoted. The section stays hidden while this is empty.
 * Example:
 *   { quote: "Gilbert ...", name: "Muheto Hodal", role: "System Manager", org: "ZebraCode" },
 *   { quote: "...", name: "Name withheld", role: "Colleague", org: "Algorithm Inc." },
 */
export type Testimonial = { quote: string; name: string; role: string; org: string; context: string };
export const testimonials: Testimonial[] = [
  {
    quote: "I worked with Gilbert within the Ishyiga POS and ERP ecosystem, where he contributed to improving how businesses handled digital payments. Before the UrubutoPay integration, payment collection and confirmation involved manual processes. Gilbert's implementation introduced automated payment verification and transaction confirmation, allowing payments made through UrubutoPay to be reflected in the POS/ERP workflow without requiring the same manual collection and confirmation steps. This also made reconciliation easier and improved the overall payment experience for businesses. His contribution demonstrated how well-designed software integrations can solve real operational challenges.",
    name: "Yvan Uwumukiza", role: "Software Developer · POS & ERP", org: "Ishyiga", context: "Algorithm Inc. / Ishyiga Software",
  },
  {
    quote: "I collaborated with Gilbert on the software integration between UrubutoPay and Ishyiga POS/ERP. He demonstrated a hands-on approach to understanding the payment API documentation, implementing the integration and validating transaction flows. Our technical collaboration involved working through integration requirements and ensuring that payment statuses could be properly verified and communicated between the systems. His focus on reliable transaction handling and practical implementation helped deliver a smoother, more automated payment experience for businesses using the platform.",
    name: "Gratien", role: "Software / Technical collaboration", org: "BK TechHouse", context: "UrubutoPay × Ishyiga integration",
  },
  {
    quote: "I had the opportunity to work with Gilbert during the collaboration between BK TechHouse and Algorithm Inc. to bring UrubutoPay into the Ishyiga POS and ERP ecosystem. Throughout this engagement, Gilbert was actively involved in the technical discussions and implementation process, helping bridge the requirements between the two platforms. I appreciated his collaborative approach, responsiveness and willingness to work through challenges to move the integration forward. His contribution helped turn a business partnership into a practical payment solution for businesses.",
    name: "Kevin", role: "Business collaboration · Partnership coordination", org: "BK TechHouse", context: "UrubutoPay × Ishyiga integration",
  },
  {
    quote: "I've had the opportunity to work with Gilbert on projects at ZEBRACODE, where he has demonstrated a strong commitment to software engineering and problem-solving. He approaches challenges with a practical mindset, takes ownership of his responsibilities and works collaboratively to turn ideas and requirements into functional solutions. His ability to understand technical challenges and contribute to building reliable software makes him a valuable teammate.",
    name: "Muheto Hodal", role: "System Manager", org: "ZEBRACODE", context: "ZEBRACODE team",
  },
  {
    quote: "Working with Gilbert has been a valuable experience, particularly in seeing how he translates product ideas and requirements into practical software solutions. He understands the importance of collaboration between design and engineering and is willing to engage in discussions that improve the overall product experience. His technical knowledge, openness to feedback and focus on delivering functional solutions make collaboration productive.",
    name: "Hakizimana Pascal", role: "UI/UX Designer", org: "ZEBRACODE", context: "ZEBRACODE team",
  },
];

/* ───────────────────────── Recently shipped (GitHub) ───────────────────────── */

/**
 * "Recently shipped" is opt-in: a new repo never appears on its own.
 * - Show a repo: add the topic `portfolio` to it on GitHub (repo page → ⚙ next to About → Topics).
 *   Once any repo has the topic, only tagged repos are shown. Until then, the repos listed in
 *   `archive` below are shown.
 * - Hide a repo everywhere on this site (cards and archive): add its name to GH_HIDE, or type
 *   `admin hide <repo>` in the site's terminal (press `) — no redeploy needed. See README.
 */
export const GH_TOPIC = "portfolio";
export const GH_HIDE = ["dev-gilbert", "Pro-portfolio", "My_Portfolio", "portfolio"];

/* ───────────────────────── Now ───────────────────────── */

/** "What I'm doing now". Change the lines and the date whenever it changes. */
export const now = {
  updated: "2026-12-15",
  items: [
    { label: "Building", text: "SwiftMarket, getting the commerce platform ready for its Rwanda pilot: Mobile Money payments, WhatsApp ordering and delivery tracking." },
    { label: "Running", text: "ZebraCode with Muheto Hodal and Hakizimana Pascal: client projects and the ZEBRACODE Academy courses." },
    { label: "At work", text: "Ishyiga POS/ERP at Algorithm Inc.: payments, RRA tax reporting integrations and production infrastructure." },
    { label: "Looking for", text: "My next role in backend, payments, infrastructure or product engineering — remote or in Kigali." },
    // { label: "Learning", text: "…" },
  ],
};

/* ───────────────────────── Archive ───────────────────────── */

export type ArchiveItem = {
  name: string;
  year: string;
  kind: "Product" | "Work" | "Open source";
  /** One line. For repos, leave it out to use the GitHub description or README summary. */
  line?: string;
  tech: string[];
  link?: string;
  /** GitHub repo name under site.githubUser; adds a source link and the live description. */
  repo?: string;
};

/**
 * Everything I've built, newest first. Repos tagged `portfolio` on GitHub that aren't listed
 * here are added automatically at the bottom.
 */
export const archive: ArchiveItem[] = [
  { name: "ZebraCode", year: "2026", kind: "Product", line: "Kigali technology studio: 13 services, a delivery process from discovery to support, and the ZEBRACODE Academy.", tech: ["Web & mobile", "UI/UX", "AI training"], link: "https://zebracode.app" },
  { name: "SwiftMarket", year: "2026", kind: "Product", line: "Commerce platform for Africa: storefront, WhatsApp ordering, Mobile Money, inventory and delivery in one dashboard.", tech: ["Commerce", "Mobile Money", "WhatsApp", "AI"], link: "https://www.swiftmarket.app" },
  { name: "CloudGuard Africa", year: "2026", kind: "Product", line: "Multi-tenant platform for monitoring and securing cloud and server infrastructure.", tech: ["Next.js", "FastAPI", "PostgreSQL", "Redis", "Go"] },
  { name: "MedHub", year: "2026", kind: "Open source", tech: [], repo: "MedHub" },
  { name: "ERP", year: "2026", kind: "Open source", tech: [], repo: "ERP" },
  { name: "Umurava community resilience", year: "2026", kind: "Open source", tech: [], repo: "umurava-community-resilience" },
  { name: "Virtual store commerce", year: "2026", kind: "Open source", tech: ["Python"], repo: "virtual-store-commerce" },
  { name: "Ishyiga POS/ERP", year: "2023–now", kind: "Work", line: "Contributions to POS/ERP platforms used by 600+ people a day, kept at 99.9% uptime through peak trading.", tech: ["ERP / POS", "Python", "PostgreSQL", "Cloud"] },
  { name: "UrubutoPay integration", year: "2023–now", kind: "Work", line: "Live digital payments in Ishyiga ERP/POS, alongside cash.", tech: ["Payments", "APIs"] },
  { name: "RRA tax reporting integration", year: "2023–now", kind: "Work", line: "Integrations with Rwanda Revenue Authority services to make tax reporting reliable.", tech: ["Tax reporting", "APIs"] },
  { name: "Issue reporting", year: "2025", kind: "Open source", tech: ["HTML"], repo: "Issue-Reporting" },
  { name: "Smart file management system", year: "2025", kind: "Open source", tech: ["Java"], repo: "Smart-File-Management-System" },
  { name: "Todo app", year: "2025", kind: "Open source", tech: ["TypeScript"], repo: "Todo-App" },
  { name: "Finance tracker", year: "2024", kind: "Open source", tech: ["TypeScript"], repo: "Finance-Tracker" },
  { name: "VR interview simulation", year: "2024", kind: "Open source", tech: ["TypeScript"], repo: "VR_PROJECT", link: "https://vr-interview-simulation.vercel.app" },
  { name: "Final project", year: "2023", kind: "Open source", tech: ["JavaScript"], repo: "finalProject", link: "https://final-project-gboy21.vercel.app" },
  { name: "Fuel app", year: "2022", kind: "Open source", tech: [], repo: "fuel-app" },
  { name: "Restaurant", year: "2022", kind: "Open source", tech: ["JavaScript"], repo: "Restaurant" },
  { name: "E-commerce", year: "2022", kind: "Open source", tech: ["PHP"], repo: "Ecommerce" },
];

/* ───────────────────────── Working hours ───────────────────────── */

/** Kigali hours when I usually answer messages (24h clock), Monday–Friday plus Saturday morning. */
export const hours = { tz: "Africa/Kigali", start: 8, end: 20, days: [1, 2, 3, 4, 5], saturdayEnd: 13 };

/* ───────────────────────── Night owl ───────────────────────── */

/**
 * Visitors whose own clock is between `from` and `to` (24h, `to` not included) get a
 * "Hello, night owl" greeting. It can wrap past midnight, e.g. from: 22, to: 5.
 * Preview any time with ?nightowl on the URL.
 */
export const nightOwl = { enabled: true, from: 0, to: 4 };
