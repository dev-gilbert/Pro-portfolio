/**
 * Career content: extra case studies, the engineering ecosystem, the timeline and Recruiter Mode.
 * Facts come from the CV (resume/cv.html), the product READMEs and dates Gilbert supplied.
 * Edit freely; everything on the site reads from here.
 */
import { certifications, education, experience, projects, site, type Project } from "./data";

/* ───────────────────────── Case studies beyond the three featured projects ───────────────────────── */

const ALGORITHM = "Algorithm Inc. Ltd / Ishyiga Software";
const EMPLOYER_NOTE = "Work done as an employee of Algorithm Inc. Ltd. Internal code, customer data and architecture details stay private; this page covers my role and outcomes only.";

export const moreProjects: Project[] = [
  {
    slug: "ishyiga",
    kind: "professional",
    employer: ALGORITHM,
    number: "04",
    name: "Ishyiga POS/ERP",
    role: "Software Engineer",
    type: "Enterprise ERP / POS",
    year: "2023 — now",
    status: "In production",
    description: "Point-of-sale and ERP platforms that businesses in Rwanda run their daily sales, stock and reporting on.",
    problem: "Businesses rely on Ishyiga every trading day, so the platform has to stay up through peak transaction periods while sales, stock, payments and reporting stay correct.",
    approach: "I build backend services, APIs, database workflows and integrations; deploy and run the infrastructure across DigitalOcean, AWS and OVH; own CI/CD and production support; work directly with customers to reproduce and fix issues; and review code and mentor interns.",
    highlights: [
      "Platforms serving 600+ daily active users",
      "99.9% uptime maintained through peak transaction periods",
      "Infrastructure across DigitalOcean, AWS and OVH with CI/CD and monitoring",
      "Code review and mentoring for interns and junior contributors",
    ],
    tags: ["Python", "FastAPI", "TypeScript", "Node.js", "React", "PostgreSQL", "Redis", "Linux", "CI/CD"],
    className: "ishyiga",
    visual: "system",
    link: "",
    linkLabel: "",
    note: EMPLOYER_NOTE,
  },
  {
    slug: "urubutopay",
    kind: "professional",
    employer: ALGORITHM,
    number: "05",
    name: "UrubutoPay integration",
    role: "Software Engineer",
    type: "Payment integration",
    year: "2025 — 2026",
    status: "Live",
    description: "Live digital payments inside Ishyiga ERP/POS, alongside cash.",
    problem: "Businesses using Ishyiga needed to take digital payments at the point of sale without giving up the cash flow they already used every day.",
    approach: "I integrated UrubutoPay into Ishyiga ERP/POS environments, so payments are processed live inside the same sale flow, while manual cash transactions keep working exactly as before.",
    highlights: [
      "Live digital payment processing for businesses on Ishyiga",
      "Cash transactions supported side by side, with no change for cashiers who still take cash",
      "Part of my wider payment and e-commerce work: orders, payment integration and backend services",
    ],
    tags: ["Payments", "API integration", "ERP / POS", "Backend"],
    className: "urubutopay",
    visual: "system",
    link: "",
    linkLabel: "",
    note: EMPLOYER_NOTE,
  },
  {
    slug: "rra-integration",
    kind: "professional",
    employer: ALGORITHM,
    number: "06",
    name: "RRA tax reporting integration",
    role: "Software Engineer",
    type: "Tax reporting integration",
    year: "2025 — 2026",
    status: "Live",
    description: "Integrations between Ishyiga and Rwanda Revenue Authority services for reliable tax reporting.",
    problem: "Sales recorded in a POS/ERP have to reach the Rwanda Revenue Authority correctly. When reporting breaks, the business using the software is the one exposed.",
    approach: "I worked on Ishyiga's integrations with RRA services and APIs to improve the tax reporting workflows, and investigated and resolved reporting issues that were affecting customers, often working with them directly to reproduce the problem.",
    highlights: [
      "Improved tax reporting workflows between Ishyiga and RRA services",
      "Resolved reporting issues affecting customers in production",
      "Worked directly with customers to diagnose and explain fixes",
    ],
    tags: ["Tax reporting", "API integration", "Production support"],
    className: "rra",
    visual: "system",
    link: "",
    linkLabel: "",
    note: EMPLOYER_NOTE,
  },
  {
    slug: "compliance-os",
    kind: "independent",
    number: "07",
    name: "Compliance OS",
    role: "Founder & engineer",
    type: "Regulatory technology",
    year: "2026",
    status: "Foundation stage · private repository",
    description: "A company-centred compliance orchestration platform for Rwanda, designed to expand across East Africa: enter the company once and keep its compliance picture up to date.",
    problem: "A growing company's obligations and evidence are spread across tax, company registration, social security, sector regulators, accountants, email, drives and spreadsheets. Each system digitises one obligation; nothing shows the whole picture.",
    approach: "Compliance OS is the orchestration layer above those systems: a company identity, a compliance graph, a rules and evidence engine and a workflow engine. Regulations are versioned data, every conclusion keeps its source and rule version, and AI only classifies and explains: deterministic rules decide compliance state.",
    highlights: [
      "Answers what applies, what proves it, who must act and what blocks readiness",
      "‘Not verified’ kept distinct from ‘non-compliant’, with provenance on every conclusion",
      "Strict tenant isolation and role-based permissions for companies, accountants and auditors",
      "FastAPI and async SQLAlchemy API with Alembic migrations, React web app, shared rule and contract packages",
    ],
    tags: ["FastAPI", "SQLAlchemy", "PostgreSQL", "React", "TypeScript", "Docker"],
    className: "compliance",
    visual: "system",
    link: "",
    linkLabel: "",
  },
  {
    slug: "medhub",
    kind: "independent",
    number: "08",
    name: "MedHub",
    role: "Founder & architect",
    type: "Healthcare",
    year: "2026",
    status: "Product discovery & architecture",
    description: "A Rwanda-first, multi-tenant hospital information management system for hospitals, clinics, health centres and dispensaries.",
    problem: "Healthcare facilities of every size need patient records, scheduling, clinical workflows, pharmacy, billing and reporting that protect patient data and fit how care is delivered in Rwanda.",
    approach: "I wrote the product requirements, system architecture, data model, module specifications, security and compliance plan, API and integration plan, and a phased roadmap. The design is a modular monolith with strict tenant isolation, clinician-controlled decisions and FHIR-based interoperability.",
    highlights: [
      "Patient data integrity, confidentiality and availability as non-negotiable requirements",
      "Clinical records corrected by traceable amendments, never silent overwrites",
      "Planned stack: React + TypeScript, Java + Spring Boot, PostgreSQL, OpenID Connect with MFA",
      "Phased roadmap from platform foundation to an outpatient MVP and beyond",
    ],
    tags: ["System design", "Java", "Spring Boot", "PostgreSQL", "FHIR", "React"],
    className: "medhub",
    visual: "system",
    link: "https://github.com/dev-gilbert/MedHub",
    linkLabel: "VIEW ON GITHUB",
  },
];

