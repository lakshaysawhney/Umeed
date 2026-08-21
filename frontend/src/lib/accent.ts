/**
 * Tailwind can't see dynamically-interpolated class strings (e.g. `bg-${x}-50`),
 * so anywhere a mock-data "accent" field drives a color, look it up here instead
 * of building the class name at runtime.
 */
export type AccentColor = "coral" | "yellow" | "sage";

export const ACCENT_BG_50: Record<AccentColor, string> = {
  coral: "bg-coral-50",
  yellow: "bg-yellow-50",
  sage: "bg-sage-50",
};

export const ACCENT_BG_500: Record<AccentColor, string> = {
  coral: "bg-coral-500",
  yellow: "bg-yellow-500",
  sage: "bg-sage-500",
};

export const ACCENT_TEXT_600: Record<AccentColor, string> = {
  coral: "text-coral-600",
  yellow: "text-yellow-600",
  sage: "text-sage-600",
};

export const ACCENT_TEXT_700: Record<AccentColor, string> = {
  coral: "text-coral-700",
  yellow: "text-yellow-700",
  sage: "text-sage-700",
};

export const ACCENT_BORDER_100: Record<AccentColor, string> = {
  coral: "border-coral-100",
  yellow: "border-yellow-100",
  sage: "border-sage-100",
};
