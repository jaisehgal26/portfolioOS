import { getAccentPreset } from "@/data/system";
import { useOSStore } from "@/store/os-store";

/** The OS accent as a CSS colour three.js can parse. */
export function useMascotColor(): string {
  const theme = useOSStore((s) => s.theme);
  const accent = useOSStore((s) => s.accent);
  const preset = getAccentPreset(accent);
  // Presets are "r g b" triplets for Tailwind; three.js needs commas.
  return `rgb(${(theme === "dark" ? preset.dark : preset.light).replaceAll(" ", ", ")})`;
}