/** Every case study that has a page at /work/<slug>. The Work gallery shows only `projects`. */
export const caseStudies: Project[] = [...projects, ...moreProjects];

/* ───────────────────────── Engineering ecosystem ───────────────────────── */

export type EcoKind = NonNullable<Project["kind"]>;
export const ECO_KINDS: { kind: EcoKind; label: string; hint: string }[] = [
  { kind: "professional", label: "Professional", hint: "Built as an employee" },
  { kind: "cofounded", label: "Co-founded", hint: "My companies" },
  { kind: "independent", label: "Independent", hint: "My own products" },
];

/** Tiles in the ecosystem, in display order. `icon` names a lucide icon (see Ecosystem.tsx). */
export const ecosystem: { slug: string; label: string; icon: string }[] = [
  { slug: "ishyiga", label: "Enterprise ERP/POS", icon: "store" },
  { slug: "urubutopay", label: "Payment integration", icon: "wallet" },
  { slug: "rra-integration", label: "Tax reporting", icon: "receipt" },
  { slug: "zebracode", label: "Technology studio", icon: "code" },
  { slug: "swiftmarket", label: "Commerce", icon: "cart" },
  { slug: "cloudguard", label: "Cloud security", icon: "cloud" },
  { slug: "compliance-os", label: "Regulatory technology", icon: "building" },
  { slug: "medhub", label: "Healthcare", icon: "heart" },
];

