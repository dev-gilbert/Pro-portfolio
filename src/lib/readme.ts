/** Starter-template READMEs say nothing about the project itself. */
const BOILERPLATE = /^(this template provides|this project was bootstrapped with|this is a \[?next\.js\]? project|getting started with create react app)/i;

/** Turn a README into one or two plain sentences: skip headings, badges, images, HTML and code. */
export function summarize(md: string, max = 150): string {
  const text = md
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, "\n\n")                    // HTML headings
    .replace(/```[\s\S]*?```/g, "\n\n")
    .replace(/^\s{0,3}(#{1,6}\s.*|=+|-{3,}|\*{3,}|_{3,})\s*$/gm, "\n")       // headings, rules
    .replace(/^\s*\|.*\|\s*$/gm, "\n")                                       // tables
    .replace(/<[^>]+>/g, " ")                                                    // inline HTML
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")                                    // images and badges
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, "")                    // linked badges
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")                                 // links → text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__|\*|_|~~)(?=\S)([^*_~\n]+?)\1/g, "$2");               // emphasis
  const para = text
    .split(/\n\s*\n/)
    .map((b) => b.replace(/^\s*(?:[-*+]|\d+\.|>)\s+/gm, "").replace(/\s+/g, " ").trim())
    .find((b) => b.length >= 40 && /[a-z]/.test(b) && !/^(table of contents|contents)\b/i.test(b) && !BOILERPLATE.test(b));
  if (!para) return "";
  if (para.length <= max) return para;
  const cut = para.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 60 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "…";
}
