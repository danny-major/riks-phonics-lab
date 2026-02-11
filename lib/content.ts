import type { PhasePack } from "./types";

import phase2 from "@/content/phase2.json";
import phase3 from "@/content/phase3.json";
import phase4 from "@/content/phase4.json";

const phases: Record<number, PhasePack> = {
  2: phase2 as PhasePack,
  3: phase3 as PhasePack,
  4: phase4 as PhasePack,
};

/**
 * Return the content pack for a given phase number (2, 3, or 4).
 * Returns undefined if the phase does not exist.
 */
export function getPhaseContent(phaseNumber: number): PhasePack | undefined {
  return phases[phaseNumber];
}
