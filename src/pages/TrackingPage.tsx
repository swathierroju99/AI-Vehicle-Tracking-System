import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Clock, Route, Gauge, Car, Truck, RefreshCw, Locate } from 'lucide-react';

type VehicleMarker = {
  id: string;
  number: string;
  type: string;
  lat: number;
  lng: number;
  speed: number;
  status: 'active' | 'idle' | 'emergency' | 'offline';
  driver: string;
};

const VEHICLES: VehicleMarker[] = [
  { id: '1', number: 'TN-01-AB-1234', type: 'Car', lat: 13.0827, lng: 80.2707, speed: 65, status: 'active', driver: 'Rajesh Kumar' },
  { id: '2', number: 'MH-02-CD-5678', type: 'Truck', lat: 19.0760, lng: 72.8777, speed: 45, status: 'active', driver: 'Priya Singh' },
  { id: '3', number: 'DL-03-EF-9012', type: 'Bus', lat: 28.6139, lng: 77.2090, speed: 0, status: 'idle', driver: 'Amit Sharma' },
  { id: '4', number: 'KA-04-GH-3456', type: 'Van', lat: 12.9716, lng: 77.5946, speed: 0, status: 'offline', driver: 'Suresh Patel' },
  { id: '5', number: 'RJ-06-KL-2345', type: 'Car', lat: 26.9124, lng: 75.7873, speed: 112, status: 'emergency', driver: 'Vikram Das' },
];