/* ───────────────────────── Timeline ───────────────────────── */

export type MilestoneKind = "education" | "employment" | "integration" | "certification" | "launch" | "cofounding" | "milestone";
export const MILESTONE_KINDS: { kind: MilestoneKind; label: string }[] = [
  { kind: "employment", label: "Employment" },
  { kind: "cofounding", label: "Co-founding" },
  { kind: "launch", label: "Launches" },
  { kind: "integration", label: "Integrations" },
  { kind: "milestone", label: "Engineering" },
  { kind: "certification", label: "Certifications" },
  { kind: "education", label: "Education" },
];

export type Milestone = {
  /** Sort key: YYYY-MM ("00" when only the year is known). */
  when: string;
  date: string;
  kind: MilestoneKind;
  title: string;
  org: string;
  summary: string;
  achievements?: string[];
  /** Supporting evidence: a case study (slug), a live site or a repository. */
  evidence?: { label: string; href?: string; caseStudy?: string }[];
};

export const timeline: Milestone[] = [
  { when: "2026-12", date: "Dec 2026", kind: "milestone", title: "MedHub architecture baseline", org: "Independent", summary: "Requirements, architecture, data model and roadmap for a Rwanda-first hospital information system.",
    achievements: ["Ten design documents from product requirements to testing and deployment", "Security and compliance plan built around patient data integrity"],
    evidence: [{ label: "Case study", caseStudy: "medhub" }, { label: "Repository", href: "https://github.com/dev-gilbert/MedHub" }] },
  { when: "2026-11", date: "Nov 2026", kind: "education", title: "BSc in Software Engineering", org: "Adventist University of Central Africa (AUCA)", summary: "Bachelor's degree in Software Engineering, Kigali." },
  { when: "2026-10", date: "Oct 2026", kind: "milestone", title: "Compliance OS foundation", org: "Independent", summary: "Architecture, domain contracts and a runnable API and web foundation for a compliance orchestration platform.",
    achievements: ["FastAPI + async SQLAlchemy API with migrations and tests", "Rules and contracts as shared packages; versioned regulations as data"],
    evidence: [{ label: "Case study", caseStudy: "compliance-os" }] },
  { when: "2026-00", date: "2026", kind: "cofounding", title: "Co-founded ZebraCode", org: "ZebraCode · Kigali", summary: "Co-founded a technology studio with Muheto Hodal and Hakizimana Pascal: web, mobile, custom software, design and training.",
    achievements: ["13 services delivered by one team", "ZEBRACODE Academy with practical courses", "Six-step delivery process from discovery to support"],
    evidence: [{ label: "Case study", caseStudy: "zebracode" }, { label: "zebracode.app", href: "https://zebracode.app" }] },
  { when: "2026-00", date: "2026", kind: "launch", title: "zebracode.app and the Academy go live", org: "ZebraCode", summary: "Public website in four languages with the studio's services, work and Academy courses.",
    evidence: [{ label: "zebracode.app", href: "https://zebracode.app" }] },
  { when: "2026-00", date: "2026", kind: "cofounding", title: "Co-founded SwiftMarket", org: "SwiftMarket", summary: "A commerce platform for African merchants: storefront, WhatsApp ordering, Mobile Money, inventory and delivery in one dashboard.",
    achievements: ["Payments around MTN Mobile Money and Airtel Money with webhook reconciliation", "Mobile-first storefront targeting under 2.5 s on 3G", "In development ahead of the Rwanda pilot"],
    evidence: [{ label: "Case study", caseStudy: "swiftmarket" }, { label: "swiftmarket.app", href: "https://www.swiftmarket.app" }] },
  { when: "2026-00", date: "2026", kind: "milestone", title: "CloudGuard Africa", org: "Independent", summary: "Multi-tenant platform for monitoring and securing cloud and server infrastructure.",
    achievements: ["Tenant isolation, RBAC, MFA and audit trails", "Server agents for posture monitoring and alerts"],
    evidence: [{ label: "Case study", caseStudy: "cloudguard" }] },
  { when: "2026-00", date: "2026", kind: "certification", title: "UI/UX Design", org: "Solvit Africa", summary: "Certification in user interface and user experience design." },
  { when: "2026-00", date: "2026", kind: "employment", title: "Digital Strategy / IT & Customer Support", org: "TimTom Aviation", summary: "Airline ticketing and customer service operations, supported with digital tools.",
    achievements: ["Ticket processing, customer communication and sales outreach", "Used digital tools to improve workflow and service delivery"] },
  { when: "2025-00", date: "2025 — 2026", kind: "integration", title: "UrubutoPay in Ishyiga ERP/POS", org: "Algorithm Inc.", summary: "Live digital payments in the sale flow, alongside cash.",
    achievements: ["Live digital payment processing for businesses", "Cash transactions unchanged"],
    evidence: [{ label: "Case study", caseStudy: "urubutopay" }] },
  { when: "2025-00", date: "2025 — 2026", kind: "integration", title: "Rwanda Revenue Authority integration", org: "Algorithm Inc.", summary: "Integrations with RRA services and APIs for reliable tax reporting.",
    achievements: ["Improved tax reporting workflows", "Resolved reporting issues affecting customers"],
    evidence: [{ label: "Case study", caseStudy: "rra-integration" }] },
  { when: "2023-06", date: "Jun 2023 — now", kind: "employment", title: "Software Engineer", org: ALGORITHM, summary: "Build, integrate and run production systems for ERP, POS, payments and e-commerce.",
    achievements: ["Ishyiga platforms serving 600+ daily active users at 99.9% uptime through peak periods", "Infrastructure across DigitalOcean, AWS and OVH; CI/CD and production support", "Code review and mentoring of interns"],
    evidence: [{ label: "Case study", caseStudy: "ishyiga" }] },
  { when: "2023-05", date: "May 2023", kind: "education", title: "Advanced Diploma in Information Technology", org: "IPRC Kigali", summary: "Advanced diploma in IT." },
  { when: "2023-00", date: "2023", kind: "certification", title: "DevOps Advanced Certification", org: "DTP", summary: "Advanced DevOps: CI/CD, containers and deployment automation." },
  { when: "2023-00", date: "2023", kind: "certification", title: "Cisco CyberOps Associate", org: "Cisco", summary: "Security operations: monitoring, analysis and incident response." },
  { when: "2021-00", date: "2021 — 2022", kind: "employment", title: "IT Support / IT Operations", org: "Innovative Isiine", summary: "Microsoft 365, Windows, accounts, devices, networking and cloud services.",
    achievements: ["Documentation and user training", "Scripting to automate repetitive IT processes"] },
  { when: "2018-00", date: "2018", kind: "education", title: "Computer Science", org: "APEKI Tumba Technical Secondary School", summary: "Secondary school, computer science option." },
];

