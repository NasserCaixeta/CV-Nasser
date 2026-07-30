import Image from "next/image";
import type { AmbientMotionState } from "@/hooks/useAmbientMotionState";

interface PixelCloudLayerProps {
  motionState: AmbientMotionState;
}

export function PixelCloudLayer({
  motionState,
}: PixelCloudLayerProps) {
  return (
    <div
      className="pixel-cloud-layer"
      data-ambient-motion={motionState}
      aria-hidden="true"
    >
      <Image
        src="/images/pixel/motion/cloud-wide.webp"
        alt=""
        width={333}
        height={152}
        sizes="(max-width: 767px) 47vw, 22vw"
        className="pixel-cloud pixel-cloud-wide"
        data-pixel-cloud="wide"
      />
      <Image
        src="/images/pixel/motion/cloud-small.webp"
        alt=""
        width={82}
        height={54}
        sizes="(max-width: 767px) 24vw, 9vw"
        className="pixel-cloud pixel-cloud-small"
        data-pixel-cloud="small"
      />
    </div>
  );
}
