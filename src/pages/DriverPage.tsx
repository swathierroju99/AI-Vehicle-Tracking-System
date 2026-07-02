import React, { useState, useEffect } from 'react';
import { Eye, AlertTriangle, CheckCircle, XCircle, Brain, Camera, Activity, Smartphone, Shield, Clock, RefreshCw } from 'lucide-react';

type DriverData = {
  id: string;
  name: string;
  vehicle: string;
  status: 'driving' | 'resting' | 'off_duty';
  drowsiness: number;
  fatigue: number;
  attention: number;
  eyeClosure: boolean;
  seatBelt: boolean;
  mobileUsage: boolean;
  faceDetected: boolean;
  trips: number;
  distance: number;
  photo: string;
};

const DRIVERS: DriverData[] = [
  { id: '1', name: 'Rajesh Kumar', vehicle: 'TN-01-AB-1234', status: 'driving', drowsiness: 15, fatigue: 22, attention: 88, eyeClosure: false, seatBelt: true, mobileUsage: false, faceDetected: true, trips: 12, distance: 284, photo: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?w=100' },
  { id: '2', name: 'Priya Singh', vehicle: 'MH-02-CD-5678', status: 'driving', drowsiness: 62, fatigue: 71, attention: 45, eyeClosure: true, seatBelt: true, mobileUsage: false, faceDetected: true, trips: 8, distance: 193, photo: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?w=100' },
  { id: '3', name: 'Amit Sharma', vehicle: 'DL-03-EF-9012', status: 'resting', drowsiness: 5, fatigue: 10, attention: 95, eyeClosure: false, seatBelt: false, mobileUsage: false, faceDetected: false, trips: 6, distance: 145, photo: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?w=100' },
  { id: '4', name: 'Suresh Patel', vehicle: 'KA-04-GH-3456', status: 'off_duty', drowsiness: 0, fatigue: 5, attention: 100, eyeClosure: false, seatBelt: false, mobileUsage: false, faceDetected: false, trips: 4, distance: 89, photo: 'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?w=100' },
  { id: '5', name: 'Vikram Das', vehicle: 'RJ-06-KL-2345', status: 'driving', drowsiness: 35, fatigue: 48, attention: 62, eyeClosure: false, seatBelt: true, mobileUsage: true, faceDetected: true, trips: 15, distance: 412, photo: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?w=100' },
];

function ScoreGauge({ value, label, dangerThreshold }: { value: number; label: string; dangerThreshold: number }) {
  const isDanger = value >= dangerThreshold;
  const color = isDanger ? 'text-red-400' : value >= dangerThreshold * 0.7 ? 'text-amber-400' : 'text-emerald-400';
  const barColor = isDanger ? 'bg-red-500' : value >= dangerThreshold * 0.7 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="text-center">
      <div className={`text-2xl font-bold tabular-nums ${color} mb-1`}>{value}%</div>
      <div className="w-full h-1.5 bg-slate-700/60 rounded-full overflow-hidden mb-1">
        <div className={`h-full rounded-full transition-all duration-700 ${barColor}`} style={{ width: `${value}%` }} />
      </div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

export default function DriverPage() {
  const [drivers, setDrivers] = useState(DRIVERS);
  const [selectedId, setSelectedId] = useState('1');
  const selected = drivers.find(d => d.id === selectedId)!;

  useEffect(() => {
    const interval = setInterval(() => {
      setDrivers(ds => ds.map(d => {
        if (d.status !== 'driving') return d;
        return {
          ...d,
          drowsiness: Math.min(100, Math.max(0, d.drowsiness + (Math.random() - 0.45) * 3)),
          fatigue: Math.min(100, Math.max(0, d.fatigue + (Math.random() - 0.4) * 2)),
          attention: Math.min(100, Math.max(0, d.attention + (Math.random() - 0.5) * 3)),
        };
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const statusColor: Record<string, string> = {
    driving: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    resting: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    off_duty: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
  };

  const checks = [
    { label: 'Face Detected', value: selected.faceDetected, icon: Camera },
    { label: 'Seat Belt', value: selected.seatBelt, icon: Shield },
    { label: 'Eye Open', value: !selected.eyeClosure, icon: Eye },
    { label: 'No Phone Usage', value: !selected.mobileUsage, icon: Smartphone },
  ];

  const alerts = [
    selected.drowsiness > 60 && { type: 'Drowsiness Detected', severity: 'critical', driver: selected.name },
    selected.fatigue > 70 && { type: 'High Fatigue', severity: 'high', driver: selected.name },
    selected.mobileUsage && { type: 'Mobile Phone Usage', severity: 'high', driver: selected.name },
    !selected.seatBelt && selected.status === 'driving' && { type: 'Seat Belt Not Worn', severity: 'warning', driver: selected.name },
    selected.eyeClosure && { type: 'Eye Closure Detected', severity: 'critical', driver: selected.name },
  ].filter(Boolean) as Array<{ type: string; severity: string; driver: string }>;

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Driver Monitoring</h1>
          <p className="text-slate-400 text-sm mt-1">AI computer vision driver safety analysis</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <Camera className="w-3 h-3 text-blue-400" />
          <span className="text-xs text-blue-400">CV Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Driver List */}
        <div className="space-y-3">
          {drivers.map(d => {
            const isDanger = d.drowsiness > 60 || d.fatigue > 70 || d.mobileUsage || d.eyeClosure;
            return (
              <button
                key={d.id}
                onClick={() => setSelectedId(d.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                  selectedId === d.id
                    ? 'bg-blue-600/10 border-blue-500/30'
                    : isDanger
                    ? 'bg-red-950/10 border-red-600/20 hover:border-red-500/30'
                    : 'bg-slate-900/60 border-white/5 hover:border-blue-900/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img src={d.photo} alt={d.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-900/40" />
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm truncate">{d.name}</div>
                    <div className="text-xs text-slate-400">{d.vehicle}</div>
                  </div>
                  {isDanger && <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded border ${statusColor[d.status]}`}>
                    {d.status.replace('_', ' ')}
                  </span>
                  <span className={`text-xs ${d.attention < 60 ? 'text-red-400' : 'text-emerald-400'}`}>
                    Attention: {d.attention.toFixed(0)}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="space-y-2">
              {alerts.map((a, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${
                  a.severity === 'critical' ? 'bg-red-500/10 border-red-500/20' : 
                  a.severity === 'high' ? 'bg-orange-500/10 border-orange-500/20' :
                  'bg-amber-500/10 border-amber-500/20'
                }`}>
                  <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${
                    a.severity === 'critical' ? 'text-red-400' : a.severity === 'high' ? 'text-orange-400' : 'text-amber-400'
                  }`} />
                  <span className={`text-sm font-medium ${
                    a.severity === 'critical' ? 'text-red-300' : a.severity === 'high' ? 'text-orange-300' : 'text-amber-300'
                  }`}>{a.type} — {a.driver}</span>
                </div>
              ))}
            </div>
          )}

          {/* Driver Card */}
          <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
            <div className="flex items-center gap-4 mb-6">
              <img src={selected.photo} alt={selected.name} className="w-16 h-16 rounded-xl object-cover ring-2 ring-blue-900/40" />
              <div>
                <h3 className="text-white font-semibold">{selected.name}</h3>
                <div className="text-sm text-slate-400">{selected.vehicle}</div>
                <span className={`text-xs px-2 py-0.5 rounded border mt-1 inline-block ${statusColor[selected.status]}`}>
                  {selected.status.replace('_', ' ')}
                </span>
              </div>
              <div className="ml-auto text-right">
                <div className="text-xs text-slate-500">Today</div>
                <div className="text-white font-medium">{selected.trips} trips</div>
                <div className="text-xs text-slate-400">{selected.distance} km</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <ScoreGauge value={Math.round(selected.drowsiness)} label="Drowsiness" dangerThreshold={60} />
              <ScoreGauge value={Math.round(selected.fatigue)} label="Fatigue" dangerThreshold={70} />
              <div className="text-center">
                <div className={`text-2xl font-bold tabular-nums ${selected.attention < 60 ? 'text-red-400' : selected.attention < 80 ? 'text-amber-400' : 'text-emerald-400'} mb-1`}>
                  {Math.round(selected.attention)}%
                </div>
                <div className="w-full h-1.5 bg-slate-700/60 rounded-full overflow-hidden mb-1">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${selected.attention < 60 ? 'bg-red-500' : selected.attention < 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${selected.attention}%` }}
                  />
                </div>
                <div className="text-xs text-slate-500">Attention</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {checks.map(({ label, value, icon: Icon }) => (
                <div key={label} className={`flex flex-col items-center gap-2 p-3 rounded-xl border ${
                  value ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'
                }`}>
                  {value 
                    ? <CheckCircle className="w-5 h-5 text-emerald-400" />
                    : <XCircle className="w-5 h-5 text-red-400" />
                  }
                  <span className="text-xs text-slate-400 text-center">{label}</span>
                  <span className={`text-xs font-medium ${value ? 'text-emerald-400' : 'text-red-400'}`}>
                    {value ? 'OK' : 'Alert'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Avg Attention', value: `${Math.round(drivers.filter(d => d.status === 'driving').reduce((a, d) => a + d.attention, 0) / Math.max(1, drivers.filter(d => d.status === 'driving').length))}%`, color: 'text-blue-400' },
              { label: 'Drivers on Duty', value: drivers.filter(d => d.status === 'driving').length, color: 'text-emerald-400' },
              { label: 'Fatigue Alerts', value: drivers.filter(d => d.fatigue > 70).length, color: 'text-red-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-4 text-center">
                <div className={`text-2xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-slate-400 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
