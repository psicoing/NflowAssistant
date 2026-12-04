export const breathingPatterns = {
  "4-7-8": {
    name: "4-7-8", description: "Inhala 4 · mantén 7 · exhala 8 segundos.",
    steps: [{ phase: "inhale", seconds: 4, label: "Inhala" }, { phase: "hold", seconds: 7, label: "Mantén" }, { phase: "exhale", seconds: 8, label: "Exhala" }],
  },
  box: {
    name: "Cuadrada", description: "Inhala 4 · mantén 4 · exhala 4 · mantén 4 segundos.",
    steps: [{ phase: "inhale", seconds: 4, label: "Inhala" }, { phase: "hold", seconds: 4, label: "Mantén" }, { phase: "exhale", seconds: 4, label: "Exhala" }, { phase: "holdAfter", seconds: 4, label: "Pausa" }],
  },
  coherence: {
    name: "Coherencia 5/5", description: "Inhala 5 · exhala 5 segundos, sin pausas.",
    steps: [{ phase: "inhale", seconds: 5, label: "Inhala" }, { phase: "exhale", seconds: 5, label: "Exhala" }],
  },
} as const;
export type BreathingTechnique = keyof typeof breathingPatterns;
export type BreathingState = { technique: BreathingTechnique; running: boolean; started: boolean; phaseIndex: number; remaining: number; cycle: number };
export type BreathingAction = { type: "tick" | "toggle" | "reset" } | { type: "technique"; technique: BreathingTechnique };
export function initialBreathingState(technique: BreathingTechnique = "4-7-8"): BreathingState {
  return { technique, running: false, started: false, phaseIndex: 0, remaining: breathingPatterns[technique].steps[0].seconds, cycle: 1 };
}
export function breathingReducer(state: BreathingState, action: BreathingAction): BreathingState {
  if (action.type === "technique") return initialBreathingState(action.technique);
  if (action.type === "reset") return initialBreathingState(state.technique);
  if (action.type === "toggle") return { ...state, running: !state.running, started: true };
  if (!state.running) return state;
  if (state.remaining > 1) return { ...state, remaining: state.remaining - 1 };
  const steps = breathingPatterns[state.technique].steps;
  const phaseIndex = (state.phaseIndex + 1) % steps.length;
  return { ...state, phaseIndex, remaining: steps[phaseIndex].seconds, cycle: state.cycle + (phaseIndex === 0 ? 1 : 0) };
}
