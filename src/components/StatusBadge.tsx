import { site } from "../data";

/** "Open to new roles" pill with a breathing live dot (static for reduced motion). */
export default function StatusBadge({ href, className = "" }: { href?: string; className?: string }) {
  const inner = (
    <>
      <span className="live-indicator" aria-hidden="true"><i /></span>
      <span>{site.status}</span>
    </>
  );
  return href
    ? <a href={href} className={"status-badge " + className}>{inner}</a>
    : <span className={"status-badge " + className}>{inner}</span>;
}
