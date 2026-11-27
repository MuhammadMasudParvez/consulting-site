import type { Settings } from "@/lib/settings-schema";
import { whatsappLink } from "@/lib/utils";

export function FollowUpLinks({ c }: { c: Settings["contact"] }) {
  const wa = whatsappLink(c.whatsapp, "Hello, I just sent a request through your website.");
  if (!c.email && !wa) return null;
  return (
    <p>
      Need a faster reply?{" "}
      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="link-u font-semibold text-primary">Message on WhatsApp</a>}
      {wa && c.email && " or "}
      {c.email && <a href={`mailto:${c.email}`} className="link-u font-semibold text-primary">send an email</a>}.
    </p>
  );
}
