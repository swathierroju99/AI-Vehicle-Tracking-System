import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Shield, Activity, MapPin, AlertTriangle, Users, BarChart3, Bell, 
  FileText, Car, Zap, Eye, Menu, X, ChevronRight, CheckCircle,
  TrendingUp, Navigation, Clock, Cpu, LogOut, Settings, Home,
  Truck, Radio, Database, Lock
} from 'lucide-react';

type Page = 'home' | 'dashboard' | 'tracking' | 'prediction' | 'driver' | 
  'speed' | 'emergency' | 'notifications' | 'reports' | 'admin' | 'analytics' | 'auth';

export function useNavigation() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  return { currentPage, setCurrentPage };
}

export { type Page };

export function Navbar({ currentPage, setCurrentPage }: { currentPage: Page; setCurrentPage: (p: Page) => void }) {
  const { user, profile, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'tracking', label: 'Live Tracking' },
    { id: 'prediction', label: 'AI Prediction' },
    { id: 'analytics', label: 'Analytics' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled || currentPage !== 'home' 
        ? 'bg-slate-900/95 backdrop-blur-md border-b border-blue-900/50 shadow-lg shadow-blue-950/20' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => setCurrentPage('home')} className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/40 group-hover:shadow-blue-500/60 transition-shadow">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-sm sm:text-base">
              <span className="text-blue-400">Smart</span>Track AI
            </span>
          </button>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <button
                key={link.id}
                onClick={() => setCurrentPage(link.id as Page)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  currentPage === link.id 
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => setCurrentPage('notifications')}
                  className="relative p-2 text-slate-400 hover:text-white transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {(profile?.full_name || 'U')[0].toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm text-white">{profile?.full_name || 'User'}</span>
                </div>
                <button
                  onClick={signOut}
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setCurrentPage('auth')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-all duration-200 shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40"
              >
                Get Started
              </button>
            )}
            <button
              className="lg:hidden p-2 text-slate-400 hover:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden bg-slate-900/98 border-t border-blue-900/30 px-4 py-3 space-y-1">
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => { setCurrentPage(link.id as Page); setMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                currentPage === link.id 
                  ? 'bg-blue-600/20 text-blue-400' 
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

export function Sidebar({ currentPage, setCurrentPage }: { currentPage: Page; setCurrentPage: (p: Page) => void }) {
  const { profile } = useAuth();

  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'tracking', label: 'Live Tracking', icon: Navigation },
    { id: 'prediction', label: 'AI Prediction', icon: Cpu },
    { id: 'driver', label: 'Driver Monitor', icon: Eye },
    { id: 'speed', label: 'Speed Monitor', icon: Activity },
    { id: 'emergency', label: 'Emergency', icon: AlertTriangle },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'analytics', label: 'AI Analytics', icon: BarChart3 },
    ...(profile?.role === 'admin' ? [{ id: 'admin', label: 'Admin Panel', icon: Settings }] : []),
  ];

  return (
    <aside className="w-56 bg-slate-900 border-r border-blue-900/30 flex flex-col min-h-screen pt-16">
      <div className="flex-1 py-4 px-3 space-y-1">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setCurrentPage(id as Page)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentPage === id
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </div>
    </aside>
  );
}
