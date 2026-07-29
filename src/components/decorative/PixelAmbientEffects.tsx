import type { AmbientMotionState } from "@/hooks/useAmbientMotionState";

interface PixelAmbientEffectsProps {
  scope: "background" | "center";
  motionState: AmbientMotionState;
}

export function PixelAmbientEffects({
  scope,
  motionState,
}: PixelAmbientEffectsProps) {
  return (
    <div
      className={`pixel-ambient-effects pixel-ambient-effects-${scope}`}
      data-ambient-motion={motionState}
      data-ambient-scope={scope}
      aria-hidden="true"
    >
      {scope === "background" ? (
        <>
          <span
            className="pixel-ambient-effect pixel-effect-water pixel-effect-water-left"
            data-pixel-effect="water"
          />
          <span
            className="pixel-ambient-effect pixel-effect-water pixel-effect-water-right"
            data-pixel-effect="water"
          />
          <span
            className="pixel-ambient-effect pixel-effect-lighthouse"
            data-pixel-effect="lighthouse"
          />
        </>
      ) : (
        <>
          <span
            className="pixel-ambient-effect pixel-effect-character-blink"
            data-pixel-effect="blink"
          />
          <span
            className="pixel-ambient-effect pixel-effect-steam"
            data-pixel-effect="steam"
          />
          <span
            className="pixel-ambient-effect pixel-effect-terminal pixel-effect-terminal-code"
            data-pixel-effect="terminal"
          />
          <span
            className="pixel-ambient-effect pixel-effect-terminal pixel-effect-terminal-aws"
            data-pixel-effect="terminal"
          />
        </>
      )}
    </div>
  );
}
