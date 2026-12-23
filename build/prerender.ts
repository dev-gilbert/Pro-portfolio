/**
 * Build-time pages for search engines and link previews.
 * For every case study and note, writes a real HTML file (/work/<slug>/index.html,
 * /notes/<slug>/index.html) with its own title, description, canonical URL, Open Graph
 * image, structured data and the full text in the page, so Google can index it and
 * LinkedIn/WhatsApp show the right preview. The app itself then boots and opens the page.
 */
import { archive, cvUrl, projects, site, yearsOfExperience } from "../src/data";
import { caseStudies, recruiter } from "../src/career";
import { notes, type Block } from "../src/notes";

export type Page = { fileName: string; html: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const trim = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…");

function setMeta(html: string, attr: "name" | "property", key: string, value: string) {
  const re = new RegExp(`(<meta ${attr}="${key.replace(/[:.]/g, "\\$&")}" content=")[^"]*(")`);
  return re.test(html) ? html.replace(re, `$1${esc(value)}$2`) : html;
}

function page(template: string, o: { path: string; title: string; description: string; image: string; type: string; jsonLd: object; body: string }) {
  const url = `${site.url}${o.path}`;
  let h = template;
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(o.title)}</title>`);
  h = setMeta(h, "name", "description", o.description);
  h = h.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  h = setMeta(h, "property", "og:type", o.type);
  h = setMeta(h, "property", "og:title", o.title);
  h = setMeta(h, "property", "og:description", o.description);
  h = setMeta(h, "property", "og:url", url);
  h = setMeta(h, "property", "og:image", site.url + o.image);
  h = setMeta(h, "property", "og:image:alt", o.title);
  h = setMeta(h, "name", "twitter:title", o.title);
  h = setMeta(h, "name", "twitter:description", o.description);
  h = setMeta(h, "name", "twitter:image", site.url + o.image);
  h = h.replace("</head>", `  <script type="application/ld+json">${JSON.stringify(o.jsonLd).replace(/</g, "\\u003c")}</script>\n  </head>`);
  // Replace the crawlable fallback inside #root with this page's content.
  h = h.replace(/<main class="boot">[\s\S]*?<\/main>/, `<main class="boot">${o.body}</main>`);
  return h;
}

const blockHtml = (b: Block) =>
  "h" in b ? `<h2>${esc(b.h)}</h2>`
  : "p" in b ? `<p>${esc(b.p)}</p>`
  : "ul" in b ? `<ul>${b.ul.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`
  : `<blockquote>${esc(b.quote)}</blockquote>`;

const person = { "@type": "Person", name: site.name, url: site.url + "/" };

export function renderPages(template: string): Page[] {
  const out: Page[] = [];

  for (const p of caseStudies) {
    const title = `${p.name} — ${p.type} | Case study by ${site.name}`;
    const description = trim(`${p.description} ${p.approach}`);
    const body = `
      <p><a href="/">← ${esc(site.name)}, ${esc(site.role)}</a></p>
      <h1>${esc(p.name)}</h1>
      <p><strong>${esc(p.type)}</strong> · ${esc(p.role)}${p.employer ? ` at ${esc(p.employer)}` : ""} · ${esc(p.status ?? p.year)}</p>
      ${p.kind ? `<p>${p.kind === "professional" ? "Professional work" : p.kind === "cofounded" ? "Co-founded company" : "Independent product"}</p>` : ""}
      ${p.note ? `<p><em>${esc(p.note)}</em></p>` : ""}
      <p>${esc(p.description)}</p>
      <h2>The problem</h2><p>${esc(p.problem)}</p>
      <h2>The approach</h2><p>${esc(p.approach)}</p>
      <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
      <p>Stack: ${esc(p.tags.join(", "))}</p>
      ${p.team ? `<h2>The team</h2><ul>${p.team.map((m) => `<li>${esc(m.name)} — ${esc(m.role)}</li>`).join("")}</ul>` : ""}
      ${p.link ? `<p><a href="${esc(p.link)}">${esc(p.linkLabel.toLowerCase())}</a></p>` : ""}`;
    out.push({
      fileName: `work/${p.slug}/index.html`,
      html: page(template, {
        path: `/work/${p.slug}`, title, description, image: `/og/work-${p.slug}.png`, type: "article", body,
        jsonLd: { "@context": "https://schema.org", "@type": "CreativeWork", name: p.name, headline: title, description, url: `${site.url}/work/${p.slug}`, creator: person, keywords: p.tags.join(", ") },
      }),
    });
  }

  for (const n of notes) {
    const title = `${n.title} | Notes by ${site.name}`;
    const body = `
      <p><a href="/">← ${esc(site.name)}, ${esc(site.role)}</a></p>
      <h1>${esc(n.title)}</h1>
      <p><em>${esc(n.date)} · ${esc(n.read)} read · ${esc(n.tags.join(", "))}</em></p>
      <p>${esc(n.dek)}</p>
      ${n.body.map(blockHtml).join("\n")}`;
    out.push({
      fileName: `notes/${n.slug}/index.html`,
      html: page(template, {
        path: `/notes/${n.slug}`, title, description: trim(n.dek), image: `/og/note-${n.slug}.png`, type: "article", body,
        jsonLd: { "@context": "https://schema.org", "@type": "BlogPosting", headline: n.title, description: n.dek, url: `${site.url}/notes/${n.slug}`, author: person, keywords: n.tags.join(", "), inLanguage: "en" },
      }),
    });
  }
  {
    const years = yearsOfExperience();
    const title = `${site.name} — Recruiter profile | ${recruiter.headline}`;
    const description = trim(recruiter.summary(years));
    const body = `
      <p><a href="/">← Full portfolio</a></p>
      <h1>Gilbert Muhire (MUHIRE Gilbert)</h1>
      <p><strong>${esc(recruiter.headline)}</strong> · ${esc(site.location)} · ${years}+ years of experience · ${esc(recruiter.relocation)}</p>
      <p><a href="${cvUrl()}">Download CV (PDF)</a> · <a href="mailto:${site.email}">${site.email}</a> · ${esc(site.phone)}</p>
      <h2>Professional summary</h2><p>${esc(recruiter.summary(years))}</p>
      <h2>Core competencies</h2><ul>${recruiter.competencies.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      <h2>Employment history</h2>${recruiter.employment.map((j) => `<h3>${esc(j.title)} — ${esc(j.company)} (${esc(j.date.replace("NOW", "Present"))})</h3><p>${esc(j.body)}</p>`).join("")}
      <h2>Selected achievements</h2><ul>${recruiter.achievements.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
      <h2>Certifications</h2><ul>${recruiter.certifications.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      <h2>Education</h2><ul>${recruiter.education.map((e) => `<li>${esc(e.title)}, ${esc(e.place)} (${esc(e.date)})</li>`).join("")}</ul>
      <h2>Case studies</h2><ul>${caseStudies.map((p) => `<li><a href="/work/${p.slug}">${esc(p.name)}</a> — ${esc(p.type)}</li>`).join("")}</ul>`;
    out.push({
      fileName: "recruiter/index.html",
      html: page(template, {
        path: "/recruiter", title, description, image: "/og-image.png", type: "profile", body,
        jsonLd: { "@context": "https://schema.org", "@type": "ProfilePage", name: title, url: `${site.url}/recruiter`,
          mainEntity: { "@id": `${site.url}/#person`, "@type": "Person", name: site.name, jobTitle: "Software Engineer", email: `mailto:${site.email}` } },
      }),
    });
  }
  {
    const title = `Archive — everything ${site.name} has built`;
    const description = trim(`Products, production systems and open-source projects by ${site.name}, ${site.role} in Kigali: ${archive.slice(0, 6).map((a) => a.name).join(", ")} and more.`);
    const row = (a: (typeof archive)[number]) => {
      const links = [a.link && `<a href="${esc(a.link)}">${esc(a.link.replace(/^https?:\/\/(www\.)?/, ""))}</a>`, a.repo && `<a href="https://github.com/${site.githubUser}/${esc(a.repo)}">source</a>`].filter(Boolean).join(" · ");
      return `<li><strong>${esc(a.name)}</strong> (${esc(a.year)}, ${esc(a.kind)})${a.line ? ` — ${esc(a.line)}` : ""}${a.tech.length ? ` <em>${esc(a.tech.join(", "))}</em>` : ""}${links ? ` ${links}` : ""}</li>`;
    };
    const body = `
      <p><a href="/">← ${esc(site.name)}, ${esc(site.role)}</a></p>
      <h1>Everything I’ve built</h1>
      <p>${esc(description)}</p>
      <ol>${archive.map(row).join("\n")}</ol>`;
    out.push({
      fileName: "archive/index.html",
      html: page(template, {
        path: "/archive", title, description, image: "/og-image.png", type: "website", body,
        jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, url: `${site.url}/archive`, author: person,
          hasPart: archive.map((a) => ({ "@type": "CreativeWork", name: a.name, ...(a.line ? { description: a.line } : {}), ...(a.link ? { url: a.link } : {}) })) },
      }),
    });
  }
  return out;
}

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** RSS 2.0 feed of the notes, with the full text of each. */
export function rss() {
  const items = notes.map((n) => {
    const url = `${site.url}/notes/${n.slug}`;
    return `    <item>
      <title>${xml(n.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(n.published + "T08:00:00+02:00").toUTCString()}</pubDate>
      <description>${xml(n.dek)}</description>
${n.tags.map((t) => `      <category>${xml(t)}</category>`).join("\n")}
      <content:encoded><![CDATA[<p><em>${esc(n.dek)}</em></p>${n.body.map(blockHtml).join("")}<p><a href="${url}">Read on ${esc(site.name)}’s site</a></p>]]></content:encoded>
    </item>`;
  });
  const latest = notes.map((n) => n.published).sort().at(-1)!;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Notes by ${xml(site.name)}</title>
    <link>${site.url}/#notes</link>
    <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Short write-ups from building payments, tax reporting and commerce software in Rwanda.</description>
    <language>en</language>
    <lastBuildDate>${new Date(latest + "T08:00:00+02:00").toUTCString()}</lastBuildDate>
${items.join("\n")}
  </channel>
</rss>
`;
}

export function sitemap(today = new Date().toISOString().slice(0, 10)) {
  const urls = ["/", "/recruiter", "/archive", ...caseStudies.map((p) => `/work/${p.slug}`), ...notes.map((n) => `/notes/${n.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.url}${u === "/" ? "/" : u}</loc><lastmod>${today}</lastmod><priority>${u === "/" ? "1.0" : "0.8"}</priority></url>`).join("\n")}
</urlset>
`;
}
