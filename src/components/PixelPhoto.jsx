import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const SIZES = [8, 14, 24, 40, 64];

// Loads like an old game: huge pixels that get smaller. Point at it, or press
// it, to see the real photo.
function PixelPhoto({ src, alt }) {
  const reducedMotion = useReducedMotion();
  const canvas = useRef(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const photo = useRef(null);
  const [clear, setClear] = useState(false);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      photo.current = image;
      setReady(true);
    };
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src]);

  useEffect(() => {
    if (!ready) return;
    const size = SIZES[reducedMotion ? SIZES.length - 1 : step];
    const image = photo.current;
    const side = Math.min(image.width, image.height);
    canvas.current.width = size;
    canvas.current.height = size;
    canvas.current
      .getContext("2d")
      .drawImage(image, (image.width - side) / 2, (image.height - side) / 3, side, side, 0, 0, size, size);
    if (reducedMotion || step === SIZES.length - 1) return;
    const timer = setTimeout(() => setStep(step + 1), 190);
    return () => clearTimeout(timer);
  }, [ready, step, reducedMotion]);

  return (
    <button
      type="button"
      className={`pixel-photo${clear ? " is-clear" : ""}`}
      aria-label={clear ? "Turn the photo back into pixels" : "Show the real photo"}
      onPointerEnter={(event) => event.pointerType === "mouse" && setClear(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setClear(false)}
      onClick={(event) => event.nativeEvent.pointerType !== "mouse" && setClear(!clear)}
    >
      <img src={src} alt={alt} />
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  );
}

export default PixelPhoto;
