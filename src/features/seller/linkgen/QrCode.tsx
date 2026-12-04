import { memo, useMemo } from 'react';
import Svg, { G, Rect } from 'react-native-svg';

const N = 21;
const INK = '#0B0F2E';

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Rect x={x} y={y} width={7} height={7} fill={INK} />
      <Rect x={x + 1} y={y + 1} width={5} height={5} fill="#FFFFFF" />
      <Rect x={x + 2} y={y + 2} width={3} height={3} fill={INK} />
    </>
  );
}

function qrCells(seed: number) {
  let s = seed * 9301 + 49297;
  const out: [number, number][] = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
      s = (s * 9301 + 49297) % 233280;
      if (s / 233280 > 0.52) out.push([x, y]);
    }
  return out;
}

/** Prototype `qrSvg()`: a decorative, seeded QR-style pattern (not a scannable code). */
export const QrCode = memo(function QrCode({ seed, size }: { seed: number; size: number }) {
  const cells = useMemo(() => qrCells(seed), [seed]);

  return (
    <Svg width={size} height={size} viewBox="0 0 21 21">
      <G fill={INK}>
        {cells.map(([x, y]) => (
          <Rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
        ))}
      </G>
      <Finder x={0} y={0} />
      <Finder x={14} y={0} />
      <Finder x={0} y={14} />
      <Rect x={8.5} y={8.5} width={4} height={4} rx={1} fill="#FF8A00" />
    </Svg>
  );
});
