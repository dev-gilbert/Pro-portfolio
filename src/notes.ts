/**
 * Short write-ups about real engineering problems. Each opens as an article overlay
 * and has its own page at /notes/<slug> (prerendered at build by build/prerender.ts).
 * Block types: { h } heading, { p } paragraph, { ul } bullet list, { quote } pull quote.
 */
export type Block = { h: string } | { p: string } | { ul: string[] } | { quote: string };
export type Note = { slug: string; title: string; dek: string; date: string; /** ISO date, used by the RSS feed. */ published: string; read: string; tags: string[]; body: Block[] };

export const notes: Note[] = [
  {
    slug: "mobile-money-in-a-pos-that-still-takes-cash",
    title: "Adding Mobile Money to a POS that still takes cash",
    dek: "What integrating UrubutoPay into Ishyiga ERP/POS taught me about payments that have to work on a busy shop floor.",
    date: "Dec 2026",
    published: "2026-12-14",
    read: "5 min",
    tags: ["Payments", "POS / ERP", "Rwanda"],
    body: [
      { p: "In Rwanda a checkout counter is rarely one payment method. The same customer might pay part in cash and part with Mobile Money, and the cashier is serving a queue while they do it. When we integrated UrubutoPay into Ishyiga’s ERP and POS environments, the brief wasn’t “add digital payments”. It was “add digital payments without slowing down a single cash sale”." },
      { h: "Two payment paths, one sale" },
      { p: "The principle I hold onto: treat cash and digital payments as equals in the data model, rather than bolting a payment provider onto a cash-first flow. A sale owns its payments; each payment has a method, an amount and a status. Cash is simply a payment that is confirmed the moment it is recorded. Mobile Money is a payment that starts as pending and becomes confirmed only when the provider says so." },
      { ul: [
        "A sale is only “paid” when its confirmed payments cover the total, whatever mix of methods that took.",
        "Manual cash transactions keep working exactly as before, even when the payment provider is slow or unreachable.",
        "Receipts, stock and reports read from the same payment records, so nothing has to be reconciled by hand later.",
      ] },
      { h: "Never trust the happy path" },
      { p: "A customer approving a payment on their phone and your system finding out about it are two different events. Networks drop, phones die and confirmations arrive late or twice. So the rule is simple: the provider’s confirmation is the source of truth, and every confirmation is handled idempotently, so processing the same notification twice can never create a second payment." },
      { quote: "The cashier should never have to guess whether money arrived. The screen either says confirmed, or it tells them exactly what to do next." },
      { h: "Design for the person at the counter" },
      { p: "Much of the work that matters isn’t in the API calls. It’s in what the cashier sees while a payment is pending, how a timeout is explained, and how to fall back to cash without cancelling the whole sale. Clear states and plain-language messages do more for reliability than any retry policy." },
      { h: "What I took away" },
      { ul: [
        "Model payments as first-class records, not as a flag on the sale.",
        "Make provider callbacks idempotent and keep the raw events for support and audits.",
        "Always keep a working offline path; in retail, “the payment system is down” cannot mean “the shop is closed”.",
        "Spend as much time on the pending and failure screens as on the success screen.",
      ] },
    ],
  },
  {
    slug: "tax-reporting-you-can-trust",
    title: "Tax reporting you can trust: lessons from RRA integrations",
    dek: "Working on Rwanda Revenue Authority integrations meant treating every report as something a business may one day have to defend.",
    date: "Dec 2026",
    published: "2026-12-14",
    read: "4 min",
    tags: ["Integrations", "Compliance", "Support"],
    body: [
      { p: "For the businesses using Ishyiga, tax reporting isn’t a feature they get excited about; it is something that has to be right, every time. Part of my work has been on integrations with Rwanda Revenue Authority (RRA) services and APIs: improving the reporting workflows and tracking down the reporting issues that were affecting customers." },
      { h: "Start from the customer’s problem" },
      { p: "Most of these issues reached me as a support conversation, not a stack trace: “my report doesn’t match”, “this invoice didn’t go through”. The first job was always to reproduce it with the customer’s real data and configuration, because integration bugs love to hide in the gap between what we sent, what was received and what the customer expected to see." },
      { h: "Keep a record of what you sent" },
      { p: "When an external system is the authority, your own logs become your evidence. Keeping a clear record of each submission, its payload, its response and its final status turns a vague complaint into a question you can answer precisely, and it makes retries safe instead of risky." },
      { ul: [
        "Treat the external API as unreliable: queue submissions, retry with care, and never lose one silently.",
        "Store request, response and status for every submission so support can see exactly what happened.",
        "Surface failures to the people who can act on them, in words they understand, not as a code in a log.",
        "Fix the workflow, not just the symptom: if one customer hit it, others will.",
      ] },
      { quote: "In compliance software the most valuable feature is being able to say, with evidence, exactly what happened." },
      { h: "Why this shaped how I build" },
      { p: "These integrations made me think about systems in terms of accountability: who needs to trust this output, and what would they need to see to trust it? That question now shapes how I design audit logs, error messages and support tooling everywhere else, including CloudGuard’s audit trails." },
    ],
  },
  {
    slug: "building-swiftmarket-for-3g",
    title: "Building SwiftMarket for 3G and an entry-level Android phone",
    dek: "Commerce software for Africa has to start from how merchants actually sell: on WhatsApp, with Mobile Money, on the phones they already own.",
    date: "Dec 2026",
    published: "2026-12-14",
    read: "4 min",
    tags: ["SwiftMarket", "Performance", "Product"],
    body: [
      { p: "Most merchants we talk to already sell online. They just do it across WhatsApp chats, screenshots, manual stock checks, Mobile Money confirmations and phone calls to riders. SwiftMarket, which I’m co-founding and building, starts from that reality instead of asking merchants to change how they do business." },
      { h: "A performance budget, not a wish" },
      { p: "We set the storefront a concrete target: load in under 2.5 seconds on a simulated 3G connection, on the kind of low-end Android device many customers actually use. A number like that changes decisions early: what ships in the first page load, how images are sized, what can wait until the customer scrolls." },
      { ul: [
        "Mobile-first storefronts that stay fast on slow networks and modest phones.",
        "Offline-tolerant, 3G-friendly behaviour across the mobile experience.",
        "Every heavy feature has to justify its weight on the first visit.",
      ] },
      { h: "Meet customers where they already are" },
      { p: "Customers shouldn’t need a new app to buy something. With WhatsApp commerce they can browse, ask questions, order and get updates inside the chat they already use, with an AI assistant answering from the merchant’s own catalogue and order data, and handing over to a human when it matters." },
      { h: "Mobile Money is the main road, not a plugin" },
      { p: "MTN Mobile Money and Airtel Money are first-class payment rails, alongside cards and PayPal for the diaspora and international buyers. Every payment webhook is reconciled automatically, so the merchant’s dashboard, stock and payouts all agree without anyone cross-checking SMS confirmations." },
      { quote: "The best commerce platform for Africa is the one that removes steps from how merchants already work, not the one that adds features." },
      { p: "SwiftMarket is still in development ahead of its Rwanda pilot, and these principles are the ones we keep coming back to whenever we decide what to build next." },
    ],
  },
];
