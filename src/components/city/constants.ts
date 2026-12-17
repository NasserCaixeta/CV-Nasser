export const CITY_ASSETS = {
  city: "/city/city.glb",
  character: "/city/character.glb",
  draco: "/city/draco/",
} as const;

/** After this long without the city ready, the static fallback is shown for good. */
export const LOAD_TIMEOUT_MS = 20_000;

export interface Device {
  mobile: boolean;
  reduced: boolean;
}

export function detectDevice(): Device {
  return {
    mobile: window.matchMedia("(max-width: 760px), (pointer: coarse)").matches,
    reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}
