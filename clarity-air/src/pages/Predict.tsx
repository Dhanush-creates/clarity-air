import { useState, useEffect, useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { DayForecastCard } from '@/components/DayForecastCard';
import { predictions as mockPredictions, predictionChartData, getAQIColor } from '@/data/mockData';
import { predictApi } from '@/lib/api';
import { aqi } from '@/lib/api';
import {
  ComposedChart, Line, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine, Legend
} from 'recharts';
import { Brain, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

const pollutantPredictions = [
  { pollutant: 'AQI',   today: 167, t1: 162, t2: 175, t3: 198, t4: 143, t5: 112 },
  { pollutant: 'PM2.5', today: 67.3, t1: 64.1, t2: 69.8, t3: 78.2, t4: 55.6, t5: 43.2 },
  { pollutant: 'PM10',  today: 89.1, t1: 85.4, t2: 92.3, t3: 101.7, t4: 74.8, t5: 58.9 },
  { pollutant: 'NO2',   today: 34.2, t1: 32.8, t2: 36.1, t3: 39.4, t4: 28.7, t5: 22.3 },
  { pollutant: 'O3',    today: 112.4, t1: 108.7, t2: 115.3, t3: 124.8, t4: 95.6, t5: 78.4 },
];

export default function Predict() {
  const [city, setCity] = useState('Chennai');
  const [period, setPeriod] = useState<'3' | '7' | '14'>('7');
  const [showConfidence, setShowConfidence] = useState(true);
  const [predictions, setPredictions] = useState<Array<{ date: string; predicted_aqi: number; lower_bound?: number; upper_bound?: number }>>([]);
  const [historyForChart, setHistoryForChart] = useState<Array<{ recorded_at: string; aqi: number }>>([]);

  const days = period === '3' ? 3 : period === '14' ? 14 : 7;
  useEffect(() => {
    let cancelled = false;
    predictApi.get(city, days).then(res => {
      if (!cancelled) setPredictions(res.predictions || []);
    }).catch(() => { if (!cancelled) setPredictions([]); });
    return () => { cancelled = true; };
  }, [city, days]);

  useEffect(() => {
    let cancelled = false;
    aqi.history(city, 14).then(res => {
      if (!cancelled) setHistoryForChart((res.readings || []).map(r => ({ recorded_at: r.recorded_at, aqi: r.aqi })));
    }).catch(() => { if (!cancelled) setHistoryForChart([]); });
    return () => { cancelled = true; };
  }, [city]);

  const dayCards = useMemo(() => {
    if (predictions.length === 0) return mockPredictions;
    return predictions.map(p => ({
      day: new Date(p.date).toLocaleDateString('en', { weekday: 'short' }).slice(0, 3),
      date: new Date(p.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      aqi: Math.round(p.predicted_aqi),
      minAqi: Math.round(p.lower_bound ?? p.predicted_aqi),
      maxAqi: Math.round(p.upper_bound ?? p.predicted_aqi),
      weather: 'sunny' as const,
    }));
  }, [predictions]);

  const chartData = useMemo(() => {
    const hist = historyForChart.slice(-14).map(r => ({
      date: new Date(r.recorded_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      historical: r.aqi,
      predicted: null as number | null,
      lower: null as number | null,
      upper: null as number | null,
    }));
    const pred = predictions.map(p => ({
      date: new Date(p.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      historical: null as number | null,
      predicted: p.predicted_aqi,
      lower: p.lower_bound ?? null,
      upper: p.upper_bound ?? null,
    }));
    return [...hist, ...pred].length ? [...hist, ...pred] : predictionChartData;
  }, [historyForChart, predictions]);

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Top 2 cols */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Forecast Controls */}
          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-foreground mb-5">AI Forecast Settings</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block font-mono uppercase tracking-wider">City</label>
                  <select className="input-dark text-sm w-full" value={city} onChange={e => setCity(e.target.value)}>
                    <option>Chennai</option>
                    <option>Mumbai</option>
                    <option>Delhi</option>
                    <option>Bangalore</option>
                    <option>Kolkata</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block font-mono uppercase tracking-wider">Pollutant</label>
                  <select className="input-dark text-sm w-full">
                    <option>AQI</option>
                    <option>PM2.5</option>
                    <option>PM10</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block font-mono uppercase tracking-wider">Forecast Period</label>
                <div className="flex gap-2">
                  {(['3', '7', '14'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setPeriod(d)}
                      className="flex-1 py-2 rounded-btn text-sm font-mono font-semibold transition-all"
                      style={{
                        background: period === d ? '#f59e0b' : 'rgba(245,158,11,0.08)',
                        color: period === d ? '#080c10' : '#64748b',
                        border: `1px solid ${period === d ? '#f59e0b' : 'rgba(245,158,11,0.2)'}`,
                      }}
                    >
                      {d} Days
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-lg w-fit"
                  style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)' }}
                >
                  <Brain size={14} className="text-purple-400" />
                  <span className="text-xs text-purple-400 font-mono font-semibold">Prophet ML Model</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div
                    className="relative w-10 h-5 rounded-full transition-all cursor-pointer"
                    style={{ background: showConfidence ? '#22d3ee' : '#141e2d', border: '1px solid rgba(34,211,238,0.3)' }}
                    onClick={() => setShowConfidence(!showConfidence)}
                  >
                    <div
                      className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
                      style={{ left: showConfidence ? 'calc(100% - 18px)' : '2px' }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground">Show Confidence Interval</span>
                </label>
              </div>

              <button className="btn-amber w-full py-3">Generate Forecast →</button>
            </div>
          </div>

          {/* Model Accuracy */}
          <div className="glass-card p-5">
            <h3 className="font-display font-semibold text-foreground mb-5">Model Performance</h3>

            <div className="space-y-4">
              {[
                { label: 'MAE (Mean Abs Error)', value: '12.4 AQI units', badge: 'Good', badgeColor: '#22c55e' },
                { label: 'RMSE', value: '18.7', badge: 'Fair', badgeColor: '#eab308' },
                { label: 'Accuracy', value: '84.3%', badge: 'High', badgeColor: '#22c55e' },
              ].map(m => (
                <div key={m.label} className="flex items-center justify-between p-3 rounded-lg"
                  style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.08)' }}>
                  <div>
                    <p className="text-xs text-muted-foreground font-mono">{m.label}</p>
                    <p className="text-base font-mono font-bold text-foreground mt-0.5">{m.value}</p>
                  </div>
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-full font-mono"
                    style={{ background: `${m.badgeColor}20`, color: m.badgeColor, border: `1px solid ${m.badgeColor}40` }}
                  >
                    {m.badge}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              Trained on 365 days of historical data. Predictions update every 6 hours.
            </p>

            <div
              className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg"
              style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.08)' }}
            >
              <span className="text-[10px] text-muted-foreground font-mono">Data source:</span>
              <span className="text-[10px] text-cyan-400 font-mono font-semibold">NASA POWER + WAQI Historical</span>
            </div>
          </div>
        </div>

        {/* Prediction Chart */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display font-semibold text-foreground">AQI Forecast Chart</h3>
            <div
              className="flex items-center gap-1.5 px-2 py-1 rounded"
              style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}
            >
              <AlertTriangle size={11} className="text-red-400" />
              <span className="text-[10px] text-red-400 font-mono font-bold">⚠ Peak: AQI 198 on Feb 24</span>
            </div>
          </div>

          <div className="flex gap-4 mb-4 flex-wrap">
            {[
              { color: '#22d3ee', label: 'Historical', dash: '' },
              { color: '#f59e0b', label: 'Predicted', dash: '5 5' },
              { color: '#8b5cf6', label: 'Confidence Interval', dash: '', opacity: 0.25 },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <svg width="20" height="8">
                  <line x1="0" y1="4" x2="20" y2="4"
                    stroke={l.color} strokeWidth="2"
                    strokeDasharray={l.dash}
                    opacity={l.opacity || 1}
                  />
                </svg>
                <span className="text-xs text-muted-foreground font-mono">{l.label}</span>
              </div>
            ))}
          </div>

          <ResponsiveContainer width="100%" height={360}>
            <ComposedChart data={predictionChartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
              <defs>
                <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.2)', borderRadius: 8, fontSize: 12, fontFamily: 'JetBrains Mono', color: '#f1f5f9' }}
                labelStyle={{ color: '#64748b', marginBottom: 4 }}
              />

              {/* Today divider */}
              <ReferenceLine x="Feb 21 (Today)" stroke="rgba(255,255,255,0.3)" strokeDasharray="5 5"
                label={{ value: 'Today', fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} />

              {showConfidence && (
                <Area dataKey="upper" fill="url(#confGrad)" stroke="none" isAnimationActive={false} />
              )}
              {showConfidence && (
                <Area dataKey="lower" fill="#080c10" stroke="none" isAnimationActive={false} />
              )}

              <Line type="monotone" dataKey="historical" stroke="#22d3ee" strokeWidth={2}
                dot={{ r: 2, fill: '#22d3ee' }} activeDot={{ r: 4 }} connectNulls={false} name="Historical" />
              <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={2}
                strokeDasharray="6 3" dot={{ r: 2, fill: '#f59e0b' }} activeDot={{ r: 4 }} connectNulls={false} name="Predicted" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Day Forecast Cards */}
        <div>
          <h3 className="font-display font-semibold text-foreground mb-4">7-Day Outlook</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {dayCards.map((day, i) => (
              <div key={day.date} className="animate-fade-up flex-shrink-0"
                style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                <DayForecastCard day={day} />
              </div>
            ))}
          </div>
        </div>

        {/* Pollutant Prediction Table */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(34,211,238,0.08)' }}>
            <h3 className="font-display font-semibold text-foreground">Pollutant Predictions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(34,211,238,0.08)', background: '#141e2d' }}>
                  {['Pollutant', 'Today', 'Feb 22', 'Feb 23', 'Feb 24', 'Feb 25'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pollutantPredictions.map((row, i) => {
                  const vals = [row.t1, row.t2, row.t3, row.t4, row.t5];
                  return (
                    <tr key={row.pollutant} style={{ borderBottom: '1px solid rgba(34,211,238,0.05)', background: i % 2 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                      <td className="px-4 py-3 text-sm font-mono font-bold text-cyan-400">{row.pollutant}</td>
                      <td className="px-4 py-3 text-sm font-mono text-foreground">{row.today}</td>
                      {vals.map((v, j) => {
                        const prev = j === 0 ? row.today : vals[j - 1];
                        const up = v > prev;
                        return (
                          <td key={j} className="px-4 py-3 text-sm font-mono">
                            <span className={up ? 'text-red-400' : 'text-green-400'} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              {v}
                              {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
