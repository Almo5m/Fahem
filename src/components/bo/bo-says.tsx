import type { BoMood } from "@/features/bo/scene";
import { BoRobot } from "./bo-robot";

/** Bo with a speech bubble. The text is plain, so screen readers read it as a normal sentence. */
export function BoSays({ text, mood = "neutral", size = 84 }: { text: string; mood?: BoMood; size?: number }) {
  return (
    <div className="flex items-center gap-3">
      <BoRobot mood={mood} size={size} />
      <p className="card-flat relative flex-1 rounded-2xl rounded-s-sm px-4 py-3 text-[0.95rem] font-semibold leading-snug">{text}</p>
    </div>
  );
}
