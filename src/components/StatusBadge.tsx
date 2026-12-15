import { useI18n } from "../i18n";

/** "Open to new roles" pill with a breathing live dot (static for reduced motion). */
export default function StatusBadge({ href, className = "" }: { href?: string; className?: string }) {
  const { t } = useI18n();
  const inner = (
    <>
      <span className="live-indicator" aria-hidden="true"><i /></span>
      <span>{t.status}</span>
    </>
  );
  return href
    ? <a href={href} className={"status-badge " + className}>{inner}</a>
    : <span className={"status-badge " + className}>{inner}</span>;
}
