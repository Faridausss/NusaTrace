import React, { useMemo } from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 180 }) => {
  const grid = useMemo(() => {
    const dim = 21;
    const matrix: boolean[][] = Array.from({ length: dim }, () => Array(dim).fill(false));

    const drawFinder = (startR: number, startC: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[startR + r][startC + c] = isBorder || isCenter;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, dim - 7);
    drawFinder(dim - 7, 0);

    // Timing patterns
    for (let i = 8; i < dim - 8; i++) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    let seed = hashSeed(value);
    const nextBit = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed & 0x40000000) !== 0;
    };

    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= dim - 8;
        const inBottomLeft = r >= dim - 8 && c < 8;
        const inCenterEmblem = r >= 8 && r <= 12 && c >= 8 && c <= 12;
        const isTiming = r === 6 || c === 6;
        if (!inTopLeft && !inTopRight && !inBottomLeft && !inCenterEmblem && !isTiming) {
          matrix[r][c] = nextBit();
        }
      }
    }

    return matrix;
  }, [value]);

  const dim = grid.length;
  const cellSize = 100 / dim;

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-2xl bg-white p-3 border border-[#E6E0D4]"
      style={{ width: size, height: size }}
      aria-label={`Kode QR untuk ${value}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {grid.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize * 0.92}
                height={cellSize * 0.92}
                rx={cellSize * 0.22}
                fill="#0F2A1E"
              />
            ) : null
          )
        )}
      </svg>
      {/* Center NusaTrace Emblem */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-9 h-9 rounded-full bg-[#1B4332] border-[3px] border-white flex items-center justify-center shadow-sm">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        </div>
      </div>
    </div>
  );
};
