import React from 'react';

export type ShapeType = 'circle' | 'rect' | 'cup';

interface FractionShapeProps {
  num: number;
  den: number;
  shape: ShapeType;
  color?: 'sky' | 'amber' | 'emerald';
  size?: number;
  interactive?: boolean;
  shadedMask?: boolean[];
  onToggleSlice?: (index: number) => void;
  kpkDenominator?: number;
  showKpkLines?: boolean;
  label?: string;
}

const COLOR_MAP = {
  sky: {
    fill: '#0284c7',
    fillLight: '#e0f2fe',
    stroke: '#0369a1',
    water: '#0ea5e9',
    text: 'text-sky-700',
  },
  amber: {
    fill: '#d97706',
    fillLight: '#fef3c7',
    stroke: '#b45309',
    water: '#f59e0b',
    text: 'text-amber-700',
  },
  emerald: {
    fill: '#059669',
    fillLight: '#d1fae5',
    stroke: '#047857',
    water: '#10b981',
    text: 'text-emerald-700',
  },
};

export const FractionShape: React.FC<FractionShapeProps> = ({
  num,
  den,
  shape,
  color = 'sky',
  size = 200,
  interactive = false,
  shadedMask,
  onToggleSlice,
  kpkDenominator,
  showKpkLines = false,
  label,
}) => {
  const palette = COLOR_MAP[color];
  const safeDen = Math.max(1, Math.min(24, den));
  const safeNum = Math.max(0, Math.min(safeDen, num));

  const isSliceShaded = (index: number) => {
    if (shadedMask && shadedMask.length === safeDen) {
      return shadedMask[index];
    }
    return index < safeNum;
  };

  if (shape === 'circle') {
    const cx = 100;
    const cy = 100;
    const r = 86;

    const slices = Array.from({ length: safeDen }, (_, i) => {
      if (safeDen === 1) {
        const shaded = isSliceShaded(0);
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={shaded ? palette.fill : '#f8fafc'}
            stroke="#cbd5e1"
            strokeWidth={2}
            className={interactive ? 'cursor-pointer transition-opacity hover:opacity-90' : ''}
            onClick={() => interactive && onToggleSlice?.(0)}
          />
        );
      }

      const startAngle = (i * 2 * Math.PI) / safeDen - Math.PI / 2;
      const endAngle = ((i + 1) * 2 * Math.PI) / safeDen - Math.PI / 2;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      const shaded = isSliceShaded(i);

      return (
        <path
          key={i}
          d={d}
          fill={shaded ? palette.fill : '#f8fafc'}
          stroke="#94a3b8"
          strokeWidth={1.75}
          className={
            interactive
              ? 'cursor-pointer transition-all duration-150 hover:brightness-95'
              : 'transition-colors duration-200'
          }
          onClick={() => interactive && onToggleSlice?.(i)}
        />
      );
    });

    const kpkLines =
      showKpkLines && kpkDenominator && kpkDenominator > safeDen && kpkDenominator <= 60
        ? Array.from({ length: kpkDenominator }, (_, k) => {
            const angle = (k * 2 * Math.PI) / kpkDenominator - Math.PI / 2;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            return (
              <line
                key={`kpk-${k}`}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="#0f172a"
                strokeOpacity={0.28}
                strokeWidth={1}
                strokeDasharray="3 3"
                pointerEvents="none"
              />
            );
          })
        : null;

    return (
      <div className="flex flex-col items-center gap-2">
        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          role="img"
          aria-label={label ?? `Visualisasi lingkaran pecahan ${safeNum} per ${safeDen}`}
          className="select-none drop-shadow-xs"
        >
          <circle cx={cx} cy={cy} r={r + 2} fill="none" stroke="#cbd5e1" strokeWidth={2} />
          {slices}
          {kpkLines}
          <circle cx={cx} cy={cy} r={3.5} fill="#475569" pointerEvents="none" />
        </svg>
        {label && <span className="text-xs font-medium text-slate-600">{label}</span>}
      </div>
    );
  }

  if (shape === 'rect') {
    const width = 220;
    const height = 100;
    const padding = 8;
    const innerW = width - padding * 2;
    const innerH = height - padding * 2;
    const cellW = innerW / safeDen;

    const kpkLines =
      showKpkLines && kpkDenominator && kpkDenominator > safeDen && kpkDenominator <= 60
        ? Array.from({ length: kpkDenominator - 1 }, (_, k) => {
            const x = padding + ((k + 1) * innerW) / kpkDenominator;
            return (
              <line
                key={`kpk-${k}`}
                x1={x}
                y1={padding}
                x2={x}
                y2={padding + innerH}
                stroke="#0f172a"
                strokeOpacity={0.3}
                strokeWidth={1}
                strokeDasharray="3 3"
                pointerEvents="none"
              />
            );
          })
        : null;

    return (
      <div className="flex flex-col items-center gap-2 w-full">
        <svg
          width={Math.max(size, 220)}
          height={Math.round(Math.max(size, 220) * (height / width))}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={label ?? `Visualisasi batang persegi panjang pecahan ${safeNum} per ${safeDen}`}
          className="select-none max-w-full"
        >
          <rect
            x={padding - 1}
            y={padding - 1}
            width={innerW + 2}
            height={innerH + 2}
            rx={6}
            fill="#ffffff"
            stroke="#94a3b8"
            strokeWidth={2}
          />
          {Array.from({ length: safeDen }, (_, i) => {
            const shaded = isSliceShaded(i);
            return (
              <rect
                key={i}
                x={padding + i * cellW}
                y={padding}
                width={cellW}
                height={innerH}
                fill={shaded ? palette.fill : '#f8fafc'}
                stroke="#94a3b8"
                strokeWidth={1.5}
                className={
                  interactive
                    ? 'cursor-pointer transition-all duration-150 hover:brightness-95'
                    : 'transition-colors duration-200'
                }
                onClick={() => interactive && onToggleSlice?.(i)}
              />
            );
          })}
          {kpkLines}
        </svg>
        {label && <span className="text-xs font-medium text-slate-600">{label}</span>}
      </div>
    );
  }

  // 'cup' (Gelas Ukur Air)
  const cupX = 52;
  const cupY = 20;
  const cupW = 96;
  const cupH = 152;
  const unitH = cupH / safeDen;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        role="img"
        aria-label={label ?? `Visualisasi gelas ukur pecahan ${safeNum} per ${safeDen}`}
        className="select-none"
      >
        {/* Cup body background */}
        <rect
          x={cupX}
          y={cupY}
          width={cupW}
          height={cupH}
          rx={8}
          fill="#f8fafc"
          stroke="#64748b"
          strokeWidth={2.5}
        />
        {/* Segments from bottom up */}
        {Array.from({ length: safeDen }, (_, i) => {
          const segIndexFromBottom = safeDen - 1 - i;
          const shaded = isSliceShaded(segIndexFromBottom);
          const yPos = cupY + i * unitH;
          return (
            <g key={i}>
              <rect
                x={cupX + 2}
                y={yPos + 1}
                width={cupW - 4}
                height={Math.max(1, unitH - 1.5)}
                fill={shaded ? palette.water : 'transparent'}
                fillOpacity={shaded ? 0.85 : 0}
                className={interactive ? 'cursor-pointer hover:fill-sky-200/40' : ''}
                onClick={() => interactive && onToggleSlice?.(segIndexFromBottom)}
              />
              {i > 0 && (
                <line
                  x1={cupX}
                  y1={yPos}
                  x2={cupX + 22}
                  y2={yPos}
                  stroke="#64748b"
                  strokeWidth={1.5}
                  pointerEvents="none"
                />
              )}
              {i > 0 && (
                <line
                  x1={cupX + 24}
                  y1={yPos}
                  x2={cupX + cupW}
                  y2={yPos}
                  stroke="#cbd5e1"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  pointerEvents="none"
                />
              )}
            </g>
          );
        })}
        {/* Rim */}
        <line
          x1={cupX - 6}
          y1={cupY}
          x2={cupX + cupW + 6}
          y2={cupY}
          stroke="#475569"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      </svg>
      {label && <span className="text-xs font-medium text-slate-600">{label}</span>}
    </div>
  );
};
