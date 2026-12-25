import { Link } from "@/lib/router-compat";
import type { FaqItem } from "@/lib/discovery-faq";

const linkClass = "text-primary underline underline-offset-4 hover:text-foreground transition-colors";

/** Visible questions and answers under a listing page, rendered as plain HTML. */
export function DiscoveryFaq({ title, items, className = "" }: { title: string; items: FaqItem[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="discovery-faq" className={className}>
      <h2 id="discovery-faq" className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{title}</h2>
      <div className="mt-2 divide-y divide-border">
        {items.map(({ q, a }) => (
          <div key={q} className="py-5">
            <h3 className="font-display text-lg sm:text-xl font-semibold leading-snug">{q}</h3>
            <p className="mt-2 text-muted-foreground leading-relaxed">
              {a.map((part, i) => typeof part === "string"
                ? part
                : <Link key={i} to={part.to} className={linkClass}>{part.text}</Link>)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
