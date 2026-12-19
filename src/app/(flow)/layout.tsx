import { requireProfile } from "@/lib/session";

/** First-run screens: signed in, but without the bottom navigation. */
export default async function FlowLayout({ children }: { children: React.ReactNode }) {
  await requireProfile();
  return <div className="mx-auto min-h-dvh w-full max-w-lg px-4 py-8">{children}</div>;
}
