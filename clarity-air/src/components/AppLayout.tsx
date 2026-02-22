import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppLayoutProps {
  children: ReactNode;
  onCityChange?: (city: string, state: string) => void;
}

export function AppLayout({ children, onCityChange }: AppLayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen" style={{ background: '#080c10' }}>
      <Sidebar />
      <TopBar pathname={location.pathname} onCityChange={onCityChange} />
      <main
        className="ml-[240px] mt-[60px] p-6 min-h-[calc(100vh-60px)]"
        style={{ background: '#080c10' }}
      >
        {children}
      </main>
    </div>
  );
}
