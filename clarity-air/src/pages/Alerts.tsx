import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { alertsData, notificationHistory, Alert } from '@/data/mockData';
import { alertsApi } from '@/lib/api';
import { toast } from 'sonner';
import { Bell, Mail, MessageSquare, Trash2, Pencil, Plus } from 'lucide-react';

const channelIcons = { browser: Bell, email: Mail, whatsapp: MessageSquare };
const channelLabels = { browser: 'Browser', email: 'Email', whatsapp: 'WhatsApp' };
const freqLabels = { once: 'Once', hourly: 'Every hour', every6h: 'Every 6hrs' };
const freqToMinutes: Record<string, number> = { once: 60 * 24, hourly: 60, every6h: 360 };
const conditionToOperator: Record<string, string> = { greater: 'gt', less: 'lt', equal: 'eq' };
const operatorToCondition: Record<string, string> = { gt: 'greater', gte: 'greater', lt: 'less', lte: 'less', eq: 'equal' };

const statusColors = { Delivered: '#22c55e', Failed: '#ef4444', Pending: '#eab308' };

function mapApiAlertToUi(a: Record<string, unknown>): Alert {
  return {
    id: String(a.id),
    pollutant: String(a.pollutant || 'AQI'),
    condition: (operatorToCondition[String(a.operator)] || 'greater') as 'greater' | 'less' | 'equal',
    threshold: Number(a.threshold),
    unit: String(a.pollutant) === 'CO' ? 'ppm' : String(a.pollutant) === 'AQI' ? 'AQI' : 'μg/m³',
    city: String(a.city_name),
    channels: [
      a.notify_browser && 'browser',
      a.notify_email && 'email',
      a.notify_whatsapp && 'whatsapp',
    ].filter(Boolean) as ('browser' | 'email' | 'whatsapp')[],
    frequency: (a.frequency_minutes === 360 ? 'every6h' : a.frequency_minutes === 60 ? 'hourly' : 'once') as 'once' | 'hourly' | 'every6h',
    active: Boolean(a.is_active),
    lastTriggered: '—',
    timesTriggeredToday: 0,
    borderColor: '#ef4444',
  };
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>(alertsData);
  const [loading, setLoading] = useState(true);

  const loadAlerts = useCallback(async () => {
    try {
      const res = await alertsApi.list();
      setAlerts((res.alerts || []).map(mapApiAlertToUi));
    } catch {
      setAlerts(alertsData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  // Form state
  const [form, setForm] = useState({
    city: 'Chennai',
    pollutant: 'AQI',
    condition: 'greater',
    threshold: 150,
    unit: 'AQI',
    channels: ['browser', 'email'] as string[],
    frequency: 'every6h',
    active: true,
  });

  const deleteAlert = async (id: string) => {
    try {
      await alertsApi.delete(id);
      setAlerts(prev => prev.filter(a => a.id !== id));
      toast.success('Alert deleted');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    }
  };
  const toggleAlert = async (id: string) => {
    const a = alerts.find(x => x.id === id);
    if (!a) return;
    try {
      await alertsApi.update(id, { is_active: !a.active });
      setAlerts(prev => prev.map(x => x.id === id ? { ...x, active: !x.active } : x));
      toast.success(a.active ? 'Alert paused' : 'Alert active');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const toggleChannel = (ch: string) => {
    setForm(prev => ({
      ...prev,
      channels: prev.channels.includes(ch)
        ? prev.channels.filter(c => c !== ch)
        : [...prev.channels, ch],
    }));
  };

  const conditionText = form.condition === 'greater' ? 'exceeds' : form.condition === 'less' ? 'falls below' : 'equals';

  const stats = [
    { label: 'Active Alerts', value: alerts.filter(a => a.active).length, color: '#ef4444' },
    { label: 'Alerts Today', value: 7, color: '#f59e0b' },
    { label: 'Sent This Week', value: 23, color: '#22d3ee' },
    { label: 'Alert Channels', value: 3, sub: 'Email, Browser, WhatsApp', color: '#22c55e' },
  ];

  return (
    <AppLayout>
      <div className="space-y-5">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div key={s.label} className="glass-card p-5 animate-fade-up"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">{s.label}</p>
              <p className="text-3xl font-display font-bold" style={{ color: s.color }}>{s.value}</p>
              {s.sub && <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>}
            </div>
          ))}
        </div>

        {/* Create Alert */}
        <div className="glass-card p-5">
          <h3 className="font-display font-semibold text-foreground mb-5 flex items-center gap-2">
            <Plus size={16} className="text-cyan-400" />
            Create New Alert
          </h3>

          <div className="space-y-4">
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">City / Location</label>
                <select className="input-dark text-sm w-full" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}>
                  <option>Chennai</option>
                  <option>Mumbai</option>
                  <option>Delhi</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">Pollutant</label>
                <select className="input-dark text-sm w-full" value={form.pollutant} onChange={e => setForm(f => ({ ...f, pollutant: e.target.value }))}>
                  {['AQI', 'PM2.5', 'PM10', 'NO2', 'O3', 'CO', 'SO2'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">Condition</label>
                <select className="input-dark text-sm w-full" value={form.condition} onChange={e => setForm(f => ({ ...f, condition: e.target.value }))}>
                  <option value="greater">Greater than</option>
                  <option value="less">Less than</option>
                  <option value="equal">Equal to</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">Threshold</label>
                <input
                  type="number"
                  className="input-dark text-sm w-full font-mono"
                  value={form.threshold}
                  onChange={e => setForm(f => ({ ...f, threshold: +e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">Unit</label>
                <div className="input-dark text-sm py-2.5 text-muted-foreground font-mono">{form.pollutant === 'CO' ? 'ppm' : form.pollutant === 'AQI' ? 'AQI' : 'μg/m³'}</div>
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">Channels</label>
                <div className="flex gap-2">
                  {(['browser', 'email', 'whatsapp'] as const).map(ch => {
                    const Icon = channelIcons[ch];
                    const active = form.channels.includes(ch);
                    return (
                      <button
                        key={ch}
                        onClick={() => toggleChannel(ch)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-btn text-xs font-semibold transition-all"
                        style={{
                          background: active ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.04)',
                          color: active ? '#22d3ee' : '#64748b',
                          border: `1px solid ${active ? 'rgba(34,211,238,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        }}
                      >
                        <Icon size={12} />
                        {channelLabels[ch]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1.5 block">Frequency</label>
                <div className="flex gap-2">
                  {(['once', 'hourly', 'every6h'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setForm(prev => ({ ...prev, frequency: f }))}
                      className="flex-1 py-2 text-xs rounded-btn font-semibold transition-all"
                      style={{
                        background: form.frequency === f ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.04)',
                        color: form.frequency === f ? '#22d3ee' : '#64748b',
                        border: `1px solid ${form.frequency === f ? 'rgba(34,211,238,0.4)' : 'rgba(255,255,255,0.08)'}`,
                      }}
                    >
                      {freqLabels[f]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 4 */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <div
                  className="relative w-10 h-5 rounded-full transition-all"
                  style={{ background: form.active ? '#22c55e' : '#141e2d', border: '1px solid rgba(255,255,255,0.1)' }}
                  onClick={() => setForm(f => ({ ...f, active: !f.active }))}
                >
                  <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
                    style={{ left: form.active ? 'calc(100% - 18px)' : '2px' }} />
                </div>
                <span className="text-sm text-muted-foreground">Active</span>
              </label>
              <button
                className="btn-amber px-5 py-2.5 text-sm"
                onClick={async () => {
                  try {
                    await alertsApi.create({
                      city_name: form.city,
                      pollutant: form.pollutant === 'AQI' ? 'aqi' : form.pollutant.toLowerCase().replace('.', ''),
                      operator: conditionToOperator[form.condition] || 'gt',
                      threshold: form.threshold,
                      frequency_minutes: freqToMinutes[form.frequency] ?? 60,
                      notify_email: form.channels.includes('email'),
                      notify_whatsapp: form.channels.includes('whatsapp'),
                      notify_browser: form.channels.includes('browser'),
                    });
                    toast.success('Alert created');
                    loadAlerts();
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : 'Create failed');
                  }
                }}
              >
                Create Alert
              </button>
            </div>

            {/* Preview */}
            <div className="p-3 rounded-lg text-sm text-muted-foreground"
              style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.12)' }}>
              <span className="text-cyan-400 font-mono text-xs">Preview:</span>
              <p className="mt-1">
                When <span className="text-foreground font-semibold">{form.pollutant}</span> in{' '}
                <span className="text-foreground font-semibold">{form.city}</span>{' '}
                {conditionText}{' '}
                <span className="text-foreground font-semibold">{form.threshold} {form.pollutant === 'CO' ? 'ppm' : form.pollutant === 'AQI' ? 'AQI' : 'μg/m³'}</span>,
                notify via{' '}
                <span className="text-foreground font-semibold">
                  {form.channels.map(c => channelLabels[c as keyof typeof channelLabels]).join(' + ')}
                </span>{' '}
                <span className="text-foreground font-semibold">{freqLabels[form.frequency as keyof typeof freqLabels]}</span>
              </p>
            </div>
          </div>
        </div>

        {/* My Alerts */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-display font-semibold text-foreground">My Alerts</h3>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(34,211,238,0.15)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.3)' }}>
              {alerts.filter(a => a.active).length} active
            </span>
          </div>

          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <div
                key={alert.id}
                className="glass-card p-4 animate-slide-right"
                style={{
                  animationDelay: `${i * 80}ms`,
                  animationFillMode: 'both',
                  borderLeft: `3px solid ${alert.borderColor}`,
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-semibold text-foreground text-sm">
                        {alert.pollutant} {alert.condition === 'greater' ? '>' : alert.condition === 'less' ? '<' : '='} {alert.threshold} {alert.unit} — {alert.city}
                      </span>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full font-mono"
                        style={{
                          background: alert.active ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)',
                          color: alert.active ? '#22c55e' : '#f59e0b',
                          border: `1px solid ${alert.active ? 'rgba(34,197,94,0.3)' : 'rgba(245,158,11,0.3)'}`,
                        }}
                      >
                        {alert.active ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {alert.channels.map(ch => {
                          const Icon = channelIcons[ch as keyof typeof channelIcons];
                          return (
                            <div key={ch} className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Icon size={11} />
                              {channelLabels[ch as keyof typeof channelLabels]}
                            </div>
                          );
                        })}
                        <span className="text-muted-foreground/40">·</span>
                        <span className="text-xs text-muted-foreground font-mono">{freqLabels[alert.frequency]}</span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground mt-1.5">
                      Last triggered: <span className="text-foreground">{alert.lastTriggered}</span>
                      {alert.timesTriggeredToday > 0 && (
                        <> · <span className="text-foreground">{alert.timesTriggeredToday}× today</span></>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleAlert(alert.id)}
                      className="p-1.5 rounded hover:bg-white/10 transition-colors"
                      title={alert.active ? 'Pause' : 'Activate'}
                    >
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: alert.active ? '#22c55e' : '#64748b' }} />
                    </button>
                    <button className="p-1.5 rounded hover:bg-white/10 transition-colors text-muted-foreground hover:text-cyan-400">
                      <Pencil size={13} />
                    </button>
                    <button
                      className="p-1.5 rounded hover:bg-red-500/10 transition-colors text-muted-foreground hover:text-red-400"
                      onClick={() => deleteAlert(alert.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notification History */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(34,211,238,0.08)' }}>
            <h3 className="font-display font-semibold text-foreground">Notification History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(34,211,238,0.08)', background: '#141e2d' }}>
                  {['Time', 'City', 'Pollutant', 'Value', 'Threshold', 'Channel', 'Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {notificationHistory.map((row, i) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid rgba(34,211,238,0.05)', background: i % 2 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                    <td className="px-4 py-3 text-xs font-mono text-muted-foreground whitespace-nowrap">{row.time}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{row.city}</td>
                    <td className="px-4 py-3 text-sm font-mono text-cyan-400">{row.pollutant}</td>
                    <td className="px-4 py-3 text-sm font-mono text-foreground">{row.value}</td>
                    <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{row.threshold}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{row.channel}</td>
                    <td className="px-4 py-3">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full font-mono"
                        style={{
                          background: `${statusColors[row.status]}20`,
                          color: statusColors[row.status],
                          border: `1px solid ${statusColors[row.status]}40`,
                        }}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
