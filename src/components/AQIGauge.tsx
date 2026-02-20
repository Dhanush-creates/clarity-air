import { useEffect, useRef, useState } from 'react';
import { getAQIColor, getAQILevel } from '@/data/mockData';

interface AQIGaugeProps {
  aqi: number;
  size?: number;
}

export function AQIGauge({ aqi, size = 240 }: AQIGaugeProps) {
  const [displayAqi, setDisplayAqi] = useState(0);
  const [needleAngle, setNeedleAngle] = useState(-90);
  const animatedRef = useRef(false);

  const maxAqi = 300;
  const pct = Math.min(aqi / maxAqi, 1);
  // Semicircle: from -180deg to 0deg (left to right)
  const targetAngle = -180 + pct * 180;

  useEffect(() => {
    if (animatedRef.current) return;
    animatedRef.current = true;

    // Count up animation
    let start: number | null = null;
    const duration = 1400;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayAqi(Math.round(ease * aqi));
      setNeedleAngle(-180 + ease * pct * 180);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [aqi, pct]);

  const cx = size / 2;
  const cy = size * 0.62;
  const r = size * 0.38;
  const strokeW = size * 0.085;

  // Arc segments for colored bands
  const segments = [
    { from: 0, to: 50, color: '#22c55e' },
    { from: 50, to: 100, color: '#eab308' },
    { from: 100, to: 150, color: '#f97316' },
    { from: 150, to: 200, color: '#ef4444' },
    { from: 200, to: 250, color: '#8b5cf6' },
    { from: 250, to: 300, color: '#7c2d12' },
  ];

  function polarToXY(angleDeg: number, radius: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  }

  function describeArc(fromAqi: number, toAqi: number) {
    const startAngle = -180 + (fromAqi / maxAqi) * 180;
    const endAngle = -180 + (toAqi / maxAqi) * 180;
    const start = polarToXY(startAngle, r);
    const end = polarToXY(endAngle, r);
    const large = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`;
  }

  // Needle
  const needlePt = polarToXY(needleAngle, r * 0.85);

  const color = getAQIColor(aqi);
  const level = getAQILevel(aqi);

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.72} viewBox={`0 0 ${size} ${size * 0.72}`}>
        {/* Background track */}
        <path
          d={describeArc(0, 300)}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeW}
          strokeLinecap="butt"
        />

        {/* Colored segments */}
        {segments.map(seg => (
          <path
            key={seg.from}
            d={describeArc(seg.from, seg.to)}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeW}
            strokeLinecap="butt"
            opacity={0.85}
          />
        ))}

        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needlePt.x}
          y2={needlePt.y}
          stroke="#f1f5f9"
          strokeWidth={size * 0.012}
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 4px rgba(241,245,249,0.6))' }}
        />
        {/* Needle hub */}
        <circle cx={cx} cy={cy} r={size * 0.025} fill="#f1f5f9" />
        <circle cx={cx} cy={cy} r={size * 0.012} fill="#080c10" />

        {/* Center AQI display */}
        <text
          x={cx}
          y={cy - r * 0.15}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size * 0.14}
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fill={color}
          style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
        >
          {displayAqi}
        </text>
        <text
          x={cx}
          y={cy + r * 0.08}
          textAnchor="middle"
          fontSize={size * 0.055}
          fontFamily="DM Sans, sans-serif"
          fill="#64748b"
          fontWeight="500"
        >
          AQI
        </text>
        <text
          x={cx}
          y={cy + r * 0.22}
          textAnchor="middle"
          fontSize={size * 0.038}
          fontFamily="DM Sans, sans-serif"
          fill="#64748b"
        >
          US EPA Standard
        </text>
      </svg>

      {/* Legend */}
      <div className="flex gap-1 mt-1 flex-wrap justify-center">
        {[
          { label: 'Good', color: '#22c55e' },
          { label: 'Moderate', color: '#eab308' },
          { label: 'Sens.', color: '#f97316' },
          { label: 'Unhealthy', color: '#ef4444' },
          { label: 'Very', color: '#8b5cf6' },
          { label: 'Hazard.', color: '#7c2d12' },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
            <span className="text-[9px] text-muted-foreground font-mono">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
