import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, History, Sparkles, Bell, User, LogOut, Wind
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { userProfile } from '@/data/mockData';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: History, label: 'History', path: '/history' },
  { icon: Sparkles, label: 'Predict', path: '/predict' },
  { icon: Bell, label: 'Alerts', path: '/alerts', badge: 3 },
  { icon: User, label: 'Profile', path: '/profile' },
];

export function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const displayName = (user?.full_name as string) || (user?.email as string)?.split('@')[0] || userProfile.name;
  const initials = displayName ? displayName.split(/\s+/).map((n: string) => n[0]).slice(0, 2).join('').toUpperCase() : (userProfile.initials as string);

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] flex flex-col z-40"
      style={{ background: '#080c10', borderRight: '1px solid rgba(34,211,238,0.08)' }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="w-7 h-7 rounded-full bg-cyan-400 flex items-center justify-center flex-shrink-0 shadow-glow-cyan">
          <Wind size={14} className="text-surface-deep" />
        </div>
        <span className="text-xl font-display font-bold">
          <span className="text-foreground">Air</span>
          <span className="text-cyan-400">Pulse</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1 mt-2">
        {navItems.map(({ icon: Icon, label, path, badge }) => {
          const isActive = path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(path);

          return (
            <NavLink
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group ${
                isActive
                  ? 'text-cyan-400 bg-cyan-400/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
              style={isActive ? { boxShadow: 'inset 3px 0 0 #22d3ee' } : {}}
            >
              <Icon size={18} className={isActive ? 'text-cyan-400' : 'text-muted-foreground group-hover:text-foreground'} />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className="text-xs bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center font-mono font-bold">
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 pb-5 mt-auto">
        <div className="flex items-center gap-3 p-3 rounded-lg"
          style={{ background: '#0f1620', border: '1px solid rgba(34,211,238,0.08)' }}>
          <div className="w-9 h-9 rounded-full bg-cyan-400/20 border border-cyan-400/30 flex items-center justify-center flex-shrink-0">
            <span className="text-cyan-400 text-xs font-display font-bold">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate font-display">{user ? displayName : 'Guest'}</p>
            <p className="text-xs text-muted-foreground truncate">{user ? userProfile.plan : 'Sign in to save data'}</p>
          </div>
          {user ? (
            <button type="button" onClick={logout} className="text-muted-foreground hover:text-red-400 transition-colors p-1 rounded" title="Sign out">
              <LogOut size={14} />
            </button>
          ) : (
            <NavLink to="/login" className="text-muted-foreground hover:text-cyan-400 transition-colors p-1 rounded">
              <LogOut size={14} />
            </NavLink>
          )}
        </div>
      </div>
    </aside>
  );
}
