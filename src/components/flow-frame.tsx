import { BrandMark } from "@/components/app-nav";

/** First-run and study screens: centered, with the brand on top and no main navigation. */
export function FlowFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-2.5 px-4 pt-5 md:pt-8">
        <BrandMark size={32} />
        <span className="text-xl font-black text-[var(--primary)]">فاهم</span>
      </div>
      <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-5 md:pt-8">{children}</div>
    </div>
  );
}
