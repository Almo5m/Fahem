import { FlowFrame } from "@/components/flow-frame";
import { requireProfile } from "@/lib/session";

export default async function FlowLayout({ children }: { children: React.ReactNode }) {
  await requireProfile();
  return <FlowFrame>{children}</FlowFrame>;
}
