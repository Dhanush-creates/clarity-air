import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { userProfile } from '@/data/mockData';
import { users as usersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { MapPin, X, Plus, Crown } from 'lucide-react';

export default function Profile() {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [prefs, setPrefs] = useState(userProfile.preferences);
  const [cities, setCities] = useState(userProfile.cities);

  useEffect(() => {
    if (!authUser) return;
    usersApi.profile().then(setProfile).catch(() => setProfile(null));
  }, [authUser]);

  const displayName = (profile?.full_name as string) || (authUser?.full_name as string) || (userProfile.name as string);
  const displayEmail = (profile?.email as string) || (authUser?.email as string) || (userProfile.email as string);
  const initials = displayName ? displayName.split(/\s+/).map(n => n[0]).slice(0, 2).join('').toUpperCase() : (userProfile.initials as string);

  const togglePref = async (key: keyof typeof prefs) => {
    if (typeof prefs[key] !== 'boolean') return;
    const next = !prefs[key];
    setPrefs(prev => ({ ...prev, [key]: next }));
    const apiKey = key === 'emailNotifications' ? 'notify_email_default' : key === 'whatsappAlerts' ? 'notify_whatsapp_default' : null;
    if (apiKey) {
      try {
        await usersApi.updatePreferences({ [apiKey]: next });
        toast.success('Preferences saved');
      } catch {
        setPrefs(prev => ({ ...prev, [key]: prefs[key] }));
      }
    }
  };

  const removeCity = (name: string) => setCities(prev => prev.filter(c => c.name !== name));

  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <div
      className="relative w-10 h-5 rounded-full cursor-pointer transition-all flex-shrink-0"
      style={{ background: value ? '#22d3ee' : '#1e293b', border: '1px solid rgba(34,211,238,0.2)' }}
      onClick={onChange}
    >
      <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all shadow-sm"
        style={{ left: value ? 'calc(100% - 18px)' : '2px' }} />
    </div>
  );

  return (
    <AppLayout>
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5">

        {/* LEFT column */}
        <div className="space-y-4">
          {/* Profile card */}
          <div className="glass-card p-6 flex flex-col items-center text-center animate-fade-up" style={{ animationFillMode: 'both' }}>
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-display font-bold mb-4"
              style={{ background: 'rgba(34,211,238,0.15)', border: '2px solid rgba(34,211,238,0.3)', color: '#22d3ee' }}
            >
              {initials}
            </div>

            <h2 className="text-xl font-display font-bold text-foreground">{displayName}</h2>
            <p className="text-sm text-muted-foreground mt-1">{displayEmail}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Member since {userProfile.memberSince}</p>

            <span
              className="mt-3 text-xs font-mono font-bold px-3 py-1 rounded-full"
              style={{ border: '1px solid rgba(245,158,11,0.4)', color: '#f59e0b', background: 'rgba(245,158,11,0.1)' }}
            >
              {userProfile.plan}
            </span>

            <button className="btn-amber w-full mt-4 flex items-center justify-center gap-2 py-2.5 text-sm">
              <Crown size={14} /> Upgrade to Pro →
            </button>
            <button className="btn-outline-cyan w-full mt-2 text-sm py-2">Edit Profile</button>
          </div>

          {/* Stats card */}
          <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
            <h3 className="font-display font-semibold text-foreground text-sm mb-4">Account Stats</h3>
            {[
              { label: 'Total Alerts Set', value: userProfile.totalAlerts },
              { label: 'Cities Monitored', value: userProfile.citiesMonitored },
              { label: 'Reports Downloaded', value: userProfile.reportsDownloaded },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between py-2.5"
                style={{ borderBottom: '1px solid rgba(34,211,238,0.06)' }}>
                <span className="text-sm text-muted-foreground">{s.label}</span>
                <span className="font-mono font-bold text-cyan-400">{s.value}</span>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2.5">
              <span className="text-sm text-muted-foreground">Account Status</span>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-glow" />
                <span className="text-sm text-green-400 font-semibold">{userProfile.status}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT column */}
        <div className="space-y-4">
          {/* Notification Preferences */}
          <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '150ms', animationFillMode: 'both' }}>
            <h3 className="font-display font-semibold text-foreground mb-5">Notification Preferences</h3>
            <div className="space-y-4">
              {([
                { key: 'emailNotifications', label: 'Email Notifications' },
                { key: 'browserNotifications', label: 'Browser Notifications' },
                { key: 'whatsappAlerts', label: 'WhatsApp Alerts' },
                { key: 'dailySummary', label: 'Daily Summary Email' },
                { key: 'weeklyReport', label: 'Weekly Report' },
              ] as const).map(item => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{item.label}</span>
                  <Toggle value={!!prefs[item.key]} onChange={() => togglePref(item.key)} />
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(34,211,238,0.08)' }}>
              <p className="text-sm font-semibold text-foreground mb-3">AQI Unit</p>
              <div className="flex gap-3">
                {(['us', 'india', 'both'] as const).map(unit => (
                  <label key={unit} className="flex items-center gap-2 cursor-pointer">
                    <div
                      className="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all"
                      style={{ borderColor: prefs.aqiUnit === unit ? '#22d3ee' : '#334155' }}
                      onClick={() => setPrefs(p => ({ ...p, aqiUnit: unit }))}
                    >
                      {prefs.aqiUnit === unit && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                    </div>
                    <span className="text-sm text-muted-foreground">{unit === 'us' ? 'US AQI' : unit === 'india' ? 'India AQI (NAQI)' : 'Both'}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-5" style={{ borderTop: '1px solid rgba(34,211,238,0.08)' }}>
              <p className="text-sm font-semibold text-foreground mb-2">Default City</p>
              <div className="flex items-center gap-2">
                <input className="input-dark text-sm flex-1" value={prefs.defaultCity} readOnly />
                <button className="btn-outline-cyan text-sm px-3 py-2">Change</button>
              </div>
            </div>
          </div>

          {/* My Cities */}
          <div className="glass-card p-5 animate-fade-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
            <h3 className="font-display font-semibold text-foreground mb-4">My Cities</h3>
            <div className="flex flex-wrap gap-2">
              {cities.map(city => (
                <div
                  key={city.name}
                  className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium"
                  style={{
                    background: city.primary ? 'rgba(34,211,238,0.12)' : 'rgba(255,255,255,0.05)',
                    border: city.primary ? '1px solid rgba(34,211,238,0.3)' : '1px solid rgba(255,255,255,0.08)',
                    color: city.primary ? '#22d3ee' : '#94a3b8',
                  }}
                >
                  <MapPin size={12} />
                  {city.name}
                  {city.primary && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full"
                      style={{ background: 'rgba(34,211,238,0.2)', color: '#22d3ee' }}>
                      Primary
                    </span>
                  )}
                  {!city.primary && (
                    <button onClick={() => removeCity(city.name)} className="hover:text-red-400 transition-colors">
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
              <button
                className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm"
                style={{ border: '1px dashed rgba(34,211,238,0.25)', color: '#64748b' }}
              >
                <Plus size={12} /> Add City
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div
            className="glass-card p-5 animate-fade-up"
            style={{ border: '1px solid rgba(239,68,68,0.2)', animationDelay: '250ms', animationFillMode: 'both' }}
          >
            <h3 className="font-display font-semibold mb-4" style={{ color: '#ef4444' }}>Account</h3>
            <p className="text-xs text-muted-foreground mb-4">
              These actions are permanent and cannot be undone. Please proceed with caution.
            </p>
            <div className="flex gap-3">
              <button
                className="px-4 py-2 text-sm rounded-btn font-semibold transition-all"
                style={{ border: '1px solid rgba(255,255,255,0.15)', color: '#94a3b8', background: 'transparent' }}
              >
                Export My Data
              </button>
              <button
                className="px-4 py-2 text-sm rounded-btn font-semibold transition-all"
                style={{ border: '1px solid rgba(239,68,68,0.4)', color: '#ef4444', background: 'transparent' }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>

      </div>
    </AppLayout>
  );
}
