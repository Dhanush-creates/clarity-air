import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Wind, User, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

function PasswordStrength({ password }: { password: string }) {
  const strength = !password ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;
  const labels = ['', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors = ['', '#ef4444', '#eab308', '#22c55e', '#22d3ee'];

  if (!password) return null;

  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex-1 h-1 rounded-full transition-all"
            style={{ background: i <= strength ? colors[strength] : 'rgba(255,255,255,0.08)' }} />
        ))}
      </div>
      <span className="text-[11px] font-mono" style={{ color: colors[strength] }}>{labels[strength]}</span>
    </div>
  );
}

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', city: '' });
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register(form.email, form.password, form.name || undefined);
      toast.success('Account created');
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#080c10' }}>
      {/* Left decorative (same as login) */}
      <div
        className="hidden lg:flex flex-col items-center justify-center w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #080c10 0%, #0f1f2e 100%)', borderRight: '1px solid rgba(34,211,238,0.08)' }}
      >
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(34,211,238,1) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative flex items-center justify-center mb-10">
          {[1, 2, 3].map(i => (
            <div key={i} className="absolute rounded-full border"
              style={{ width: i * 100, height: i * 100, borderColor: 'rgba(34,211,238,0.3)', animation: `radarPulse 3s ease-out ${(i - 1)}s infinite` }} />
          ))}
          <div className="w-16 h-16 rounded-full flex items-center justify-center z-10"
            style={{ background: 'rgba(34,211,238,0.2)', border: '2px solid rgba(34,211,238,0.5)' }}>
            <Wind size={28} className="text-cyan-400" />
          </div>
        </div>

        <h1 className="text-5xl font-display font-bold mb-3 text-center">
          <span className="text-foreground">Air</span><span className="text-cyan-400">Pulse</span>
        </h1>
        <p className="text-muted-foreground text-center mb-10 text-lg">Real-time air quality intelligence</p>

        <div className="space-y-3">
          {['✓ Live AQI from 1000+ monitoring stations', '✓ AI-powered 14-day predictions', '✓ Instant alerts on your phone'].map(f => (
            <div key={f} className="text-sm text-muted-foreground flex gap-2">
              <span style={{ color: '#22c55e' }}>{f.split(' ')[0]}</span>
              <span>{f.slice(2)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-full bg-cyan-400/20 border border-cyan-400/40 flex items-center justify-center">
              <Wind size={16} className="text-cyan-400" />
            </div>
            <span className="text-xl font-display font-bold"><span className="text-foreground">Air</span><span className="text-cyan-400">Pulse</span></span>
          </div>

          <h2 className="text-3xl font-display font-bold text-foreground mb-1">Create account</h2>
          <p className="text-muted-foreground text-sm mb-8">Start monitoring air quality today</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" placeholder="Full Name" className="input-dark pl-10" value={form.name} onChange={set('name')} />
            </div>

            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="email" placeholder="Email address" className="input-dark pl-10" value={form.email} onChange={set('email')} />
            </div>

            <div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Password"
                  className="input-dark pl-10 pr-10"
                  value={form.password}
                  onChange={set('password')}
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <PasswordStrength password={form.password} />
            </div>

            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="password" placeholder="Confirm Password" className="input-dark pl-10" value={form.confirm} onChange={set('confirm')} />
            </div>

            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="text" placeholder="Your city" className="input-dark pl-10" value={form.city} onChange={set('city')} />
              </div>
              <button type="button"
                className="px-3 py-2.5 text-xs rounded-input flex items-center gap-1.5 flex-shrink-0 transition-all"
                style={{ background: '#141e2d', border: '1px solid rgba(34,211,238,0.15)', color: '#64748b', whiteSpace: 'nowrap' }}>
                <MapPin size={11} /> Detect
              </button>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <div
                className="w-4 h-4 rounded border flex items-center justify-center mt-0.5 flex-shrink-0 transition-all"
                style={{ borderColor: agreed ? '#22d3ee' : '#334155', background: agreed ? '#22d3ee' : 'transparent' }}
                onClick={() => setAgreed(!agreed)}
              >
                {agreed && <span className="text-[#080c10] text-xs font-bold">✓</span>}
              </div>
              <span className="text-sm text-muted-foreground leading-relaxed">
                I agree to the{' '}
                <span className="text-cyan-400 cursor-pointer hover:text-cyan-300 transition-colors">Terms of Service</span>
                {' '}and{' '}
                <span className="text-cyan-400 cursor-pointer hover:text-cyan-300 transition-colors">Privacy Policy</span>
              </span>
            </label>

            <button type="submit" className="btn-amber w-full py-3 text-sm font-semibold" disabled={!agreed || submitting}>
              {submitting ? 'Creating…' : 'Create Account'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 text-xs text-muted-foreground" style={{ background: '#080c10' }}>or sign up with</span>
            </div>
          </div>

          <button
            className="w-full py-3 text-sm font-semibold rounded-btn transition-all flex items-center justify-center gap-2"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f1f5f9' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <NavLink to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors">Sign in →</NavLink>
          </p>
        </div>
      </div>
    </div>
  );
}
