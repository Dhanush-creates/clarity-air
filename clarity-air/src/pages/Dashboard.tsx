import { useState, useMemo, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { AQIGauge } from '@/components/AQIGauge';
import { AQIBadge } from '@/components/AQIBadge';
import { PollutantCard } from '@/components/PollutantCard';
import { StationRow } from '@/components/StationRow';
import {
  currentCityData, stations as mockStations, hourlyAQI24h, weeklyAQI, monthlyAQI,
  activeAlerts, cities as mockCities, getAQIColor, getAQILevel
} from '@/data/mockData';
import { aqi } from '@/lib/api';
import {
  Wind, Droplets, Thermometer, AlertTriangle, ChevronRight
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Area, AreaChart
} from 'recharts';

const healthBars = [
  { label: 'Respiratory Risk', value: 78, color: '#ef4444' },
  { label: 'Cardiovascular', value: 45, color: '#f97316' },
  { label: 'Eye Irritation', value: 60, color: '#eab308' },
  { label: 'General Wellness', value: 35, color: '#22c55e' },
];

function buildCityFromLive(live: { city_name: string; aqi: number; pm25?: number; pm10?: number; no2?: number; o3?: number; co?: number; so2?: number; recorded_at?: string }) {
  const aqi = live.aqi;
  return {
    city: live.city_name,
    state: '',
    aqi,
    status: getAQILevel(aqi),
    timestamp: live.recorded_at ? new Date(live.recorded_at).toLocaleString() : '—',
    wind: '—',
    humidity: '—',
    temperature: '—',
    healthRecommendation: aqi <= 50 ? 'Good — enjoy outdoor activities.' : aqi <= 100 ? 'Moderate — unusually sensitive people should consider limiting prolonged outdoor exertion.' : aqi <= 150 ? 'Sensitive groups should reduce outdoor exertion.' : 'Sensitive groups should avoid outdoor activities. General public should limit prolonged outdoor exertion.',
    pollutants: {
      pm25: { value: live.pm25 ?? 0, unit: 'μg/m³', aqi: live.pm25 ?? aqi },
      pm10: { value: live.pm10 ?? 0, unit: 'μg/m³', aqi: live.pm10 ?? aqi },
      no2: { value: live.no2 ?? 0, unit: 'μg/m³', aqi: live.no2 ?? aqi },
      o3: { value: live.o3 ?? 0, unit: 'μg/m³', aqi: live.o3 ?? aqi },
      co: { value: live.co ?? 0, unit: 'ppm', aqi: live.co ?? aqi },
      so2: { value: live.so2 ?? 0, unit: 'μg/m³', aqi: live.so2 ?? aqi },
    },
  };
}

export default function Dashboard() {
  const [selectedCityName, setSelectedCityName] = useState('Chennai');
  const [liveData, setLiveData] = useState<ReturnType<typeof buildCityFromLive> | null>(null);
  const [historyReadings, setHistoryReadings] = useState<Array<{ aqi: number; recorded_at: string }>>([]);
  const [timeRange, setTimeRange] = useState<'24H' | '7D' | '30D'>('24H');

  const city = liveData ?? currentCityData;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await aqi.live(selectedCityName);
        if (cancelled) return;
        if (!('error' in res) && res.aqi != null) setLiveData(buildCityFromLive(res));
      } catch {
        if (!cancelled) setLiveData(null);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedCityName]);

  useEffect(() => {
    let cancelled = false;
    const days = timeRange === '24H' ? 1 : timeRange === '7D' ? 7 : 30;
    (async () => {
      try {
        const res = await aqi.history(selectedCityName, days);
        if (!cancelled) setHistoryReadings(res.readings || []);
      } catch {
        if (!cancelled) setHistoryReadings([]);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedCityName, timeRange]);

  const chartData = useMemo(() => {
    if (timeRange === '24H' && historyReadings.length > 0) {
      const last = historyReadings.slice(-24);
      return last.map((r, i) => ({ label: `${i}:00`, aqi: r.aqi }));
    }
    if ((timeRange === '7D' || timeRange === '30D') && historyReadings.length > 0) {
      const byDay = new Map<string, number[]>();
      historyReadings.forEach(r => {
        const d = r.recorded_at.slice(0, 10);
        if (!byDay.has(d)) byDay.set(d, []);
        byDay.get(d)!.push(r.aqi);
      });
      return Array.from(byDay.entries()).map(([date, aqs]) => ({ label: date.slice(5), aqi: Math.round(aqs.reduce((a, b) => a + b, 0) / aqs.length) }));
    }
    return timeRange === '24H'
      ? hourlyAQI24h.map(d => ({ label: d.hour, aqi: d.aqi }))
      : timeRange === '7D'
      ? weeklyAQI.map(d => ({ label: d.date, aqi: d.aqi }))
      : monthlyAQI.map(d => ({ label: d.date, aqi: d.aqi }));
  }, [timeRange, historyReadings]);

  const alertIconColors = { error: '#ef4444', warning: '#f97316', info: '#eab308' };

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Row 1 — Hero AQI */}
        <div
          className="glass-card p-6 animate-fade-up"
          style={{ animationDelay: '0ms', animationFillMode: 'both' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left */}
            <div className="space-y-4">
              <div>
                <h2 className="text-3xl font-display font-bold text-foreground">
                  {city.city}, <span className="text-muted-foreground text-xl">{city.state}</span>
                </h2>
                <p className="text-sm text-muted-foreground mt-1">{city.timestamp}</p>
              </div>

              <AQIBadge aqi={city.aqi} size="lg" pulsing />

              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                {city.healthRecommendation}
              </p>

              <div className="flex flex-wrap gap-2 mt-2">
                {[
                  { icon: Wind, label: city.wind },
                  { icon: Droplets, label: city.humidity },
                  { icon: Thermometer, label: city.temperature },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.12)', color: '#94a3b8' }}
                  >
                    <Icon size={12} className="text-cyan-400" />
                    {label}
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Gauge */}
            <div className="flex justify-center">
              <AQIGauge aqi={city.aqi} size={260} />
            </div>
          </div>
        </div>

        {/* Row 2 — Pollutant Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { name: 'PM2.5', value: city.pollutants.pm25.value, unit: 'μg/m³', aqi: city.pollutants.pm25.aqi },
            { name: 'PM10', value: city.pollutants.pm10.value, unit: 'μg/m³', aqi: city.pollutants.pm10.aqi },
            { name: 'NO2', value: city.pollutants.no2.value, unit: 'μg/m³', aqi: city.pollutants.no2.aqi },
            { name: 'O3', value: city.pollutants.o3.value, unit: 'μg/m³', aqi: city.pollutants.o3.aqi },
            { name: 'CO', value: city.pollutants.co.value, unit: 'ppm', aqi: city.pollutants.co.aqi },
            { name: 'SO2', value: city.pollutants.so2.value, unit: 'μg/m³', aqi: city.pollutants.so2.aqi },
          ].map((p, i) => (
            <div
              key={p.name}
              className="animate-fade-up"
              style={{ animationDelay: `${i * 60 + 100}ms`, animationFillMode: 'both' }}
            >
              <PollutantCard {...p} delay={i * 60} />
            </div>
          ))}
        </div>

        {/* Row 3 — Chart + Stations */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
          {/* Chart */}
          <div
            className="glass-card p-5 animate-fade-up"
            style={{ animationDelay: '400ms', animationFillMode: 'both' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-foreground">Today's AQI Trend</h3>
              <div className="flex gap-1">
                {(['24H', '7D', '30D'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTimeRange(t)}
                    className="px-3 py-1 rounded text-xs font-mono font-semibold transition-all"
                    style={{
                      background: timeRange === t ? '#22d3ee' : 'rgba(34,211,238,0.08)',
                      color: timeRange === t ? '#080c10' : '#64748b',
                      border: `1px solid ${timeRange === t ? '#22d3ee' : 'rgba(34,211,238,0.15)'}`,
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                <defs>
                  <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 300]}
                />
                <Tooltip
                  contentStyle={{
                    background: '#141e2d',
                    border: '1px solid rgba(34,211,238,0.2)',
                    borderRadius: 8,
                    fontSize: 12,
                    fontFamily: 'JetBrains Mono',
                    color: '#f1f5f9',
                  }}
                  formatter={(val: number) => [`AQI: ${val}`, '']}
                  labelStyle={{ color: '#64748b', marginBottom: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  fill="url(#aqiGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#22d3ee', stroke: '#080c10', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Stations */}
          <div
            className="glass-card p-5 animate-fade-up"
            style={{ animationDelay: '500ms', animationFillMode: 'both' }}
          >
            <h3 className="font-display font-semibold text-foreground mb-4">Monitoring Stations</h3>
            <div className="space-y-1">
              {mockStations.map((s, i) => (
                <StationRow key={s.id} station={s} index={i + 1} onClick={() => {}} />
              ))}
            </div>
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(34,211,238,0.08)' }}>
              <button className="btn-outline-cyan text-sm w-full flex items-center justify-center gap-1.5">
                View on Map <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Row 4 — Alerts + Health */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Active Alerts */}
          <div
            className="glass-card p-5 animate-fade-up"
            style={{ animationDelay: '600ms', animationFillMode: 'both' }}
          >
            <h3 className="font-display font-semibold text-foreground mb-4">Active Alerts</h3>
            <div className="space-y-3">
              {activeAlerts.map(alert => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{
                    background: '#141e2d',
                    borderLeft: `3px solid ${alert.color}`,
                    border: `1px solid ${alert.color}20`,
                    borderLeftWidth: 3,
                  }}
                >
                  <AlertTriangle size={15} style={{ color: alert.color, flexShrink: 0, marginTop: 1 }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(34,211,238,0.08)' }}>
              <NavLink to="/alerts" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                Manage Alerts <ChevronRight size={14} />
              </NavLink>
            </div>
          </div>

          {/* Health Index */}
          <div
            className="glass-card p-5 animate-fade-up"
            style={{ animationDelay: '700ms', animationFillMode: 'both' }}
          >
            <h3 className="font-display font-semibold text-foreground mb-4">Today's Health Risk</h3>
            <div className="space-y-4">
              {healthBars.map(bar => (
                <div key={bar.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-muted-foreground">{bar.label}</span>
                    <span className="text-sm font-mono font-bold" style={{ color: bar.color }}>{bar.value}%</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${bar.value}%`,
                        background: bar.color,
                        boxShadow: `0 0 8px ${bar.color}50`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 p-3 rounded-lg"
              style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.08)' }}>
              🩺 Wear N95 mask if going outside today
            </p>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
