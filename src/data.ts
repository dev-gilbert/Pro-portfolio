/**
 * Single source of truth for the portfolio's content.
 * Edit text here; components read from these exports.
 */

export const site = {
  name: "Gilbert Muhire",
  role: "Software Engineer",
  url: "https://gilbertmuhire.zebracode.app",
  email: "muhiregilbert27@gmail.com",
  github: "https://github.com/dev-gilbert",
  githubUser: "dev-gilbert",
  linkedin: "https://linkedin.com/in/gilbert-muhire",
  location: "Kigali, Rwanda",
  status: "Open to new roles",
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
  description: string;
  tags: string[];
  className: string;
  visual: "search" | "compliance" | "cloud" | "footprint";
  link: string;
};

export const projects: Project[] = [
  {
    slug: "ihute",
    number: "01",
    name: "IHUTE",
    role: "Product engineer",
    problem: "People shop by searching and asking, but most marketplaces force them to browse endless categories. Local sellers are hard to find.",
    approach: "Built the experience around search first: type or speak what you need, surface nearby sellers, and keep ordering and payment in the same flow.",
    highlights: ["Search-first discovery instead of category browsing", "Nearby-seller results for local shopping", "Integrated payments and ordering flow"],
    type: "Search-led commerce",
    year: "2026",
    description: "A marketplace built around how people actually shop: search, speak, discover nearby sellers, and order.",
    tags: ["React", "TypeScript", "Commerce", "Payments"],
    className: "ihute",
    visual: "search",
    link: "https://github.com/dev-gilbert",
  },
  {
    slug: "compliance-os",
    number: "02",
    name: "Compliance OS",
    role: "Full-stack engineer",
    problem: "Growing businesses lose track of regulatory obligations, deadlines and the evidence that proves they were met.",
    approach: "Designed a workflow-first system: obligations become tasks with owners and due dates, and evidence attaches directly to each requirement.",
    highlights: ["Obligation tracking with clear status", "Evidence organised per requirement", "Security-conscious API and data model"],
    type: "Business compliance platform",
    year: "2026",
    description: "A workflow-first system that helps growing businesses track obligations, organize evidence, and stay ready.",
    tags: ["FastAPI", "React", "PostgreSQL", "Security"],
    className: "compliance",
    visual: "compliance",
    link: "https://github.com/dev-gilbert/compliance-os",
  },
  {
    slug: "cloudguard",
    number: "03",
    name: "CloudGuard",
    role: "Backend and infrastructure engineer",
    problem: "Small teams run real infrastructure but lack the visibility large companies get from dedicated platform teams.",
    approach: "Built a control center that checks server posture, monitors risk signals, and presents them in plain language with clear next steps.",
    highlights: ["Single view of infrastructure health", "Risk monitoring and review flags", "Automation-friendly for DevOps workflows"],
    type: "Infrastructure security",
    year: "2026",
    description: "A control center for small teams to understand server posture, monitor risks, and manage infrastructure.",
    tags: ["Python", "Go", "Redis", "DevOps"],
    className: "cloudguard",
    visual: "cloud",
    link: "https://github.com/dev-gilbert",
  },
  {
    slug: "digfootprint",
    number: "04",
    name: "DigFootPrint",
    role: "Full-stack engineer",
    problem: "Digital exposure is scattered across the internet, which makes it hard to see what is public about a person or organisation.",
    approach: "Explored a security-intelligence concept that gathers external signals and makes them easy to investigate and understand.",
    highlights: ["Exposure scan concept and data model", "Investigation-friendly presentation", "Security and data-handling first"],
    type: "Security intelligence",
    year: "2026",
    description: "A security intelligence concept focused on making digital exposure easier to investigate and understand.",
    tags: ["Next.js", "FastAPI", "Security", "Data"],
    className: "digfootprint",
    visual: "footprint",
    link: "https://github.com/dev-gilbert",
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
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript"] },
  { group: "Backend", items: ["Node.js", "FastAPI", "API integrations"] },
  { group: "Frontend", items: ["React", "Next.js"] },
  { group: "Data", items: ["PostgreSQL", "Redis"] },
  { group: "Infrastructure", items: ["Docker", "Linux", "AWS", "CI/CD", "Observability", "Infrastructure"] },
];

export const skillCount = stack.reduce((n, g) => n + g.items.length, 0);

export const experience = [
  {
    date: "JUN 2023 — NOW",
    place: "KIGALI, RWANDA",
    title: "Software Engineer",
    company: "Algorithm Inc. Ltd / Ishyiga Software",
    body: "Building and improving business software used in day-to-day operations, including POS and ERP workflows, payment integrations, e-commerce experiences, reporting APIs and production infrastructure.",
    tags: ["Product engineering", "Payments", "Cloud & DevOps"],
  },
];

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
