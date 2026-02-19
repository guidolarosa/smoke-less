export type Phase = "PREPARATION" | "TRANSITION" | "QUIT";

export const PHASE_LABELS: Record<Phase, string> = {
  PREPARATION: "Preparation",
  TRANSITION: "Transition",
  QUIT: "Quit & Support",
};

export const PHASE_DESCRIPTIONS: Record<Phase, string> = {
  PREPARATION: "Building awareness and understanding your habits",
  TRANSITION: "Gently reducing with soft limits and replacement behaviors",
  QUIT: "Actively quitting with full support",
};
