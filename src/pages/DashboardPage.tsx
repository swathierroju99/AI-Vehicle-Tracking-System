import React, { useEffect, useState } from 'react';
import { 
  Car, Activity, AlertTriangle, Fuel, Thermometer, Battery, 
  MapPin, Clock, TrendingUp, TrendingDown, Users, Navigation,
  Shield, Zap, Eye, Bell, Plus, RefreshCw
} from 'lucide-react';
import { supabase, Vehicle, Driver } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const SAMPLE_VEHICLES: Omit<Vehicle, 'user_id' | 'created_at'>[] = [
  { id: 'v1', vehicle_number: 'TN-01-AB-1234', vehicle_type: 'car', make: 'Toyota', model: 'Camry', year: 2022, color: 'White', status: 'active', current_speed: 65, fuel_level: 72, engine_temp: 92, battery_level: 88, latitude: 13.0827, longitude: 80.2707, last_updated: new Date().toISOString() },
  { id: 'v2', vehicle_number: 'MH-02-CD-5678', vehicle_type: 'truck', make: 'Tata', model: 'Prima', year: 2021, color: 'Blue', status: 'active', current_speed: 45, fuel_level: 55, engine_temp: 98, battery_level: 76, latitude: 19.0760, longitude: 72.8777, last_updated: new Date().toISOString() },
  { id: 'v3', vehicle_number: 'DL-03-EF-9012', vehicle_type: 'bus', make: 'Ashok Leyland', model: 'Lynx', year: 2023, color: 'Yellow', status: 'idle', current_speed: 0, fuel_level: 88, engine_temp: 85, battery_level: 95, latitude: 28.6139, longitude: 77.2090, last_updated: new Date().toISOString() },
  { id: 'v4', vehicle_number: 'KA-04-GH-3456', vehicle_type: 'van', make: 'Force', model: 'Traveller', year: 2020, color: 'Silver', status: 'maintenance', current_speed: 0, fuel_level: 30, engine_temp: 75, battery_level: 45, latitude: 12.9716, longitude: 77.5946, last_updated: new Date().toISOString() },
  { id: 'v5', vehicle_number: 'GJ-05-IJ-7890', vehicle_type: 'motorcycle', make: 'Hero', model: 'Splendor', year: 2023, color: 'Black', status: 'active', current_speed: 78, fuel_level: 62, engine_temp: 88, battery_level: 82, latitude: 23.0225, longitude: 72.5714, last_updated: new Date().toISOString() },
  { id: 'v6', vehicle_number: 'RJ-06-KL-2345', vehicle_type: 'car', make: 'Maruti', model: 'Swift', year: 2022, color: 'Red', status: 'emergency', current_speed: 112, fuel_level: 18, engine_temp: 115, battery_level: 38, latitude: 26.9124, longitude: 75.7873, last_updated: new Date().toISOString() },
];

