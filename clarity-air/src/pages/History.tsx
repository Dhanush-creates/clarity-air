import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { AQIBadge } from '@/components/AQIBadge';
import { weeklyAQI, monthlyAQI, historyTableData, getAQIColor, getAQILevel } from '@/data/mockData';
import { aqi } from '@/lib/api';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine
} from 'recharts';
import { Download, ChevronUp, ChevronDown } from 'lucide-react';

const pollutantOptions = ['AQI', 'PM2.5', 'PM10', 'NO2', 'O3', 'CO', 'SO2'];
const pollutantColors: Record<string, string> = {
  AQI: '#22d3ee', 'PM2.5': '#f59e0b', PM10: '#22c55e',
  NO2: '#8b5cf6', O3: '#f97316', CO: '#ef4444', SO2: '#e879f9',
};

const periodOptions = ['Today', 'Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Custom'];

export default function History() {
  const [city, setCity] = useState('Chennai');
  const [period, setPeriod] = useState('Last 7 Days');
  const [selected, setSelected] = useState<string[]>(['AQI', 'PM2.5']);
  const [sortCol, setSortCol] = useState<string>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [readings, setReadings] = useState<Array<{ recorded_at: string; aqi: number; pm25?: number; pm10?: number; no2?: number; o3?: number; co?: number; so2?: number }>>([]);

  const days = period === 'Last 30 Days' ? 30 : period === 'Last 7 Days' ? 7 : 1;
  useEffect(() => {
    let cancelled = false;
    aqi.history(city, days).then(res => {
      if (!cancelled) setReadings(res.readings || []);
    }).catch(() => { if (!cancelled) setReadings([]); });
    return () => { cancelled = true; };
  }, [city, days]);

  const tableData = readings.length > 0
    ? readings
        .map(r => ({
          date: new Date(r.recorded_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).replace(/ /g, ' '),
          aqi: r.aqi,
          pm25: r.pm25 ?? '—',
          pm10: r.pm10 ?? '—',
          no2: r.no2 ?? '—',
          o3: r.o3 ?? '—',
          co: r.co ?? '—',
          so2: r.so2 ?? '—',
        }))
    : historyTableData;

  const chartData = readings.length > 0
    ? (period === 'Last 30 Days' ? readings : readings.slice(-7)).map(r => ({
        date: new Date(r.recorded_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        aqi: r.aqi,
        pm25: r.pm25,
        pm10: r.pm10,
      }))
    : period === 'Last 30 Days' ? monthlyAQI : weeklyAQI;

  const togglePollutant = (p: string) => {
    setSelected(prev =>
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    );
  };

  const SortIcon = ({ col }: { col: string }) => (
    <span className="inline-flex flex-col ml-1">
      <ChevronUp size={10} className={sortCol === col && sortDir === 'asc' ? 'text-cyan-400' : 'text-muted-foreground'} />
      <ChevronDown size={10} className={sortCol === col && sortDir === 'desc' ? 'text-cyan-400' : 'text-muted-foreground'} />
    </span>
  );

  const rowsPerPage = 8;
  const totalPages = Math.ceil(tableData.length / rowsPerPage);
  const pageData = tableData.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const stats = [
    { label: 'Average AQI', value: '134', sub: period },
    { label: 'Worst Day', value: 'Feb 18', sub: 'AQI 201 • Very Unhealthy', color: '#8b5cf6' },
    { label: 'Best Day', value: 'Feb 15', sub: 'AQI 47 • Good', color: '#22c55e' },
    { label: 'Days Unhealthy', value: '4 out of 7', sub: 'AQI > 150', color: '#ef4444' },
  ];

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Filter Bar */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-4">
          {/* City */}
          <select className="input-dark text-sm w-40 cursor-pointer" value={city} onChange={e => setCity(e.target.value)}>
            <option>Chennai</option>
            <option>Mumbai</option>
            <option>Delhi</option>
            <option>Bangalore</option>
            <option>Kolkata</option>
          </select>

          {/* Period */}
          <select
            className="input-dark text-sm w-40 cursor-pointer"
            value={period}
            onChange={e => setPeriod(e.target.value)}
          >
            {periodOptions.map(o => <option key={o}>{o}</option>)}
          </select>

          {/* Pollutant chips */}
          <div className="flex flex-wrap gap-1.5">
            {pollutantOptions.map(p => (
              <button
                key={p}
                onClick={() => togglePollutant(p)}
                className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold transition-all"
                style={{
                  background: selected.includes(p) ? `${pollutantColors[p]}25` : 'rgba(255,255,255,0.05)',
                  color: selected.includes(p) ? pollutantColors[p] : '#64748b',
                  border: `1px solid ${selected.includes(p) ? pollutantColors[p] + '60' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                {p}
              </button>
            ))}
          </div>

          <button className="ml-auto btn-outline-cyan text-sm flex items-center gap-1.5">
            <Download size={13} />
            Export CSV
          </button>
        </div>

        {/* Main Chart */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Historical Trends</h3>
            <div className="flex gap-3 flex-wrap">
              {selected.map(p => (
                <div key={p} className="flex items-center gap-1.5">
                  <div className="w-6 h-0.5 rounded-full" style={{ background: pollutantColors[p] }} />
                  <span className="text-xs text-muted-foreground font-mono">{p}</span>
                </div>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={360}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
              <defs>
                {/* Zone bands */}
                <linearGradient id="zoneGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.03} />
                  <stop offset="50%" stopColor="#eab308" stopOpacity={0.03} />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />

              {/* AQI zone reference lines */}
              {[50, 100, 150, 200].map(v => (
                <ReferenceLine key={v} y={v} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              ))}

              <Tooltip
                contentStyle={{
                  background: '#141e2d',
                  border: '1px solid rgba(34,211,238,0.2)',
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: 'JetBrains Mono',
                  color: '#f1f5f9',
                }}
                labelStyle={{ color: '#64748b', marginBottom: 6 }}
              />

              {selected.includes('AQI') && (
                <Line type="monotone" dataKey="aqi" stroke={pollutantColors.AQI} strokeWidth={2}
                  dot={{ r: 3, fill: pollutantColors.AQI }} activeDot={{ r: 5 }} name="AQI" />
              )}
              {selected.includes('PM2.5') && (
                <Line type="monotone" dataKey="pm25" stroke={pollutantColors['PM2.5']} strokeWidth={2}
                  dot={{ r: 3, fill: pollutantColors['PM2.5'] }} activeDot={{ r: 5 }} name="PM2.5" />
              )}
              {selected.includes('PM10') && (
                <Line type="monotone" dataKey="pm10" stroke={pollutantColors['PM10']} strokeWidth={2}
                  dot={{ r: 3, fill: pollutantColors['PM10'] }} activeDot={{ r: 5 }} name="PM10" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(34,211,238,0.08)', background: '#141e2d' }}>
                  {['Date', 'AQI', 'PM2.5', 'PM10', 'NO2', 'O3', 'CO', 'SO2', 'Status'].map(col => (
                    <th
                      key={col}
                      className="text-left px-4 py-3 text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-cyan-400 transition-colors select-none"
                      onClick={() => {
                        setSortCol(col.toLowerCase());
                        setSortDir(d => d === 'asc' ? 'desc' : 'asc');
                      }}
                    >
                      {col} <SortIcon col={col.toLowerCase()} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageData.map((row, i) => (
                  <tr
                    key={row.date}
                    className="transition-colors hover:bg-white/[0.02]"
                    style={{
                      borderBottom: '1px solid rgba(34,211,238,0.05)',
                      background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                    }}
                  >
                    <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{row.date}</td>
                    <td className="px-4 py-3 text-sm font-mono font-bold" style={{ color: getAQIColor(row.aqi) }}>{row.aqi}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.pm25}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.pm10}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.no2}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.o3}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.co}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.so2}</td>
                    <td className="px-4 py-3">
                      <AQIBadge aqi={row.aqi} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid rgba(34,211,238,0.08)' }}>
            <span className="text-xs text-muted-foreground font-mono">
              Showing {(page - 1) * rowsPerPage + 1}–{Math.min(page * rowsPerPage, tableData.length)} of {tableData.length} rows
            </span>
            <div className="flex gap-1">
              <button
                className="px-3 py-1 text-xs rounded font-mono transition-all disabled:opacity-40"
                style={{ background: '#141e2d', color: '#64748b', border: '1px solid rgba(34,211,238,0.12)' }}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  className="w-7 h-7 text-xs rounded font-mono transition-all"
                  style={{
                    background: page === i + 1 ? '#22d3ee' : '#141e2d',
                    color: page === i + 1 ? '#080c10' : '#64748b',
                    border: `1px solid ${page === i + 1 ? '#22d3ee' : 'rgba(34,211,238,0.12)'}`,
                  }}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="px-3 py-1 text-xs rounded font-mono transition-all disabled:opacity-40"
                style={{ background: '#141e2d', color: '#64748b', border: '1px solid rgba(34,211,238,0.12)' }}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="glass-card p-5 animate-fade-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
            >
              <p className="text-xs text-muted-foreground mb-2">{s.label}</p>
              <p className="text-xl font-display font-bold" style={{ color: s.color || '#f1f5f9' }}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

      </div>
    </AppLayout>
  );
}
