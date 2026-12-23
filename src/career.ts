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
