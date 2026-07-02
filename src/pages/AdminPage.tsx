import React, { useState, useEffect } from 'react';
import { Settings, Users, Car, Trash2, Edit, Plus, BarChart3, Activity, Shield, RefreshCw, AlertTriangle } from 'lucide-react';
import { supabase, Vehicle, Driver } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const ADMIN_STATS = [
  { label: 'Total Users', value: 48, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { label: 'Total Vehicles', value: 127, icon: Car, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  { label: 'Active Drivers', value: 89, icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { label: 'Incidents Today', value: 3, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
];

const SAMPLE_USERS = [
  { id: '1', name: 'Arjun Mehta', email: 'arjun@fleetco.com', role: 'fleet_manager', vehicles: 24, joined: '2024-01-15' },
  { id: '2', name: 'Sneha Rao', email: 'sneha@logistics.in', role: 'user', vehicles: 8, joined: '2024-03-22' },
  { id: '3', name: 'Kiran Patel', email: 'kiran@transco.com', role: 'user', vehicles: 15, joined: '2024-05-10' },
  { id: '4', name: 'Deepak Nair', email: 'deepak@safedrive.co', role: 'fleet_manager', vehicles: 32, joined: '2024-02-08' },
  { id: '5', name: 'Meena Sharma', email: 'meena@cargo.net', role: 'user', vehicles: 6, joined: '2024-06-01' },
];

const SAMPLE_LIVE_VEHICLES = [
  { id: '1', number: 'TN-01-AB-1234', driver: 'Rajesh Kumar', status: 'active', speed: 65, location: 'Chennai, TN' },
  { id: '2', number: 'MH-02-CD-5678', driver: 'Priya Singh', status: 'active', speed: 78, location: 'Mumbai, MH' },
  { id: '3', number: 'DL-03-EF-9012', driver: 'Amit Sharma', status: 'idle', speed: 0, location: 'Delhi, DL' },
  { id: '4', number: 'KA-04-GH-3456', driver: 'Suresh Patel', status: 'maintenance', speed: 0, location: 'Bangalore, KA' },
  { id: '5', number: 'RJ-06-KL-2345', driver: 'Vikram Das', status: 'emergency', speed: 112, location: 'Jaipur, RJ' },
];

export default function AdminPage() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<'overview' | 'users' | 'vehicles'>('overview');
  const [users, setUsers] = useState(SAMPLE_USERS);
  const [vehicles, setVehicles] = useState(SAMPLE_LIVE_VEHICLES);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const statusColors: Record<string, string> = {
    active: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    idle: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
    maintenance: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    emergency: 'text-red-400 bg-red-500/10 border-red-500/20',
  };

  const roleColors: Record<string, string> = {
    admin: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
    fleet_manager: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    user: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" /> Admin Panel
          </h1>
          <p className="text-slate-400 text-sm mt-1">Fleet management and system administration</p>
        </div>
        <div className="px-3 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-lg">
          <span className="text-xs text-violet-400 font-medium">Administrator</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5">
        {[['overview', 'Overview'], ['users', 'User Management'], ['vehicles', 'Vehicle Management']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id as typeof tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
              tab === id
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {ADMIN_STATS.map(({ label, value, icon: Icon, color, bg, border }) => (
              <div key={label} className={`bg-slate-900/60 border ${border} rounded-xl p-4`}>
                <div className={`w-9 h-9 ${bg} border ${border} rounded-lg flex items-center justify-center mb-3`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <div className={`text-2xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
            <h3 className="text-white font-medium mb-4">Recent System Activity</h3>
            <div className="space-y-2">
              {[
                { msg: 'Emergency detected: Vehicle RJ-06-KL-2345 crash', time: '2m ago', color: 'bg-red-500' },
                { msg: 'New vehicle added: MP-07-MN-6789 by Arjun Mehta', time: '15m ago', color: 'bg-blue-500' },
                { msg: 'Driver fatigue alert: Priya Singh - fatigue score 71%', time: '28m ago', color: 'bg-amber-500' },
                { msg: 'User registered: meena@cargo.net (fleet_manager)', time: '1h ago', color: 'bg-emerald-500' },
                { msg: 'Report generated: Weekly Performance Report W26', time: '2h ago', color: 'bg-cyan-500' },
                { msg: 'Overspeed alert cleared: GJ-05-IJ-7890', time: '3h ago', color: 'bg-slate-500' },
              ].map(({ msg, time, color }) => (
                <div key={msg} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${color}`} />
                  <span className="text-sm text-slate-300 flex-1">{msg}</span>
                  <span className="text-xs text-slate-600 flex-shrink-0">{time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-400">{users.length} registered users</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-white/5">
                  {['Name', 'Email', 'Role', 'Vehicles', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="pb-3 pr-4 text-xs text-slate-400 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-white/2 transition-colors">
                    <td className="py-3 pr-4 text-sm text-white">{u.name}</td>
                    <td className="py-3 pr-4 text-sm text-slate-400">{u.email}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs px-2 py-0.5 rounded border ${roleColors[u.role]}`}>{u.role.replace('_', ' ')}</span>
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-300">{u.vehicles}</td>
                    <td className="py-3 pr-4 text-sm text-slate-500">{u.joined}</td>
                    <td className="py-3 pr-4">
                      <div className="flex gap-2">
                        <button className="p-1.5 text-slate-500 hover:text-blue-400 transition-colors">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setUsers(us => us.filter(x => x.id !== u.id))}
                          className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vehicles */}
      {tab === 'vehicles' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">{vehicles.length} vehicles in system</p>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-white/5">
                  {['Vehicle', 'Driver', 'Status', 'Speed', 'Location', 'Actions'].map(h => (
                    <th key={h} className="pb-3 pr-4 text-xs text-slate-400 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {vehicles.map(v => (
                  <tr key={v.id} className="hover:bg-white/2 transition-colors">
                    <td className="py-3 pr-4 font-mono text-sm text-white">{v.number}</td>
                    <td className="py-3 pr-4 text-sm text-slate-400">{v.driver}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs px-2 py-0.5 rounded border ${statusColors[v.status]}`}>{v.status}</span>
                    </td>
                    <td className="py-3 pr-4 text-sm text-slate-300">{v.speed} km/h</td>
                    <td className="py-3 pr-4 text-sm text-slate-500">{v.location}</td>
                    <td className="py-3 pr-4">
                      <div className="flex gap-2">
                        <button className="p-1.5 text-slate-500 hover:text-blue-400 transition-colors">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setVehicles(vs => vs.filter(x => x.id !== v.id))}
                          className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
