// ============================================================
// Appearance model + config
//
// This file is the SINGLE SOURCE OF TRUTH for every appearance
// setting: its default value, and — for numeric settings — the
// allowed range and step. Commands, store defaults and UI
// controls all derive from this, so adding a new customization
// later means adding one entry here (plus a field in
// AppearanceSettings) and nothing else.
// ============================================================

export interface AppearanceSettings {
  scale: number;
  opacity: number;
  themeColor: string;
}

// The constraint block every numeric setting must follow.
export interface NumericAppearanceConfig {
  default: number;
  min: number;
  max: number;
  step: number;
}

// themeColor has no range — it is just a color string.
interface AppearanceConfig {
  scale: NumericAppearanceConfig;
  opacity: NumericAppearanceConfig;
  themeColor: { default: string };
}

export const APPEARANCE_CONFIG: AppearanceConfig = {
  scale: { default: 1, min: 0.5, max: 2.0, step: 0.1 },
  opacity: { default: 0.8, min: 0.5, max: 1.0, step: 0.1 },
  themeColor: { default: "#f45b48" },
};

// Builds the starting appearance from the config, so the store
// and the config can never disagree about defaults.
export const createDefaultAppearance = (): AppearanceSettings => ({
  scale: APPEARANCE_CONFIG.scale.default,
  opacity: APPEARANCE_CONFIG.opacity.default,
  themeColor: APPEARANCE_CONFIG.themeColor.default,
});

// Clamp to [min, max] and round to the nearest step.
// Used by both commands (programmatic updates) and the
// NumericStepper control (user clicks).
export const clampStep = (
  value: number,
  min: number,
  max: number,
  step: number,
): number => {
  const clamped = Math.min(max, Math.max(min, value));
  return Math.round(clamped / step) * step;
};

// Maps a setting's current value onto its configured range [min, max],
// returning a 0–100 percent for a progress indicator. Out-of-range values
// clamp to 0/100. Examples with scale (0.5–2.0): 1.0 → 33%, 1.25 → 50%,
// 2.0 → 100%. The future customization UX uses this to show the ring
// where a setting sits.
export const valueToProgressPercent = (
  value: number,
  min: number,
  max: number,
): number => {
  if (max <= min) return 0;
  const ratio = (value - min) / (max - min);
  return Math.round(Math.min(100, Math.max(0, ratio * 100)));
};

// The widget's natural size at scale = 1. Everything that depends
// on the widget's footprint (window size, layout) derives from this.
export const WIDGET_BASE_SIZE = 200;