import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/marketing/Footer";

export function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link href="/">
            <Logo />
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-[13px] text-ink-muted hover:text-ink">
            <ArrowLeft size={14} />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-[34px] leading-tight tracking-tight text-ink">{title}</h1>
        <p className="mt-2 text-[13px] text-ink-faint">Last updated: {updated}</p>
        <div className="legal mt-8 space-y-6 text-[14.5px] leading-relaxed text-ink-muted">{children}</div>
      </main>

      <Footer />
    </div>
  );
}

/** Section heading inside a legal document. */
export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-4 font-display text-[20px] text-ink">{children}</h2>;
}

/** Bulleted list helper. */
export function UL({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}
