import React, { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Activity, Cpu, Fuel, Route, Users, PieChart } from 'lucide-react';

function LineChart({ data, color, height = 80 }: { data: number[]; color: string; height?: number }) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 100 / (data.length - 1);
  
  const points = data.map((v, i) => ({
    x: i * w,
    y: ((max - v) / range) * 100,
  }));

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const area = `${path} L ${points[points.length-1].x} 100 L 0 100 Z`;

  return (
    <svg viewBox={`0 0 100 100`} className="w-full" style={{ height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#grad-${color})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {points.map((p, i) => i === points.length - 1 && (
        <circle key={i} cx={p.x} cy={p.y} r="2" fill={color} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

function BarChart({ data, labels, color }: { data: number[]; labels: string[]; color: string }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-1.5 h-32">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t transition-all duration-700"
            style={{ height: `${(v / max) * 100}%`, background: color, opacity: 0.7 + (v / max) * 0.3 }}
          />
          <span className="text-xs text-slate-600 truncate w-full text-center">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  let offset = 0;
  const r = 40;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 100 100" className="w-24 h-24 flex-shrink-0" style={{ transform: 'rotate(-90deg)' }}>
        {segments.map((s, i) => {
          const pct = s.value / total;
          const dash = pct * circ;
          const gap = circ - dash;
          const el = (
            <circle
              key={i}
              cx="50" cy="50" r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="14"
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-offset * circ}
              strokeLinecap="butt"
            />
          );
          offset += pct;
          return el;
        })}
      </svg>
      <div className="space-y-1.5">
        {segments.map(s => (
          <div key={s.label} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <span className="text-slate-400">{s.label}</span>
            <span className="text-white ml-auto font-medium">{s.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  const accidentTrend = [8, 6, 9, 5, 7, 4, 3, 6, 2, 4, 3, 2, 1, 3, 2, 1, 2, 1, 0, 1, 2, 0, 1, 0, 1, 2, 0, 0, 1, 0];
  const speedData = [65, 72, 68, 75, 80, 70, 65, 78, 82, 69, 74, 71, 76, 83, 72, 68, 79, 81, 73, 66, 77, 84, 70, 65, 80, 78, 72, 67, 75, 79];
  const fuelData = [85, 78, 72, 68, 64, 75, 80, 76, 71, 67, 63, 70, 74, 69, 64, 60, 68, 73, 69, 64, 60, 57, 64, 70, 66, 61, 57, 65, 71, 67];
  const riskScore = [22, 28, 18, 35, 42, 25, 20, 38, 45, 30, 25, 22, 32, 40, 28, 24, 35, 42, 30, 26, 38, 44, 32, 27, 40, 35, 29, 24, 36, 31];

  const monthlyAccidents = [12, 9, 14, 8, 11, 6, 7];
  const monthlyDistance = [18500, 22000, 19800, 24000, 21500, 26000, 23000];

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Analytics Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">ML-powered fleet intelligence and trend analysis</p>
        </div>
        <div className="flex bg-slate-800/60 rounded-lg p-0.5 gap-0.5">
          {(['week', 'month', 'year'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize ${
                period === p ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Distance', value: '23,450 km', change: '+8.2%', up: true, color: 'text-blue-400' },
          { label: 'Avg Risk Score', value: '28.4', change: '-12%', up: false, color: 'text-emerald-400' },
          { label: 'Fuel Efficiency', value: '14.2 km/L', change: '+3.1%', up: true, color: 'text-amber-400' },
          { label: 'Safety Score', value: '87/100', change: '+5pts', up: true, color: 'text-cyan-400' },
        ].map(({ label, value, change, up, color }) => (
          <div key={label} className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
            <div className="text-xs text-slate-400 mb-2">{label}</div>
            <div className={`text-2xl font-bold ${color} mb-1`}>{value}</div>
            <div className={`flex items-center gap-1 text-xs ${up ? 'text-emerald-400' : 'text-red-400'}`}>
              {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {change} vs prev period
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium">Accident Risk Trend</h3>
            <span className="text-xs text-emerald-400 flex items-center gap-1"><TrendingDown className="w-3 h-3" /> -34% MoM</span>
          </div>
          <LineChart data={riskScore} color="#ef4444" height={100} />
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>30 days ago</span><span>Today</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium">Average Fleet Speed</h3>
            <span className="text-xs text-blue-400">km/h</span>
          </div>
          <LineChart data={speedData} color="#3b82f6" height={100} />
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>30 days ago</span><span>Today</span>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Monthly Accidents</h3>
          <BarChart data={monthlyAccidents} labels={MONTHS} color="#ef4444" />
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Distance (km/month)</h3>
          <BarChart data={monthlyDistance.map(v => v / 100)} labels={MONTHS} color="#3b82f6" />
          <div className="text-xs text-slate-500 mt-2">×100 km</div>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Fleet Status Distribution</h3>
          <DonutChart segments={[
            { label: 'Active', value: 62, color: '#10b981' },
            { label: 'Idle', value: 18, color: '#64748b' },
            { label: 'Maintenance', value: 12, color: '#f59e0b' },
            { label: 'Offline', value: 8, color: '#374151' },
          ]} />
        </div>
      </div>

      {/* ML Model Stats */}
      <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
        <h3 className="text-white font-medium mb-4 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-blue-400" /> ML Model Performance Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { model: 'Random Forest', acc: 98.4, color: 'text-blue-400' },
            { model: 'XGBoost', acc: 97.8, color: 'text-cyan-400' },
            { model: 'Neural Net', acc: 96.9, color: 'text-emerald-400' },
            { model: 'Decision Tree', acc: 94.2, color: 'text-amber-400' },
            { model: 'SVM', acc: 95.1, color: 'text-violet-400' },
            { model: 'Log. Regression', acc: 91.3, color: 'text-rose-400' },
          ].map(({ model, acc, color }) => (
            <div key={model} className="bg-slate-800/40 rounded-xl p-3 text-center">
              <div className={`text-xl font-bold ${color} tabular-nums`}>{acc}%</div>
              <div className="text-xs text-slate-500 mt-1">{model}</div>
              <div className="mt-2 h-1 bg-slate-700/60 rounded-full overflow-hidden">
                <div className={`h-full rounded-full bg-current`} style={{ width: `${acc}%`, color: color.replace('text-', '') }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Driver Behaviour */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Driver Safety Rankings</h3>
          <div className="space-y-3">
            {[
              { name: 'Amit Sharma', score: 94, trend: '+2' },
              { name: 'Rajesh Kumar', score: 88, trend: '+1' },
              { name: 'Neha Joshi', score: 72, trend: '-3' },
              { name: 'Priya Singh', score: 65, trend: '-5' },
              { name: 'Vikram Das', score: 41, trend: '-8' },
            ].map(({ name, score, trend }, i) => (
              <div key={name} className="flex items-center gap-3">
                <span className="text-slate-600 text-xs w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{name}</span>
                    <span className={score >= 80 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-red-400'}>{score}/100</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
                <span className={`text-xs ${trend.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}`}>{trend}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-medium mb-4">Fuel Consumption Trend</h3>
          <LineChart data={fuelData} color="#f59e0b" height={100} />
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>30 days ago</span><span>Today</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: 'Avg Efficiency', value: '14.2 km/L', color: 'text-amber-400' },
              { label: 'Total Fuel Used', value: '1,648 L', color: 'text-slate-300' },
              { label: 'Fuel Cost Est.', value: '₹1.32L', color: 'text-slate-300' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-slate-800/40 rounded-lg p-2.5">
                <div className={`text-sm font-medium ${color}`}>{value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