/* ───────────────────────── Recruiter Mode ───────────────────────── */

export const recruiter = {
  headline: "Software Engineer · Backend, payments & infrastructure",
  summary: (years: number) =>
    `Software engineer in Kigali, Rwanda with ${years}+ years of experience building, integrating, deploying and supporting production systems across payments, e-commerce, ERP and POS. Backend-focused (Python, FastAPI, Node.js, PostgreSQL) with full-stack (React, Next.js) and cloud/DevOps (Docker, Linux, AWS, CI/CD) experience. Co-founder of ZebraCode and SwiftMarket.`,
  relocation: "Open to relocation worldwide · remote or on-site",
  competencies: [
    "Backend services & REST APIs",
    "Payment & tax-reporting integrations",
    "ERP / POS & e-commerce systems",
    "PostgreSQL, MySQL & Redis",
    "Cloud & DevOps: Docker, Linux, AWS, CI/CD",
    "Full-stack: React, Next.js, TypeScript",
    "Production support & reliability",
    "Security: RBAC, MFA, audit trails",
    "Code review & mentoring",
  ],
  achievements: [
    "Kept Ishyiga POS/ERP platforms at 99.9% uptime through peak periods for 600+ daily active users.",
    "Integrated UrubutoPay into Ishyiga ERP/POS for live digital payments alongside cash.",
    "Improved tax reporting through Rwanda Revenue Authority integrations and resolved customer-facing reporting issues.",
    "Run production infrastructure across DigitalOcean, AWS and OVH with CI/CD and monitoring.",
    "Co-founded ZebraCode (13 services, an Academy) and SwiftMarket (commerce for African merchants).",
    `Built ${site.productsBuilt}+ products, from multi-tenant SaaS to payment and compliance platforms.`,
  ],
  employment: experience,
  education,
  certifications,
};

