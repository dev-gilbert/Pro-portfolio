import { UserPlus } from "lucide-react";
import { track } from "../lib/track";

/** Save-to-phone contact card plus a QR code for meetups and events. */
export default function ContactCard({ compact = false }: { compact?: boolean }) {
  return (
    <div className={"contact-card" + (compact ? " is-compact" : "")}>
      <img src="/contact-qr.svg" width={compact ? 96 : 128} height={compact ? 96 : 128} alt="QR code: scan to save Gilbert Muhire's contact" loading="lazy" />
      <div>
        <p>Scan with a phone camera, or tap to add Gilbert to your contacts.</p>
        <a className="rec-btn" href="/gilbert-muhire.vcf" download="Gilbert-Muhire.vcf" onClick={() => track("vcard")}>
          <UserPlus size={16} aria-hidden="true" /> Save contact
        </a>
      </div>
    </div>
  );
}
