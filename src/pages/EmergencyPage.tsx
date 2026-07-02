import React, { useState } from 'react';
import { AlertTriangle, Phone, Siren, MapPin, Clock, CheckCircle, XCircle, Car, Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type EmergencyEvent = {
  id: string;
  vehicle: string;
  driver: string;
  type: 'crash' | 'rollover' | 'sudden_brake' | 'airbag_deployment' | 'overspeed';
  severity: 'low' | 'medium' | 'high' | 'critical';
  lat: number;
  lng: number;
  time: string;
  description: string;
  emergencyNotified: boolean;
  hospitalNotified: boolean;
  policeNotified: boolean;
  resolved: boolean;
};

const EVENTS: EmergencyEvent[] = [
  { id: '1', vehicle: 'RJ-06-KL-2345', driver: 'Vikram Das', type: 'crash', severity: 'critical', lat: 26.9124, lng: 75.7873, time: '14:32', description: 'Front collision detected. Airbag deployed. Vehicle stopped.', emergencyNotified: true, hospitalNotified: true, policeNotified: false, resolved: false },
  { id: '2', vehicle: 'GJ-05-IJ-7890', driver: 'Neha Joshi', type: 'sudden_brake', severity: 'high', lat: 23.0225, lng: 72.5714, time: '12:18', description: 'Emergency braking event. Speed dropped from 88 to 0 in 2.1s.', emergencyNotified: false, hospitalNotified: false, policeNotified: false, resolved: false },
  { id: '3', vehicle: 'MH-02-CD-5678', driver: 'Priya Singh', type: 'overspeed', severity: 'medium', lat: 19.0760, lng: 72.8777, time: '11:45', description: 'Sustained overspeed event. Speed: 95km/h in 60km/h zone.', emergencyNotified: false, hospitalNotified: false, policeNotified: false, resolved: true },
  { id: '4', vehicle: 'TN-01-AB-1234', driver: 'Rajesh Kumar', type: 'rollover', severity: 'critical', lat: 13.0827, lng: 80.2707, time: '09:20', description: 'Vehicle rollover detected by gyroscope sensor.', emergencyNotified: true, hospitalNotified: true, policeNotified: true, resolved: true },
];

const SEVERITY_CONFIG = {
  low:      { color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  medium:   { color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  high:     { color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20' },
  critical: { color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/20' },
};

const TYPE_LABELS: Record<string, string> = {
  crash: 'Crash Detected',
  rollover: 'Vehicle Rollover',
  sudden_brake: 'Sudden Brake',
  airbag_deployment: 'Airbag Deployed',
  overspeed: 'Critical Overspeed',
  near_miss: 'Near Miss',
};

export default function EmergencyPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState(EVENTS);
  const [selectedId, setSelectedId] = useState('1');
  const selected = events.find(e => e.id === selectedId)!;
  const cfg = SEVERITY_CONFIG[selected.severity];

  function notify(eventId: string, type: 'emergencyNotified' | 'hospitalNotified' | 'policeNotified') {
    setEvents(es => es.map(e => e.id === eventId ? { ...e, [type]: true } : e));
  }

  function resolve(eventId: string) {
    setEvents(es => es.map(e => e.id === eventId ? { ...e, resolved: true } : e));
  }

  const activeCount = events.filter(e => !e.resolved).length;

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Emergency Detection</h1>
          <p className="text-slate-400 text-sm mt-1">Automatic crash and emergency event management</p>
        </div>
        {activeCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/15 border border-red-500/30 rounded-lg animate-pulse">
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            <span className="text-xs text-red-400 font-medium">{activeCount} Active Emergency</span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Emergencies', value: events.filter(e => !e.resolved).length, color: 'text-red-400' },
          { label: 'Resolved Today', value: events.filter(e => e.resolved).length, color: 'text-emerald-400' },
          { label: 'Services Notified', value: events.filter(e => e.emergencyNotified || e.hospitalNotified || e.policeNotified).length, color: 'text-blue-400' },
          { label: 'Critical Events', value: events.filter(e => e.severity === 'critical').length, color: 'text-orange-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event List */}
        <div className="space-y-3">
          {events.map(e => {
            const c = SEVERITY_CONFIG[e.severity];
            return (
              <button
                key={e.id}
                onClick={() => setSelectedId(e.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedId === e.id ? 'bg-blue-600/10 border-blue-500/30' :
                  !e.resolved ? `${c.bg} ${c.border}` : 'bg-slate-900/40 border-white/5 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-medium ${c.color}`}>{e.severity.toUpperCase()}</span>
                  <span className="text-xs text-slate-500">{e.time}</span>
                </div>
                <div className="text-white text-sm font-medium">{TYPE_LABELS[e.type]}</div>
                <div className="text-xs text-slate-400 mt-1">{e.vehicle} · {e.driver}</div>
                {e.resolved && (
                  <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400">
                    <CheckCircle className="w-3 h-3" /> Resolved
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2 space-y-4">
          <div className={`bg-slate-900/60 border ${cfg.border} rounded-xl p-5`}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className={`text-xs font-medium ${cfg.color} mb-1`}>{selected.severity.toUpperCase()} — {selected.type.replace(/_/g, ' ').toUpperCase()}</div>
                <h3 className="text-white font-semibold">{TYPE_LABELS[selected.type]}</h3>
                <div className="text-sm text-slate-400 mt-1">{selected.vehicle} · {selected.driver}</div>
              </div>
              {selected.resolved ? (
                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">Resolved</span>
              ) : (
                <span className={`px-3 py-1 ${cfg.bg} border ${cfg.border} ${cfg.color} text-xs rounded-lg animate-pulse`}>Active</span>
              )}
            </div>

            <div className="p-3 bg-slate-800/40 rounded-lg mb-4">
              <p className="text-slate-300 text-sm">{selected.description}</p>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 mb-5">
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Today at {selected.time}</span>
            </div>

            {/* Emergency Contacts */}
            <h4 className="text-white text-sm font-medium mb-3">Emergency Notifications</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'emergencyNotified' as const, label: 'Emergency Services', icon: Siren, color: 'red' },
                { key: 'hospitalNotified' as const, label: 'Hospital', icon: Phone, color: 'amber' },
                { key: 'policeNotified' as const, label: 'Police', icon: Car, color: 'blue' },
              ].map(({ key, label, icon: Icon, color }) => (
                <div key={key} className={`p-3 rounded-xl border ${
                  selected[key] 
                    ? `bg-emerald-500/10 border-emerald-500/20` 
                    : `bg-slate-800/40 border-white/5`
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`w-4 h-4 ${selected[key] ? 'text-emerald-400' : 'text-slate-400'}`} />
                    {selected[key] 
                      ? <CheckCircle className="w-4 h-4 text-emerald-400" />
                      : <XCircle className="w-4 h-4 text-slate-600" />
                    }
                  </div>
                  <div className="text-xs text-slate-300 mb-2">{label}</div>
                  {!selected[key] && !selected.resolved && (
                    <button
                      onClick={() => notify(selected.id, key)}
                      className="w-full py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs rounded-lg transition-colors"
                    >
                      Notify Now
                    </button>
                  )}
                  {selected[key] && <div className="text-xs text-emerald-400">Notified</div>}
                </div>
              ))}
            </div>

            {!selected.resolved && (
              <button
                onClick={() => resolve(selected.id)}
                className="w-full mt-4 py-2.5 bg-emerald-600/80 hover:bg-emerald-600 text-white font-medium rounded-xl text-sm transition-all"
              >
                Mark as Resolved
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
