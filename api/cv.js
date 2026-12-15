// /Gilbert-Muhire-CV.pdf → the pre-built CV for the current years of experience
// (4+ in 2026, 5+ in 2027, ...). Same rule as yearsOfExperience() in src/data.ts.
const CAREER_START = 2022;
const CV_YEARS = [4, 5, 6, 7, 8, 9]; // keep in sync with src/data.ts and resume/build_cv.py

export default function handler(req, res) {
  const year = Number(new Intl.DateTimeFormat("en", { timeZone: "Africa/Kigali", year: "numeric" }).format(new Date()));
  const years = Math.min(Math.max(year - CAREER_START, CV_YEARS[0]), CV_YEARS[CV_YEARS.length - 1]);
  res.statusCode = 302;
  res.setHeader("Location", `/cv/Gilbert-Muhire-CV-${years}.pdf`);
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
  res.end();
}
