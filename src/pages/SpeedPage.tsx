import React, { useState, useEffect } from 'react';
import { Gauge, AlertTriangle, TrendingUp, TrendingDown, Activity, BarChart3, Clock } from 'lucide-react';

type SpeedData = { vehicle: string; driver: string; current: number; limit: number; max: number; avg: number; overspeedCount: number; status: 'normal' | 'overspeed' | 'critical' };

const SPEED_DATA: SpeedData[] = [
  { vehicle: 'TN-01-AB-1234', driver: 'Rajesh Kumar', current: 65, limit: 80, max: 92, avg: 58, overspeedCount: 0, status: 'normal' },
  { vehicle: 'MH-02-CD-5678', driver: 'Priya Singh', current: 78, limit: 60, max: 95, avg: 72, overspeedCount: 3, status: 'overspeed' },
  { vehicle: 'DL-03-EF-9012', driver: 'Amit Sharma', current: 0, limit: 70, max: 82, avg: 45, overspeedCount: 1, status: 'normal' },
  { vehicle: 'GJ-05-IJ-7890', driver: 'Neha Joshi', current: 88, limit: 60, max: 110, avg: 79, overspeedCount: 7, status: 'overspeed' },
  { vehicle: 'RJ-06-KL-2345', driver: 'Vikram Das', current: 112, limit: 80, max: 138, avg: 95, overspeedCount: 14, status: 'critical' },
];

function SpeedGauge({ current, limit }: { current: number; limit: number }) {
  const pct = Math.min((current / 200) * 100, 100);
  const isOver = current > limit;
  const isCritical = current > limit * 1.3;
  const color = isCritical ? '#ef4444' : isOver ? '#f97316' : '#10b981';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-12 overflow-hidden">
        <div
          className="absolute bottom-0 left-0 right-0 mx-auto"
          style={{ width: 96, height: 96, borderRadius: '50%', border: '8px solid rgba(30,41,59,0.8)', borderBottomColor: 'transparent', borderLeftColor: 'transparent', transform: 'rotate(45deg)', position: 'absolute', top: 0 }}
        />
        <div
          style={{
            width: 96, height: 96, borderRadius: '50%',
            border: `8px solid ${color}`,
            borderTopColor: 'transparent', borderRightColor: 'transparent',
            transform: `rotate(${-135 + (pct / 100) * 270}deg)`,
            position: 'absolute', top: 0, left: 0,
            transition: 'transform 0.5s ease',
          }}
        />
        <div className="absolute inset-0 flex items-end justify-center pb-1">
          <span className="text-sm font-bold" style={{ color }}>{current}</span>
        </div>
      </div>
      <span className="text-xs text-slate-500 mt-1">km/h</span>
    </div>
  );
}

export default function SpeedPage() {
  const [data, setData] = useState(SPEED_DATA);
  const [history, setHistory] = useState<number[][]>([]);

  useEffect(() => {
    const init = SPEED_DATA.map(v => [v.current]);
    setHistory(init);

    const interval = setInterval(() => {
      setData(ds => ds.map(d => {
        if (d.status === 'normal' && d.current === 0) return d;
        const delta = (Math.random() - 0.45) * 8;
        const newSpeed = Math.max(0, Math.min(200, d.current + delta));
        const newStatus = newSpeed > d.limit * 1.3 ? 'critical' : newSpeed > d.limit ? 'overspeed' : 'normal';
        return { ...d, current: Math.round(newSpeed), status: newStatus };
      }));

      setHistory(prev => data.map((v, i) => [...(prev[i] || []).slice(-19), v.current]));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const overCount = data.filter(d => d.status !== 'normal').length;

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Speed Monitoring</h1>
        <p className="text-slate-400 text-sm mt-1">Real-time vehicle speed surveillance and alerts</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Monitored', value: data.length, color: 'text-blue-400' },
          { label: 'Over Speed Limit', value: overCount, color: 'text-orange-400' },
          { label: 'Critical', value: data.filter(d => d.status === 'critical').length, color: 'text-red-400' },
          { label: 'Fleet Avg Speed', value: `${Math.round(data.reduce((a, d) => a + d.current, 0) / data.length)} km/h`, color: 'text-cyan-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
            <div className={`text-2xl font-bold ${color} tabular-nums`}>{value}</div>
            <div className="text-xs text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {overCount > 0 && (
        <div className="flex items-center gap-3 p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0" />
          <span className="text-orange-300 text-sm font-medium">
            {overCount} vehicle{overCount > 1 ? 's are' : ' is'} exceeding speed limits — immediate action required
          </span>
        </div>
      )}

      {/* Vehicle Cards */}
      <div className="space-y-3">
        {data.map((v, i) => {
          const isOver = v.status !== 'normal';
          const isCritical = v.status === 'critical';
          return (
            <div key={v.vehicle} className={`bg-slate-900/60 border rounded-xl p-5 ${
              isCritical ? 'border-red-600/30' : isOver ? 'border-orange-500/20' : 'border-white/5'
            }`}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-white font-semibold text-sm">{v.vehicle}</span>
                    {isCritical && (
                      <span className="px-2 py-0.5 bg-red-500/15 border border-red-500/20 text-red-400 text-xs rounded-md animate-pulse">CRITICAL</span>
                    )}
                    {isOver && !isCritical && (
                      <span className="px-2 py-0.5 bg-orange-500/15 border border-orange-500/20 text-orange-400 text-xs rounded-md">OVERSPEED</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">{v.driver}</div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className={`text-2xl font-black tabular-nums ${isCritical ? 'text-red-400' : isOver ? 'text-orange-400' : 'text-emerald-400'}`}>
                      {v.current}
                    </div>
                    <div className="text-xs text-slate-500">Current km/h</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-slate-400 tabular-nums">{v.limit}</div>
                    <div className="text-xs text-slate-500">Limit km/h</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-slate-400 tabular-nums">{v.max}</div>
                    <div className="text-xs text-slate-500">Max Today</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-slate-400 tabular-nums">{v.avg}</div>
                    <div className="text-xs text-slate-500">Avg Today</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-xl font-bold tabular-nums ${v.overspeedCount > 5 ? 'text-red-400' : v.overspeedCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {v.overspeedCount}
                    </div>
                    <div className="text-xs text-slate-500">Violations</div>
                  </div>
                </div>
              </div>

              {/* Speed bar */}
              <div className="mt-4">
                <div className="relative h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isCritical ? 'bg-red-500' : isOver ? 'bg-orange-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min((v.current / 200) * 100, 100)}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-blue-400/60"
                    style={{ left: `${(v.limit / 200) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-600 mt-1">
                  <span>0</span>
                  <span className="text-blue-400/60">Limit: {v.limit}</span>
                  <span>200 km/h</span>
                </div>
              </div>

              {/* Sparkline */}
              {history[i] && history[i].length > 1 && (
                <div className="mt-3 h-8 flex items-end gap-0.5">
                  {history[i].map((s, j) => (
                    <div
                      key={j}
                      className={`flex-1 rounded-sm transition-all duration-300 ${s > v.limit ? 'bg-red-500/60' : 'bg-blue-500/40'}`}
                      style={{ height: `${Math.max(5, (s / 200) * 100)}%` }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
