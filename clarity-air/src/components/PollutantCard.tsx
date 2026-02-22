import { getAQIColor, getAQILevel } from '@/data/mockData';

interface PollutantCardProps {
  name: string;
  value: number;
  unit: string;
  aqi: number;
  delay?: number;
}

export function PollutantCard({ name, value, unit, aqi, delay = 0 }: PollutantCardProps) {
  const color = getAQIColor(aqi);
  const level = getAQILevel(aqi);
  const maxMap: Record<string, number> = {
    'PM2.5': 150, 'PM10': 200, 'NO2': 200, 'O3': 200, 'CO': 5, 'SO2': 200,
  };
  const max = maxMap[name] || 200;
  const pct = Math.min((value / max) * 100, 100);

  return (
    <div
      className="glass-card p-4 flex flex-col gap-3 transition-all duration-300 hover:scale-[1.02]"
      style={{
        border: `1px solid ${color}25`,
        boxShadow: `0 0 20px ${color}10`,
        animationDelay: `${delay}ms`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono font-semibold">
          {name}
        </span>
      </div>

      <div>
        <span
          className="text-2xl font-mono font-bold leading-none"
          style={{ color, textShadow: `0 0 12px ${color}60` }}
        >
          {value}
        </span>
        <span className="text-[10px] text-muted-foreground ml-1 font-mono">{unit}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${pct}%`,
            background: color,
            boxShadow: `0 0 8px ${color}60`,
          }}
        />
      </div>

      <div className="flex items-center justify-end">
        <span
          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full font-mono"
          style={{ background: `${color}20`, color, border: `1px solid ${color}30` }}
        >
          {level === 'Unhealthy for Sensitive' ? 'UFS' : level}
        </span>
      </div>
    </div>
  );
}
