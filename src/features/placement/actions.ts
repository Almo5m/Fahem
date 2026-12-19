"use server";

import { z } from "zod";
import { actionUser } from "@/lib/session";
import { adminClient } from "@/lib/supabase/admin";
import { gradePlacement, type PlacementOutcome } from "./server";

const submissionSchema = z
  .array(
    z.object({
      wordId: z.string().uuid(),
      kind: z.enum(["ar2en", "en2ar", "mcq", "listening", "pronunciation"]),
      answer: z.string().max(200),
    }),
  )
  .max(40);

export async function submitPlacementAction(input: unknown): Promise<PlacementOutcome> {
  const profile = await actionUser();
  const submissions = submissionSchema.parse(input);
  return gradePlacement(adminClient(), profile.id, submissions);
}
