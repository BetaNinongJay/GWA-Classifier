export const CATEGORIES = [
  { key: "entertainment", label: "Entertainment" },
  { key: "educationBusiness", label: "Education / Business" },
  { key: "games", label: "Games" },
  { key: "healthWellness", label: "Health / Wellness" },
];

export const DEFAULT_INPUTS = {
  entertainment: 180,
  educationBusiness: 60,
  games: 45,
  healthWellness: 20,
};

export function sigmoid(z) {
  return 1 / (1 + Math.exp(-z));
}

export function formatMins(mins) {
  const n = Math.max(0, Math.round(mins));
  if (n < 60) return `${n}m`;
  const h = Math.floor(n / 60);
  const m = n % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/**
 * DEMO CLASSIFIER (PLACEHOLDER)
 * This is NOT your real trained model. It only exists so the UI works end-to-end.
 * Replace it by connecting to your trained model via API.
 */
export function demoPredictLowProbability(x) {
  const total = x.entertainment + x.educationBusiness + x.games + x.healthWellness;

  // Heuristic weights (placeholder): entertainment/games push risk up;
  // education/health push risk down; extremely high total usage adds mild risk.
  const z =
    -1.2 +
    0.006 * x.entertainment +
    0.0035 * x.games -
    0.0045 * x.educationBusiness -
    0.0025 * x.healthWellness +
    (total > 600 ? 0.0015 * (total - 600) : 0);

  const pLow = sigmoid(z);
  return { pLow, total };
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function roundToStep(n, step) {
  return Math.round(n / step) * step;
}