function MapPlaceholder({ vehicles, selectedId, onSelect }: { vehicles: VehicleMarker[]; selectedId: string | null; onSelect: (id: string) => void }) {
  // Render a stylized SVG map of India with vehicle markers
  const bounds = { minLat: 8, maxLat: 35, minLng: 68, maxLng: 97 };
  
  function toXY(lat: number, lng: number) {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 580 + 10;
    const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * 380 + 10;
    return { x, y };
  }

  const statusColor: Record<string, string> = {
    active: '#10b981', idle: '#64748b', emergency: '#ef4444', offline: '#374151'
  };

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-blue-900/30">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(30,64,175,0.06),transparent_60%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
      
      <svg viewBox="0 0 600 400" className="w-full h-full" style={{ minHeight: 300 }}>
        {/* India outline (simplified path) */}
        <path
          d="M200,30 L230,25 L260,28 L295,35 L320,30 L345,42 L380,38 L410,55 L430,70 L445,90 L450,115 L440,135 L450,155 L460,170 L455,195 L445,215 L440,235 L430,250 L420,265 L400,280 L380,300 L360,318 L340,335 L320,355 L305,370 L295,365 L280,355 L265,340 L250,325 L235,310 L220,295 L210,278 L200,260 L195,240 L185,220 L180,195 L175,170 L175,145 L180,120 L185,95 L190,70 L195,50 Z"
          fill="rgba(30, 64, 175, 0.08)"
          stroke="rgba(59, 130, 246, 0.25)"
          strokeWidth="1.5"
        />
        
        {/* City dots */}
        {[
          { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
          { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
          { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
          { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
          { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
          { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
          { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
          { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
        ].map(city => {
          const { x, y } = toXY(city.lat, city.lng);
          return (
            <g key={city.name}>
              <circle cx={x} cy={y} r="3" fill="rgba(148,163,184,0.3)" stroke="rgba(148,163,184,0.4)" strokeWidth="0.5" />
              <text x={x + 5} y={y + 3} fontSize="7" fill="rgba(148,163,184,0.5)">{city.name}</text>
            </g>
          );
        })}

        {/* Vehicle markers */}
        {vehicles.map(v => {
          const { x, y } = toXY(v.lat, v.lng);
          const isSelected = selectedId === v.id;
          const color = statusColor[v.status];
          return (
            <g key={v.id} style={{ cursor: 'pointer' }} onClick={() => onSelect(v.id)}>
              {isSelected && (
                <circle cx={x} cy={y} r="22" fill={`${color}15`} stroke={`${color}40`} strokeWidth="1" className="animate-ping" style={{ animationDuration: '1.5s' }} />
              )}
              <circle cx={x} cy={y} r="14" fill={`${color}20`} stroke={`${color}60`} strokeWidth="1.5" />
              <circle cx={x} cy={y} r="6" fill={color} />
              {v.status === 'active' && (
                <circle cx={x} cy={y} r="3" fill="white" opacity="0.6" />
              )}
              <text x={x} y={y - 17} fontSize="8" textAnchor="middle" fill="rgba(226,232,240,0.8)" fontWeight="600">{v.number.slice(-4)}</text>
            </g>
          );
        })}
      </svg>

      <div className="absolute top-3 left-3 flex flex-col gap-1.5 bg-slate-900/80 backdrop-blur border border-blue-900/30 rounded-lg p-2.5">
        {Object.entries({ active: '#10b981', idle: '#64748b', emergency: '#ef4444', offline: '#374151' }).map(([s, c]) => (
          <div key={s} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
            <span className="text-xs text-slate-400 capitalize">{s}</span>
          </div>
        ))}
      </div>

      <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur border border-blue-900/30 rounded-lg px-3 py-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <MapPin className="w-3 h-3 text-blue-400" />
          Live GPS — India Region
        </div>
      </div>
    </div>
  );
}

export default function TrackingPage() {
  const [selectedId, setSelectedId] = useState<string | null>('1');
  const [vehicles, setVehicles] = useState(VEHICLES);
  const selected = vehicles.find(v => v.id === selectedId);

  useEffect(() => {
    const interval = setInterval(() => {
      setVehicles(vs => vs.map(v => ({
        ...v,
        lat: v.status === 'active' ? v.lat + (Math.random() - 0.5) * 0.005 : v.lat,
        lng: v.status === 'active' ? v.lng + (Math.random() - 0.5) * 0.005 : v.lng,
        speed: v.status === 'active' ? Math.max(0, v.speed + (Math.random() - 0.5) * 8) : v.speed,
      })));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const statusColor: Record<string, string> = {
    active: 'text-emerald-400', idle: 'text-slate-400', emergency: 'text-red-400', offline: 'text-slate-600'
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Vehicle Tracking</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time GPS location and route monitoring</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-xs text-emerald-400 font-medium">Live Feed Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2 h-96 lg:h-[500px]">
          <MapPlaceholder vehicles={vehicles} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        {/* Vehicle list */}
        <div className="space-y-3 overflow-auto max-h-[500px]">
          {vehicles.map(v => (
            <button
              key={v.id}
              onClick={() => setSelectedId(v.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 ${
                selectedId === v.id
                  ? 'bg-blue-600/10 border-blue-500/30'
                  : 'bg-slate-900/60 border-white/5 hover:border-blue-900/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-white text-xs font-semibold">{v.number}</span>
                <span className={`text-xs font-medium capitalize ${statusColor[v.status]}`}>{v.status}</span>
              </div>
              <div className="text-xs text-slate-400 mb-2">{v.driver} · {v.type}</div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Gauge className="w-3 h-3" /> {v.speed.toFixed(0)} km/h
                </span>
                <span className="text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {v.lat.toFixed(3)}, {v.lng.toFixed(3)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Selected vehicle details */}
      {selected && (
        <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-400" />
            {selected.number} — Tracking Details
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Current Speed', value: `${selected.speed.toFixed(1)} km/h`, icon: Gauge, color: 'text-blue-400' },
              { label: 'Driver', value: selected.driver, icon: Car, color: 'text-cyan-400' },
              { label: 'Status', value: selected.status.charAt(0).toUpperCase() + selected.status.slice(1), icon: Route, color: statusColor[selected.status] },
              { label: 'GPS Accuracy', value: '±2.4 m', icon: Locate, color: 'text-emerald-400' },
              { label: 'Latitude', value: selected.lat.toFixed(6), icon: MapPin, color: 'text-slate-400' },
              { label: 'Longitude', value: selected.lng.toFixed(6), icon: MapPin, color: 'text-slate-400' },
              { label: 'Distance Today', value: `${(Math.random() * 200 + 50).toFixed(1)} km`, icon: Route, color: 'text-slate-400' },
              { label: 'ETA Destination', value: `${Math.floor(Math.random() * 60 + 10)} min`, icon: Clock, color: 'text-amber-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-slate-800/40 rounded-lg p-3">
                <div className={`flex items-center gap-1.5 text-xs ${color} mb-1.5`}>
                  <Icon className="w-3 h-3" /> {label}
                </div>
                <div className="text-white text-sm font-medium">{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
