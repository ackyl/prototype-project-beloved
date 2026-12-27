import { useEffect, useRef } from "react";
import { REST } from "../rendering/rig";
import { drawRobot } from "../rendering/robot";

/** World units around the helmet and shoulders, with the feet at zero. */
const FRAME = { x: 1, y: -34, size: 25 };

/** The inspector, from the chest up. Taken on the first day, evidently. */
export function Portrait({ size, className }: { size: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null),
    pixels = size * 3;
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    const scale = pixels / FRAME.size;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, pixels, pixels);
    c.setTransform(scale, 0, 0, scale, (FRAME.size / 2 - FRAME.x) * scale, -FRAME.y * scale);
    drawRobot(c, REST);
  }, [pixels]);
  return <canvas ref={ref} className={`portrait ${className ?? ""}`} width={pixels} height={pixels} style={{ width: size, height: size }} aria-hidden="true" />;
}
