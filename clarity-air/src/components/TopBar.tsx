import { useState, useRef, useEffect } from 'react';
import { Search, Bell, RefreshCw, X } from 'lucide-react';
import { cities as mockCities, notifications as mockNotifications, getAQIColor } from '@/data/mockData';
import { aqi, notificationsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/history': 'Historical Data',
  '/predict': 'AI Prediction',
  '/alerts': 'Alert Settings',
  '/profile': 'User Profile',
};

interface TopBarProps {
  pathname: string;
  onCityChange?: (city: string, state: string) => void;
}

export function TopBar({ pathname, onCityChange }: TopBarProps) {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [stations, setStations] = useState<Array<{ name: string; state?: string; aqi?: number }>>(mockCities);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; message: string; time: string; read: boolean }>>(mockNotifications);
  const [lastUpdated] = useState('2 min ago');
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aqi.stations().then(res => {
      setStations((res.stations || []).map(s => ({ name: s.name, aqi: undefined })));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    notificationsApi.list(true).then(res => {
      setNotifications((res.notifications || []).map(n => ({
        id: n.id,
        title: n.title,
        message: n.body || '',
        time: n.created_at ? new Date(n.created_at).toLocaleString() : '—',
        read: !!n.read_at,
      })));
    }).catch(() => {});
  }, [user]);

  const filtered = search.length > 0
    ? stations.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.state || '').toLowerCase().includes(search.toLowerCase())
      )
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const title = pageTitles[pathname] || 'AirPulse';

  return (
    <header
      className="fixed top-0 left-[240px] right-0 h-[60px] flex items-center gap-4 px-6 z-30"
      style={{ background: 'rgba(8,12,16,0.95)', borderBottom: '1px solid rgba(34,211,238,0.08)', backdropFilter: 'blur(12px)' }}
    >
      {/* Title */}
      <h1 className="text-base font-display font-bold text-foreground w-32 shrink-0">{title}</h1>

      {/* Search */}
      <div className="flex-1 max-w-md relative" ref={searchRef}>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search city... (e.g. Chennai, Mumbai)"
            className="input-dark pl-9 pr-4 py-2 text-sm h-9 w-full"
            value={search}
            onChange={e => { setSearch(e.target.value); setShowSearch(true); }}
            onFocus={() => setShowSearch(true)}
          />
        </div>

        {showSearch && filtered.length > 0 && (
          <div
            className="absolute top-full mt-1 w-full rounded-card overflow-hidden z-50 shadow-card"
            style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.15)' }}
          >
            {filtered.map(city => (
              <button
                key={city.name}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-cyan-400/10 transition-colors"
                onClick={() => {
                  onCityChange?.(city.name, city.state);
                  setSearch('');
                  setShowSearch(false);
                }}
              >
                <span className="text-foreground">{city.name}{city.state ? `, ${city.state}` : ''}</span>
                {city.aqi != null && (
                  <span className="font-mono text-xs font-bold" style={{ color: getAQIColor(city.aqi) }}>
                    AQI {city.aqi}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3 ml-auto">
        <span className="text-xs text-muted-foreground hidden sm:flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse-glow" />
          Updated {lastUpdated}
        </span>

        <button className="p-2 rounded-lg text-muted-foreground hover:text-cyan-400 hover:bg-cyan-400/10 transition-all">
          <RefreshCw size={15} />
        </button>

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            className="relative p-2 rounded-lg text-muted-foreground hover:text-cyan-400 hover:bg-cyan-400/10 transition-all"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={16} />
            {notifications.length > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white font-bold flex items-center justify-center">
              {notifications.length}
            </span>
          )}
          </button>

          {showNotifs && (
            <div
              className="absolute right-0 top-full mt-2 w-80 rounded-card overflow-hidden z-50 shadow-card"
              style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.15)' }}
            >
              <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: 'rgba(34,211,238,0.08)' }}>
                <span className="font-display font-semibold text-sm text-foreground">Notifications</span>
                <button onClick={() => setShowNotifs(false)} className="text-muted-foreground hover:text-foreground">
                  <X size={14} />
                </button>
              </div>
              {notifications.map(n => (
                <div key={n.id} className="px-4 py-3 hover:bg-white/5 transition-colors border-b" style={{ borderColor: 'rgba(34,211,238,0.06)' }}>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                      <p className="text-xs text-muted-foreground/60 mt-1">{n.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