/* ───────────────────────── Credentials ───────────────────────── */

/**
 * `verifyUrl`: the issuer's public verification page (Credly badge, certificate check page…).
 * A "Verify" link appears next to a credential only when this is filled in.
 */
export const credentials: { name: string; issuer: string; year: string; verifyUrl?: string }[] = [
  { name: "DevOps Advanced Certification", issuer: "DTP", year: "2023", verifyUrl: "" },
  { name: "Cisco CyberOps Associate", issuer: "Cisco", year: "2023", verifyUrl: "" },
  { name: "UI/UX Design", issuer: "Solvit Africa", year: "2026", verifyUrl: "" },
];

/* ───────────────────────── Job match ───────────────────────── */

/**
 * Skills the job-match checker recognises in a job description.
 * `have: true` only where the portfolio shows real use (`evidence` = case-study slugs or "job").
 * `have: false` entries are common requirements that aren't on this profile; they show as gaps, honestly.
 */
export type Skill = { label: string; aliases: string[]; have: boolean; evidence?: string[]; note?: string };
// Aliases are deliberately specific: plain English words ("rest", "monitoring", "integration",
// "customer", "security") appear in every job ad and would produce false matches.
export const skills: Skill[] = [
  // Languages
  { label: "Python", aliases: ["python"], have: true, evidence: ["ishyiga", "compliance-os", "cloudguard"] },
  { label: "TypeScript", aliases: ["typescript"], have: true, evidence: ["ishyiga", "compliance-os"] },
  { label: "JavaScript", aliases: ["javascript", "es6"], have: true, evidence: ["ishyiga"] },
  { label: "Java", aliases: ["java"], have: true, evidence: ["medhub"], note: "Planned stack for MedHub" },
  { label: "Go", aliases: ["golang"], have: true, evidence: ["cloudguard"], note: "CloudGuard server agents" },
  { label: "C++", aliases: ["c++", "cpp"], have: true },
  { label: "Rust", aliases: ["rust programming", "rust developer", "rust engineer", "in rust", "rust,", "rust and"], have: true },
  { label: "SQL", aliases: ["sql"], have: true, evidence: ["ishyiga"] },
  { label: "PHP", aliases: ["php", "laravel"], have: false },
  { label: "C#/.NET", aliases: ["c#", ".net", "dotnet", "asp.net"], have: false },
  { label: "Kotlin / Swift", aliases: ["kotlin", "swiftui", "swift developer", "swift programming"], have: false },
  { label: "Ruby", aliases: ["ruby on rails", "ruby"], have: false },
  // Backend
  { label: "FastAPI", aliases: ["fastapi"], have: true, evidence: ["ishyiga", "compliance-os", "cloudguard"] },
  { label: "Node.js", aliases: ["node.js", "nodejs", "express.js", "expressjs"], have: true, evidence: ["ishyiga"] },
  { label: "REST APIs", aliases: ["rest api", "rest apis", "restful", "web api", "apis", "api design", "api development"], have: true, evidence: ["ishyiga", "urubutopay", "rra-integration"] },
  { label: "API integrations", aliases: ["api integration", "third-party api", "third party api", "webhook", "webhooks", "payment integration", "system integration"], have: true, evidence: ["urubutopay", "rra-integration", "swiftmarket"] },
  { label: "Celery / background jobs", aliases: ["celery", "background jobs", "task queue", "job queue"], have: true, evidence: ["cloudguard"] },
  { label: "SQLAlchemy", aliases: ["sqlalchemy", "alembic"], have: true, evidence: ["compliance-os"] },
  { label: "Spring Boot", aliases: ["spring boot", "spring framework"], have: true, evidence: ["medhub"], note: "Planned stack for MedHub" },
  { label: "Django / Flask", aliases: ["django", "flask"], have: false },
  { label: "GraphQL", aliases: ["graphql"], have: false },
  { label: "Microservices", aliases: ["microservices", "microservice"], have: false },
  { label: "Kafka / RabbitMQ", aliases: ["kafka", "rabbitmq", "message broker"], have: false },
  // Frontend
  { label: "React", aliases: ["react", "react.js", "reactjs"], have: true, evidence: ["ishyiga", "compliance-os"] },
  { label: "Next.js", aliases: ["next.js", "nextjs"], have: true, evidence: ["cloudguard"] },
  { label: "HTML & CSS", aliases: ["html", "css", "tailwind"], have: true },
  { label: "UI/UX design", aliases: ["ui/ux", "ux design", "ui design", "user experience design", "figma"], have: true, note: "Solvit Africa certification" },
  { label: "Vue / Angular", aliases: ["vue", "vue.js", "angular"], have: false },
  { label: "Mobile (React Native / Flutter)", aliases: ["react native", "flutter", "ios development", "android development", "mobile app development"], have: false },
  // Data
  { label: "PostgreSQL", aliases: ["postgresql", "postgres"], have: true, evidence: ["ishyiga", "compliance-os", "cloudguard"] },
  { label: "MySQL", aliases: ["mysql", "mariadb"], have: true, evidence: ["ishyiga"] },
  { label: "Redis", aliases: ["redis"], have: true, evidence: ["ishyiga", "cloudguard"] },
  { label: "PostGIS", aliases: ["postgis"], have: true },
  { label: "MongoDB / NoSQL", aliases: ["mongodb", "nosql", "dynamodb"], have: false },
  { label: "Data engineering", aliases: ["apache spark", "pyspark", "airflow", "data pipeline", "data pipelines", "etl"], have: false },
  // Cloud & DevOps
  { label: "AWS", aliases: ["aws", "amazon web services", "ec2"], have: true, evidence: ["ishyiga"] },
  { label: "DigitalOcean / OVH", aliases: ["digitalocean", "ovh"], have: true, evidence: ["ishyiga"] },
  { label: "Linux", aliases: ["linux", "ubuntu", "bash scripting"], have: true, evidence: ["ishyiga"] },
  { label: "Docker", aliases: ["docker", "containerization", "containerisation"], have: true, evidence: ["compliance-os"] },
  { label: "CI/CD", aliases: ["ci/cd", "cicd", "github actions", "gitlab ci", "continuous integration", "continuous deployment"], have: true, evidence: ["ishyiga"] },
  { label: "Git", aliases: ["git", "github", "gitlab", "version control"], have: true },
  { label: "Monitoring & reliability", aliases: ["observability", "alerting", "on-call", "on call rotation", "uptime", "sre", "site reliability", "production support", "application monitoring", "system monitoring"], have: true, evidence: ["ishyiga", "cloudguard"] },
  { label: "Kubernetes", aliases: ["kubernetes", "k8s", "helm"], have: false },
  { label: "Terraform / IaC", aliases: ["terraform", "infrastructure as code", "pulumi", "ansible"], have: false },
  { label: "Azure", aliases: ["azure"], have: false },
  { label: "Google Cloud", aliases: ["gcp", "google cloud"], have: false },
  // Security
  { label: "Auth, RBAC & MFA", aliases: ["authentication", "rbac", "role-based access", "mfa", "multi-factor", "oauth", "openid connect", "sso"], have: true, evidence: ["cloudguard", "compliance-os"] },
  { label: "Security operations", aliases: ["cybersecurity", "cyber security", "security operations", "soc analyst", "incident response", "infosec", "appsec"], have: true, evidence: ["cloudguard"], note: "Cisco CyberOps Associate" },
  { label: "Multi-tenant SaaS", aliases: ["multi-tenant", "multitenant", "saas"], have: true, evidence: ["cloudguard", "compliance-os"] },
  // Domains
  { label: "Payments & fintech", aliases: ["payments", "payment gateway", "payment systems", "fintech", "mobile money", "momo", "checkout"], have: true, evidence: ["urubutopay", "swiftmarket"] },
  { label: "E-commerce", aliases: ["e-commerce", "ecommerce", "online store"], have: true, evidence: ["swiftmarket"] },
  { label: "ERP / POS", aliases: ["erp", "point of sale", "point-of-sale", "pos system", "pos systems"], have: true, evidence: ["ishyiga"] },
  { label: "Tax & compliance software", aliases: ["tax reporting", "e-invoicing", "regtech", "regulatory technology", "compliance software", "ebm"], have: true, evidence: ["rra-integration", "compliance-os"] },
  { label: "Health software / FHIR", aliases: ["fhir", "hl7", "ehr", "emr", "healthtech", "health tech", "hospital information system"], have: true, evidence: ["medhub"], note: "MedHub architecture (in design)" },
  { label: "AI / LLM products", aliases: ["llm", "llms", "large language model", "generative ai", "genai", "openai", "machine learning"], have: true, evidence: ["swiftmarket", "compliance-os"], note: "AI assistant features; not an ML researcher" },
  // Ways of working & general tools
  { label: "Code review & mentoring", aliases: ["code review", "code reviews", "mentoring engineers", "mentor junior", "mentoring junior"], have: true, evidence: ["ishyiga"] },
  { label: "System design", aliases: ["system design", "distributed systems", "software architecture", "scalable systems"], have: true, evidence: ["compliance-os", "medhub", "cloudguard"] },
  { label: "Microsoft 365 / Office", aliases: ["microsoft office", "microsoft 365", "office 365", "ms office"], have: true, note: "IT support at Innovative Isiine" },
];

