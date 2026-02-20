import { getAQIColor, getAQILevel } from '@/data/mockData';

interface AQIBadgeProps {
  aqi: number;
  size?: 'sm' | 'md' | 'lg';
  pulsing?: boolean;
  label?: string;
}

export function AQIBadge({ aqi, size = 'md', pulsing = false, label }: AQIBadgeProps) {
  const color = getAQIColor(aqi);
  const level = label || getAQILevel(aqi);

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full font-bold uppercase tracking-wider font-mono ${sizeClasses[size]}`}
      style={{
        background: `${color}20`,
        color,
        border: `1px solid ${color}40`,
      }}
    >
      {pulsing && (
        <span
          className="inline-block rounded-full animate-pulse-glow"
          style={{
            width: size === 'sm' ? 5 : size === 'md' ? 6 : 8,
            height: size === 'sm' ? 5 : size === 'md' ? 6 : 8,
            background: color,
            boxShadow: `0 0 6px ${color}`,
            flexShrink: 0,
          }}
        />
      )}
      {level}
    </span>
  );
}
