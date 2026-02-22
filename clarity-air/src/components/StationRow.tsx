import { getAQIColor, getAQILevel } from '@/data/mockData';

interface StationRowProps {
  station: { id: string; name: string; aqi: number };
  onClick?: () => void;
  index: number;
}

export function StationRow({ station, onClick, index }: StationRowProps) {
  const color = getAQIColor(station.aqi);
  const level = getAQILevel(station.aqi);

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/5 transition-all group"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-xs text-muted-foreground font-mono w-4">{index}.</span>
        <span className="text-sm text-foreground font-medium group-hover:text-cyan-400 transition-colors">
          {station.name}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono font-bold text-sm" style={{ color }}>
          {station.aqi}
        </span>
        <div
          className="w-2 h-2 rounded-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>
    </button>
  );
}