/* ───────────────────────── Architecture diagrams ───────────────────────── */

/**
 * Simplified diagrams for case studies. Columns run left to right; `row` places a box in its column.
 * Employer work stays at a public level: no internal service names, hosts or data.
 */
export type ArchNode = { id: string; label: string; sub?: string; col: number; row: number; tone?: "user" | "core" | "data" | "ext" };
export type Arch = { caption: string; nodes: ArchNode[]; edges: [string, string, string?][] };

export const architecture: Record<string, Arch> = {
  ishyiga: {
    caption: "Public-level view of the platform I help build and run. Internal details stay private.",
    nodes: [
      { id: "pos", label: "POS terminals", sub: "cashiers, shops", col: 0, row: 0, tone: "user" },
      { id: "office", label: "Back office", sub: "stock, reports", col: 0, row: 1, tone: "user" },
      { id: "app", label: "Ishyiga services", sub: "APIs · sales · stock", col: 1, row: 0.5, tone: "core" },
      { id: "db", label: "Databases", sub: "PostgreSQL · Redis", col: 2, row: 0, tone: "data" },
      { id: "infra", label: "Cloud", sub: "DigitalOcean · AWS · OVH", col: 2, row: 1, tone: "ext" },
      { id: "ci", label: "CI/CD & monitoring", sub: "deploys, alerts, 99.9%", col: 3, row: 0.5, tone: "ext" },
    ],
    edges: [["pos", "app", "sales"], ["office", "app"], ["app", "db"], ["app", "infra", "runs on"], ["ci", "infra", "deploys"], ["ci", "db"]],
  },
  urubutopay: {
    caption: "How a digital payment fits the existing sale flow, simplified. Cash keeps working as before.",
    nodes: [
      { id: "cashier", label: "Cashier", sub: "rings up a sale", col: 0, row: 0.5, tone: "user" },
      { id: "sale", label: "Ishyiga sale flow", sub: "ERP / POS", col: 1, row: 0.5, tone: "core" },
      { id: "cash", label: "Cash", sub: "recorded as before", col: 2, row: 0, tone: "core" },
      { id: "pay", label: "UrubutoPay", sub: "live digital payment", col: 2, row: 1, tone: "ext" },
      { id: "done", label: "Sale completed", sub: "stock & reports update", col: 3, row: 0.5, tone: "data" },
    ],
    edges: [["cashier", "sale"], ["sale", "cash", "cash"], ["sale", "pay", "digital"], ["pay", "done", "status"], ["cash", "done"]],
  },
  "rra-integration": {
    caption: "Where the tax reporting integration sits, simplified.",
    nodes: [
      { id: "sales", label: "Sales in Ishyiga", sub: "POS / ERP", col: 0, row: 0.5, tone: "user" },
      { id: "report", label: "Tax reporting workflow", sub: "built & improved", col: 1, row: 0.5, tone: "core" },
      { id: "rra", label: "RRA services", sub: "Rwanda Revenue Authority APIs", col: 2, row: 0, tone: "ext" },
      { id: "support", label: "Customer support loop", sub: "reproduce, fix, explain", col: 2, row: 1, tone: "user" },
    ],
    edges: [["sales", "report"], ["report", "rra", "reports"], ["support", "report", "fixes"]],
  },
  swiftmarket: {
    caption: "SwiftMarket's main flows, from shopper to doorstep.",
    nodes: [
      { id: "store", label: "Storefront", sub: "mobile-first, 3G", col: 0, row: 0, tone: "user" },
      { id: "wa", label: "WhatsApp", sub: "browse & order in chat", col: 0, row: 1, tone: "user" },
      { id: "core", label: "SwiftMarket platform", sub: "orders · inventory · customers", col: 1, row: 0.5, tone: "core" },
      { id: "pay", label: "Payments", sub: "MTN MoMo · Airtel · cards · PayPal", col: 2, row: 0, tone: "ext" },
      { id: "ai", label: "AI assistant", sub: "answers from store data", col: 2, row: 1, tone: "core" },
      { id: "dash", label: "Merchant dashboard", sub: "stock, orders, reports", col: 3, row: 0, tone: "user" },
      { id: "deliv", label: "Delivery", sub: "riders · proof of delivery", col: 3, row: 1, tone: "user" },
    ],
    edges: [["store", "core"], ["wa", "core"], ["core", "pay", "reconcile"], ["core", "ai"], ["core", "dash"], ["core", "deliv", "assign"]],
  },
  cloudguard: {
    caption: "CloudGuard's architecture: web app, API, workers and server agents.",
    nodes: [
      { id: "web", label: "Web app", sub: "Next.js", col: 0, row: 0, tone: "user" },
      { id: "agent", label: "Server agents", sub: "Go · posture checks", col: 0, row: 1, tone: "ext" },
      { id: "api", label: "API", sub: "FastAPI · RBAC · MFA", col: 1, row: 0.5, tone: "core" },
      { id: "db", label: "PostgreSQL", sub: "tenants · audit log", col: 2, row: 0, tone: "data" },
      { id: "work", label: "Workers", sub: "Celery · Redis", col: 2, row: 1, tone: "core" },
      { id: "alert", label: "Alerts", sub: "risks & changes", col: 3, row: 1, tone: "user" },
    ],
    edges: [["web", "api"], ["agent", "api", "reports"], ["api", "db"], ["api", "work", "jobs"], ["work", "alert"]],
  },
  "compliance-os": {
    caption: "Compliance OS layers. Deterministic rules decide; AI only classifies and explains.",
    nodes: [
      { id: "web", label: "Web app", sub: "React · TypeScript", col: 0, row: 0.5, tone: "user" },
      { id: "api", label: "API", sub: "FastAPI · async SQLAlchemy", col: 1, row: 0.5, tone: "core" },
      { id: "graph", label: "Company & compliance graph", sub: "identity, obligations", col: 2, row: 0, tone: "core" },
      { id: "rules", label: "Rules & evidence engine", sub: "versioned regulations", col: 2, row: 1, tone: "core" },
      { id: "flow", label: "Workflow engine", sub: "who acts, what blocks", col: 3, row: 0, tone: "core" },
      { id: "db", label: "PostgreSQL", sub: "provenance on every conclusion", col: 3, row: 1, tone: "data" },
    ],
    edges: [["web", "api"], ["api", "graph"], ["api", "rules"], ["graph", "flow"], ["rules", "db"], ["graph", "db"]],
  },
  medhub: {
    caption: "Planned architecture (in design): a modular monolith with strict tenant isolation.",
    nodes: [
      { id: "web", label: "Web app", sub: "React · TypeScript", col: 0, row: 0.5, tone: "user" },
      { id: "auth", label: "Identity", sub: "OpenID Connect · MFA", col: 1, row: 0, tone: "ext" },
      { id: "core", label: "Modular monolith", sub: "Java · Spring Boot", col: 1, row: 1, tone: "core" },
      { id: "mods", label: "Modules", sub: "patients · scheduling · clinical · pharmacy · billing", col: 2, row: 1, tone: "core" },
      { id: "db", label: "PostgreSQL", sub: "per-tenant isolation", col: 3, row: 1, tone: "data" },
      { id: "fhir", label: "FHIR interop", sub: "other health systems", col: 3, row: 0, tone: "ext" },
    ],
    edges: [["web", "auth"], ["web", "core"], ["core", "mods"], ["mods", "db"], ["mods", "fhir"]],
  },
};
