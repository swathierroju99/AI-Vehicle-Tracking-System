import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Fuel, Battery, Wifi, WifiOff, Activity, Navigation, Filter, Check, CheckCheck } from 'lucide-react';
import { supabase, Notification } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const SAMPLE_NOTIFICATIONS: Omit<Notification, 'user_id'>[] = [
  { id: '1', vehicle_id: 'v6', type: 'emergency', title: 'CRITICAL: Crash Detected', message: 'Vehicle RJ-06-KL-2345 crash detected at lat 26.9124, lng 75.7873. Emergency services being contacted.', severity: 'critical', read: false, created_at: new Date(Date.now() - 120000).toISOString() },
  { id: '2', vehicle_id: 'v2', type: 'overspeed', title: 'Overspeed Alert', message: 'MH-02-CD-5678 exceeding speed limit: 95 km/h in 60 km/h zone. Driver: Priya Singh.', severity: 'warning', read: false, created_at: new Date(Date.now() - 480000).toISOString() },
  { id: '3', vehicle_id: 'v6', type: 'driver_fatigue', title: 'Driver Fatigue Warning', message: 'High fatigue score detected (71%) for driver Vikram Das in vehicle RJ-06-KL-2345.', severity: 'warning', read: false, created_at: new Date(Date.now() - 900000).toISOString() },
  { id: '4', vehicle_id: 'v4', type: 'engine_failure', title: 'Engine Temperature Critical', message: 'KA-04-GH-3456 engine temperature above safe threshold: 115°C. Immediate inspection required.', severity: 'error', read: true, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '5', vehicle_id: 'v6', type: 'fuel_low', title: 'Low Fuel Alert', message: 'Vehicle RJ-06-KL-2345 fuel level critically low at 18%. Nearest station: 12km away.', severity: 'warning', read: true, created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '6', vehicle_id: 'v4', type: 'battery_low', title: 'Low Battery Warning', message: 'KA-04-GH-3456 battery level at 38%. Vehicle may go offline soon.', severity: 'warning', read: true, created_at: new Date(Date.now() - 10800000).toISOString() },
  { id: '7', vehicle_id: 'v4', type: 'vehicle_offline', title: 'Vehicle Offline', message: 'KA-04-GH-3456 has gone offline. Last known location: Bangalore, Karnataka.', severity: 'error', read: true, created_at: new Date(Date.now() - 14400000).toISOString() },
  { id: '8', vehicle_id: 'v3', type: 'accident_risk', title: 'High Accident Risk', message: 'AI model predicts 72% accident probability for DL-03-EF-9012. Suggest driver rest.', severity: 'warning', read: true, created_at: new Date(Date.now() - 18000000).toISOString() },
];

const ICON_MAP: Record<string, React.ElementType> = {
  emergency: AlertTriangle,
  overspeed: Activity,
  vehicle_offline: WifiOff,
  engine_failure: AlertTriangle,
  driver_fatigue: Bell,
  fuel_low: Fuel,
  battery_low: Battery,
  route_deviation: Navigation,
  accident_risk: AlertTriangle,
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: 'border-l-red-500 bg-red-950/10',
  error: 'border-l-orange-500 bg-orange-950/10',
  warning: 'border-l-amber-500 bg-amber-950/5',
  info: 'border-l-blue-500 bg-blue-950/5',
};

const BADGE_COLORS: Record<string, string> = {
  critical: 'bg-red-500/15 text-red-400 border-red-500/20',
  error: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  info: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS as Notification[]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) loadNotifications();
  }, [user]);

  async function loadNotifications() {
    setLoading(true);
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      setNotifications(data as Notification[]);
    }
    setLoading(false);
  }

  async function markRead(id: string) {
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));
    if (user) await supabase.from('notifications').update({ read: true }).eq('id', id);
  }

  async function markAllRead() {
    setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    if (user) await supabase.from('notifications').update({ read: true }).eq('user_id', user.id);
  }

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'critical') return n.severity === 'critical';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Notifications
            {unreadCount > 0 && (
              <span className="text-sm font-normal px-2 py-0.5 bg-blue-600 text-white rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time alerts and system notifications</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors hover:bg-white/5 rounded-lg border border-white/10"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {[['all', 'All'], ['unread', 'Unread'], ['critical', 'Critical']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === val
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No notifications</p>
          </div>
        ) : (
          filtered.map(n => {
            const Icon = ICON_MAP[n.type] || Bell;
            return (
              <div
                key={n.id}
                className={`flex items-start gap-4 p-4 rounded-xl border-l-4 border border-white/5 cursor-pointer transition-all hover:bg-white/3 ${SEVERITY_COLORS[n.severity]} ${n.read ? 'opacity-60' : ''}`}
                onClick={() => !n.read && markRead(n.id)}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${BADGE_COLORS[n.severity].split(' ').slice(0,1)[0]}`}>
                  <Icon className={`w-4 h-4 ${BADGE_COLORS[n.severity].split(' ')[1]}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-medium text-sm">{n.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded border ${BADGE_COLORS[n.severity]}`}>
                      {n.severity}
                    </span>
                    {!n.read && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-slate-400 text-sm">{n.message}</p>
                  <span className="text-xs text-slate-600 mt-1 block">{timeAgo(n.created_at)}</span>
                </div>
                {!n.read && (
                  <button
                    onClick={e => { e.stopPropagation(); markRead(n.id); }}
                    className="p-1.5 text-slate-600 hover:text-emerald-400 transition-colors"
                    title="Mark as read"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