function StatusBadge({ status }: { status: Vehicle['status'] }) {
  const map = {
    active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    idle: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
    offline: 'bg-red-500/15 text-red-400 border-red-500/20',
    maintenance: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    emergency: 'bg-red-600/20 text-red-400 border-red-600/30 animate-pulse',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium ${map[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function MetricBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="w-full h-1.5 bg-slate-700/60 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [addForm, setAddForm] = useState({ vehicle_number: '', vehicle_type: 'car', make: '', model: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (user) {
      loadVehicles();
    } else {
      setVehicles(SAMPLE_VEHICLES as Vehicle[]);
      setLoading(false);
    }
  }, [user, refreshKey]);

  async function loadVehicles() {
    setLoading(true);
    const { data, error } = await supabase.from('vehicles').select('*').order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      setVehicles(data as Vehicle[]);
    } else {
      setVehicles(SAMPLE_VEHICLES as Vehicle[]);
    }
    setLoading(false);
  }

  async function addVehicle() {
    if (!addForm.vehicle_number || !addForm.make || !addForm.model) return;
    setAdding(true);
    const { error } = await supabase.from('vehicles').insert({
      ...addForm,
      status: 'idle',
      current_speed: 0,
      fuel_level: 100,
      engine_temp: 90,
      battery_level: 100,
    });
    if (!error) {
      setShowAddModal(false);
      setAddForm({ vehicle_number: '', vehicle_type: 'car', make: '', model: '' });
      setRefreshKey(k => k + 1);
    }
    setAdding(false);
  }

  const stats = [
    { label: 'Total Vehicles', value: vehicles.length, icon: Car, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { label: 'Active', value: vehicles.filter(v => v.status === 'active').length, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { label: 'Alerts', value: vehicles.filter(v => v.status === 'emergency').length + vehicles.filter(v => v.fuel_level < 25).length, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    { label: 'Offline', value: vehicles.filter(v => v.status === 'offline').length, icon: Shield, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
  ];

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Vehicle Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Fleet overview and real-time telemetry</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setRefreshKey(k => k + 1)} className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-white/5 rounded-lg">
            <RefreshCw className="w-4 h-4" />
          </button>
          {user && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-all shadow-lg shadow-blue-600/20"
            >
              <Plus className="w-4 h-4" /> Add Vehicle
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, border }) => (
          <div key={label} className={`bg-slate-900/60 border ${border} rounded-xl p-4`}>
            <div className={`w-9 h-9 ${bg} border ${border} rounded-lg flex items-center justify-center mb-3`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className={`text-2xl font-bold ${color} tabular-nums`}>{value}</div>
            <div className="text-xs text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Vehicle Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-slate-900/60 border border-white/5 rounded-xl p-5 animate-pulse h-52" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {vehicles.map(v => (
            <div key={v.id} className={`bg-slate-900/60 border rounded-xl p-5 hover:border-blue-900/40 transition-all duration-200 group ${
              v.status === 'emergency' ? 'border-red-600/30 bg-red-950/10' : 'border-white/5'
            }`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-mono text-white font-semibold text-sm">{v.vehicle_number}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{v.make} {v.model} {v.year && `· ${v.year}`}</div>
                </div>
                <StatusBadge status={v.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                    <Activity className="w-3 h-3" /> Speed
                  </div>
                  <div className={`text-sm font-bold ${v.current_speed > 100 ? 'text-red-400' : 'text-white'}`}>
                    {v.current_speed} <span className="text-xs font-normal text-slate-500">km/h</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                    <Thermometer className="w-3 h-3" /> Engine Temp
                  </div>
                  <div className={`text-sm font-bold ${v.engine_temp > 105 ? 'text-red-400' : 'text-white'}`}>
                    {v.engine_temp}°C
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 flex items-center gap-1"><Fuel className="w-3 h-3" /> Fuel</span>
                    <span className={v.fuel_level < 25 ? 'text-red-400' : 'text-slate-400'}>{v.fuel_level}%</span>
                  </div>
                  <MetricBar value={v.fuel_level} color={v.fuel_level < 25 ? 'bg-red-500' : 'bg-blue-500'} />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 flex items-center gap-1"><Battery className="w-3 h-3" /> Battery</span>
                    <span className={v.battery_level < 30 ? 'text-amber-400' : 'text-slate-400'}>{v.battery_level}%</span>
                  </div>
                  <MetricBar value={v.battery_level} color={v.battery_level < 30 ? 'bg-amber-500' : 'bg-emerald-500'} />
                </div>
              </div>

              {v.latitude && v.longitude && (
                <div className="flex items-center gap-1 mt-3 text-xs text-slate-500">
                  <MapPin className="w-3 h-3" />
                  {v.latitude.toFixed(4)}, {v.longitude.toFixed(4)}
                </div>
              )}
              <div className="flex items-center gap-1 mt-1 text-xs text-slate-600">
                <Clock className="w-3 h-3" />
                Updated {new Date(v.last_updated).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-blue-900/30 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-white font-semibold mb-4">Add New Vehicle</h3>
            <div className="space-y-3">
              {[
                { key: 'vehicle_number', label: 'Vehicle Number', placeholder: 'e.g. TN-01-AB-1234' },
                { key: 'make', label: 'Make', placeholder: 'e.g. Toyota' },
                { key: 'model', label: 'Model', placeholder: 'e.g. Camry' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="text-xs text-slate-400 mb-1 block">{label}</label>
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={addForm[key as keyof typeof addForm]}
                    onChange={e => setAddForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full bg-slate-800/60 border border-blue-900/30 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Type</label>
                <select
                  value={addForm.vehicle_type}
                  onChange={e => setAddForm(f => ({ ...f, vehicle_type: e.target.value }))}
                  className="w-full bg-slate-800/60 border border-blue-900/30 rounded-xl px-3 py-2 text-white text-sm focus:outline-none"
                >
                  {['car', 'truck', 'motorcycle', 'bus', 'van'].map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2 border border-white/10 text-slate-400 rounded-xl text-sm hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addVehicle}
                disabled={adding}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-60"
              >
                {adding ? 'Adding...' : 'Add Vehicle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
