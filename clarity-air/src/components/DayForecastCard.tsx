import { getAQIColor, getAQILevel, DayPrediction } from '@/data/mockData';
import { Sun, Cloud, CloudRain } from 'lucide-react';

interface DayForecastCardProps {
  day: DayPrediction;
  delay?: number;
}

export function DayForecastCard({ day, delay = 0 }: DayForecastCardProps) {
  const color = getAQIColor(day.aqi);
  const level = getAQILevel(day.aqi);

  const WeatherIcon = day.weather === 'sunny' ? Sun : day.weather === 'rainy' ? CloudRain : Cloud;

  return (
    <div
      className="glass-card p-4 flex flex-col items-center gap-2 min-w-[120px] transition-all hover:scale-[1.02]"
      style={{
        borderTop: `3px solid ${color}`,
        border: `1px solid ${color}20`,
        borderTopWidth: 3,
        animationDelay: `${delay}ms`,
      }}
    >
      <div className="flex flex-col items-center">
        <span className="font-display font-bold text-foreground text-sm">{day.day}</span>
        <span className="text-xs text-muted-foreground">{day.date}</span>
      </div>

      <WeatherIcon size={20} className="text-muted-foreground" />

      <div
        className="text-2xl font-mono font-bold"
        style={{ color, textShadow: `0 0 10px ${color}60` }}
      >
        {day.aqi}
      </div>

      <span
        className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-center font-mono"
        style={{ background: `${color}20`, color, border: `1px solid ${color}30` }}
      >
        {level === 'Unhealthy for Sensitive' ? 'UFS' : level}
      </span>

      <div className="text-[10px] text-muted-foreground font-mono text-center">
        {day.minAqi}–{day.maxAqi}
      </div>
    </div>
  );
}
