import { useMemo, useState, type CSSProperties } from "react";
import { ClipboardCheck } from "lucide-react";
import { caseStudies } from "../career";
import { matchJob } from "../lib/match";
import { track } from "../lib/track";

const nameOf = (slug: string) => caseStudies.find((p) => p.slug === slug)?.name ?? slug;

/** Paste a job description → what matches this profile, what doesn't, with evidence. Runs in the browser only. */
export default function JobMatch({ onOpenCase }: { onOpenCase: (slug: string) => void }) {
  const [text, setText] = useState("");
  const [run, setRun] = useState("");
  const result = useMemo(() => (run ? matchJob(run) : null), [run]);
  const check = () => { setRun(text); track("match"); };

  return (
    <div className="job-match">
      <p className="jm-intro">Paste a job description to see how this profile lines up. It stays in your browser and isn't sent or stored.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="Paste the job description here…" aria-label="Job description" />
      <div className="jm-actions">
        <button className="rec-btn is-primary" onClick={check} disabled={text.trim().length < 40}><ClipboardCheck size={16} aria-hidden="true" /> Check the match</button>
        {run && <button className="jm-clear" onClick={() => { setText(""); setRun(""); }}>Clear</button>}
      </div>

      {run && !result && <p className="jm-note">That's a bit short. Paste the full description, including requirements.</p>}
      {result && (
        <div className="jm-result" aria-live="polite">
          {result.score === null ? (
            <div className="jm-offrole">
              <strong>This doesn't read like a software engineering role.</strong>
              <p>{result.techCount ? `Only ${result.techCount} technical skill${result.techCount === 1 ? "" : "s"} recognised` : "No technical skills recognised"}, so a match score would be misleading. Gilbert is a software engineer; the checks below show what this description asks for.</p>
            </div>
          ) : (
            <div className="jm-score">
              <div className="jm-ring" style={{ "--p": result.score } as CSSProperties}><strong>{result.score}%</strong></div>
              <p><strong>{result.matched.length + result.requirements.filter((r) => r.status === "match").length} of {result.matched.length + result.gaps.length + result.requirements.filter((r) => r.status !== "ask").length}</strong> recognised requirements are met by this profile.
                <small>A keyword match to speed up screening, not a verdict.</small></p>
            </div>
          )}
          {result.matched.length > 0 && <>
            <h3>Skills on this profile</h3>
            <ul className="jm-list">
              {result.matched.map((s) => (
                <li key={s.label} className="is-match">
                  <strong>{s.label}</strong>
                  {s.note && <em>{s.note}</em>}
                  {s.evidence?.slice(0, 2).map((slug) => <button key={slug} onClick={() => onOpenCase(slug)}>{nameOf(slug)} ↗</button>)}
                </li>
              ))}
            </ul>
          </>}
          {result.gaps.length > 0 && <>
            <h3>Skills not on this profile</h3>
            <ul className="jm-list">{result.gaps.map((s) => <li key={s.label} className="is-gap"><strong>{s.label}</strong></li>)}</ul>
          </>}
          {result.requirements.length > 0 && <>
            <h3>Other requirements</h3>
            <ul className="jm-facts">{result.requirements.map((r) => <li key={r.label} className={"is-" + r.status}>{r.label}</li>)}</ul>
          </>}
          {result.matched.length + result.gaps.length + result.requirements.length === 0 && (
            <p className="jm-note">Nothing recognised in that text. Try pasting the requirements section.</p>
          )}
        </div>
      )}
    </div>
  );
}
