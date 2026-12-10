import { useMemo } from 'react';

/**
 * Generates a deterministic crisp SVG QR-style pass code from the booking ID & event code
 * so digital tickets look authentic without requiring extra backend fields or libraries.
 */
export default function TicketQRCode({ value = 'EVENTPULSE', size = 88 }) {
  const cells = useMemo(() => {
    const grid = 15;
    const matrix = Array.from({ length: grid }, () => Array(grid).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 5; r += 1) {
        for (let c = 0; c < 5; c += 1) {
          const border = r === 0 || r === 4 || c === 0 || c === 4;
          const center = r === 2 && c === 2;
          matrix[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, grid - 5);
    drawFinder(grid - 5, 0);

    let seed = 2166136261;
    const str = String(value);
    for (let i = 0; i < str.length; i += 1) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    for (let r = 0; r < grid; r += 1) {
      for (let c = 0; c < grid; c += 1) {
        const inTopLeft = r < 6 && c < 6;
        const inTopRight = r < 6 && c >= grid - 6;
        const inBottomLeft = r >= grid - 6 && c < 6;
        if (inTopLeft || inTopRight || inBottomLeft) continue;

        seed ^= (r * 31 + c * 17) >>> 0;
        seed = Math.imul(seed, 1664525) + 1013904223;
        matrix[r][c] = (seed >>> 28) % 2 === 0;
      }
    }

    return matrix;
  }, [value]);

  const gridSize = cells.length;

  return (
    <div
      className="inline-flex items-center justify-center rounded-xl bg-white p-2 shadow-inner"
      aria-label={`Digital entry QR pass for ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        shapeRendering="crispEdges"
      >
        <rect width={gridSize} height={gridSize} fill="#ffffff" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#07070b" />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
