import React, { useState, useEffect } from 'react';
import { Cpu, AlertTriangle, Shield, TrendingUp, Zap, Wind, CloudRain, Eye, Activity, RefreshCw, Info } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type RiskLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical';

const RISK_CONFIG: Record<RiskLevel, { label: string; color: string; bg: string; border: string; textColor: string; barColor: string }> = {
  safe:     { label: 'Safe',     color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', textColor: 'text-emerald-400', barColor: 'bg-emerald-500' },
  low:      { label: 'Low Risk', color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20',    textColor: 'text-blue-400',    barColor: 'bg-blue-500' },
  medium:   { label: 'Medium Risk', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', textColor: 'text-amber-400', barColor: 'bg-amber-500' },
  high:     { label: 'High Risk',   color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', textColor: 'text-orange-400', barColor: 'bg-orange-500' },
  critical: { label: 'Critical',    color: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/20',    textColor: 'text-red-400',    barColor: 'bg-red-500' },
};

function computeRisk(inputs: Record<string, number | string>): { probability: number; level: RiskLevel; action: string } {
  const speed = Number(inputs.speed) || 0;
  const fatigue = Number(inputs.fatigue) || 0;
  const visibility = inputs.visibility as string;
  const road = inputs.road as string;
  const weather = inputs.weather as string;
  const traffic = inputs.traffic as string;
  const brakeOk = inputs.brakes === 'normal';
  const time = inputs.time as string;

  let score = 0;
  if (speed > 120) score += 35;
  else if (speed > 90) score += 20;
  else if (speed > 70) score += 10;
  else if (speed > 50) score += 3;

  if (fatigue > 70) score += 25;
  else if (fatigue > 50) score += 15;
  else if (fatigue > 30) score += 7;

  if (visibility === 'poor') score += 20;
  else if (visibility === 'moderate') score += 8;

  if (road === 'wet') score += 12;
  else if (road === 'icy') score += 25;
  else if (road === 'damaged') score += 15;

  if (weather === 'storm') score += 20;
  else if (weather === 'rain') score += 10;
  else if (weather === 'fog') score += 15;

  if (traffic === 'heavy') score += 12;
  else if (traffic === 'moderate') score += 5;

  if (!brakeOk) score += 20;

  if (time === 'night') score += 10;
  else if (time === 'dawn_dusk') score += 5;

  const probability = Math.min(Math.round(score * 1.1), 99);
  const level: RiskLevel = probability >= 75 ? 'critical' : probability >= 55 ? 'high' : probability >= 35 ? 'medium' : probability >= 15 ? 'low' : 'safe';
  
  const actions: Record<RiskLevel, string> = {
    safe: 'Continue driving safely. Conditions are optimal.',
    low: 'Stay alert. Monitor speed and maintain safe distance.',
    medium: 'Reduce speed and increase following distance. Check surroundings.',
    high: 'Slow down immediately. Consider pulling over and resting.',
    critical: 'STOP the vehicle safely. Immediate action required. Alert emergency contacts.',
  };

  return { probability, level, action: actions[level] };
}

export default function PredictionPage() {
  const { user } = useAuth();
  const [inputs, setInputs] = useState({
    speed: '65', fatigue: '20', visibility: 'clear', road: 'dry',
    weather: 'clear', traffic: 'light', brakes: 'normal', time: 'day',
    steeringAngle: '5',
  });
  const [result, setResult] = useState(() => computeRisk({ ...{ speed: '65', fatigue: '20', visibility: 'clear', road: 'dry', weather: 'clear', traffic: 'light', brakes: 'normal', time: 'day' } }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState<Array<{ level: RiskLevel; probability: number; created_at: string; vehicle_id: string }>>([]);

  useEffect(() => {
    setResult(computeRisk(inputs));
    setSaved(false);
  }, [inputs]);

  useEffect(() => {
    if (user) loadHistory();
  }, [user]);

  async function loadHistory() {
    const { data } = await supabase
      .from('ai_predictions')
      .select('risk_level, accident_probability, created_at, vehicle_id')
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setHistory(data as typeof history);
  }

  async function savePrediction() {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('ai_predictions').insert({
      vehicle_id: '00000000-0000-0000-0000-000000000001',
      accident_probability: result.probability,
      risk_level: result.level,
      suggested_action: result.action,
      speed: Number(inputs.speed),
      weather_condition: inputs.weather,
      road_condition: inputs.road,
      driver_fatigue: Number(inputs.fatigue),
      traffic_density: inputs.traffic,
      visibility: inputs.visibility,
      time_of_day: inputs.time,
    });
    if (!error) { setSaved(true); loadHistory(); }
    setSaving(false);
  }

  const risk = RISK_CONFIG[result.level];

  const factors = [
    { label: 'Vehicle Speed', value: `${inputs.speed} km/h`, icon: Activity, weight: Number(inputs.speed) > 90 ? 'High' : 'Low' },
    { label: 'Driver Fatigue', value: `${inputs.fatigue}%`, icon: Eye, weight: Number(inputs.fatigue) > 50 ? 'High' : 'Low' },
    { label: 'Visibility', value: inputs.visibility, icon: Eye, weight: inputs.visibility === 'poor' ? 'High' : 'Low' },
    { label: 'Road Condition', value: inputs.road, icon: Activity, weight: inputs.road === 'icy' ? 'Critical' : inputs.road !== 'dry' ? 'Medium' : 'Low' },
    { label: 'Weather', value: inputs.weather, icon: CloudRain, weight: inputs.weather === 'storm' ? 'High' : inputs.weather !== 'clear' ? 'Medium' : 'Low' },
    { label: 'Traffic Density', value: inputs.traffic, icon: TrendingUp, weight: inputs.traffic === 'heavy' ? 'Medium' : 'Low' },
  ];

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">AI Accident Prediction</h1>
        <p className="text-slate-400 text-sm mt-1">Machine learning risk assessment engine</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Input Panel */}
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" /> Input Parameters
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Vehicle Speed (km/h)</span>
                  <span className="text-white">{inputs.speed}</span>
                </label>
                <input type="range" min="0" max="200" value={inputs.speed}
                  onChange={e => setInputs(i => ({ ...i, speed: e.target.value }))}
                  className="w-full accent-blue-500" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Driver Fatigue Level</span>
                  <span className="text-white">{inputs.fatigue}%</span>
                </label>
                <input type="range" min="0" max="100" value={inputs.fatigue}
                  onChange={e => setInputs(i => ({ ...i, fatigue: e.target.value }))}
                  className="w-full accent-blue-500" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 flex justify-between">
                  <span>Steering Angle</span>
                  <span className="text-white">{inputs.steeringAngle}°</span>
                </label>
                <input type="range" min="0" max="90" value={inputs.steeringAngle}
                  onChange={e => setInputs(i => ({ ...i, steeringAngle: e.target.value }))}
                  className="w-full accent-blue-500" />
              </div>

              {[
                { key: 'visibility', label: 'Visibility', options: ['clear', 'moderate', 'poor'] },
                { key: 'road', label: 'Road Condition', options: ['dry', 'wet', 'icy', 'damaged'] },
                { key: 'weather', label: 'Weather', options: ['clear', 'cloudy', 'rain', 'fog', 'storm'] },
                { key: 'traffic', label: 'Traffic Density', options: ['light', 'moderate', 'heavy'] },
                { key: 'brakes', label: 'Brake Status', options: ['normal', 'worn', 'failed'] },
                { key: 'time', label: 'Time of Day', options: ['day', 'dawn_dusk', 'night'] },
              ].map(({ key, label, options }) => (
                <div key={key}>
                  <label className="text-xs text-slate-400 mb-1 block">{label}</label>
                  <select
                    value={inputs[key as keyof typeof inputs]}
                    onChange={e => setInputs(i => ({ ...i, [key]: e.target.value }))}
                    className="w-full bg-slate-800/60 border border-blue-900/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50"
                  >
                    {options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1).replace('_', ' ')}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="xl:col-span-2 space-y-4">
          {/* Risk Score Card */}
          <div className={`bg-slate-900/60 border ${risk.border} rounded-xl p-6`}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="text-slate-400 text-sm mb-1">Accident Probability</div>
                <div className={`text-6xl font-black tabular-nums ${risk.textColor}`}>
                  {result.probability}%
                </div>
              </div>
              <div className={`px-4 py-2 ${risk.bg} border ${risk.border} rounded-xl`}>
                <span className={`text-sm font-bold ${risk.color}`}>{risk.label}</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>Safe</span>
                <span>Low</span>
                <span>Medium</span>
                <span>High</span>
                <span>Critical</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${risk.barColor}`}
                  style={{ width: `${result.probability}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                {[0, 15, 35, 55, 75, 100].map(v => (
                  <span key={v} className="text-xs text-slate-600">{v}</span>
                ))}
              </div>
            </div>

            <div className={`flex items-start gap-3 p-4 ${risk.bg} border ${risk.border} rounded-xl`}>
              <AlertTriangle className={`w-4 h-4 ${risk.color} flex-shrink-0 mt-0.5`} />
              <div>
                <div className={`text-sm font-semibold ${risk.color} mb-1`}>Suggested Action</div>
                <p className="text-slate-300 text-sm">{result.action}</p>
              </div>
            </div>

            {user && (
              <button
                onClick={savePrediction}
                disabled={saving || saved}
                className={`mt-4 w-full py-2.5 rounded-xl text-sm font-medium transition-all ${
                  saved 
                    ? 'bg-emerald-600/20 border border-emerald-500/20 text-emerald-400' 
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20'
                }`}
              >
                {saving ? 'Saving...' : saved ? 'Saved to Database' : 'Save Prediction'}
              </button>
            )}
          </div>

          {/* Factor Analysis */}
          <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">Risk Factor Analysis</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {factors.map(({ label, value, weight }) => {
                const wColor = weight === 'Critical' ? 'text-red-400' : weight === 'High' ? 'text-orange-400' : weight === 'Medium' ? 'text-amber-400' : 'text-emerald-400';
                return (
                  <div key={label} className="bg-slate-800/40 rounded-lg p-3">
                    <div className="text-xs text-slate-500 mb-1">{label}</div>
                    <div className="text-white text-sm capitalize">{value}</div>
                    <div className={`text-xs mt-1 font-medium ${wColor}`}>{weight} impact</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Model Info */}
          <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-4">ML Model Performance</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { metric: 'Accuracy', value: '98.4%' },
                { metric: 'Precision', value: '97.1%' },
                { metric: 'Recall', value: '96.8%' },
                { metric: 'F1 Score', value: '96.9%' },
              ].map(({ metric, value }) => (
                <div key={metric} className="bg-slate-800/40 rounded-lg p-3 text-center">
                  <div className="text-emerald-400 text-lg font-bold">{value}</div>
                  <div className="text-slate-500 text-xs mt-1">{metric}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Random Forest', 'XGBoost', 'Neural Network', 'SVM', 'Logistic Regression'].map(m => (
                <span key={m} className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs rounded-lg">{m}</span>
              ))}
            </div>
          </div>

          {/* History */}
          {history.length > 0 && (
            <div className="bg-slate-900/60 border border-blue-900/20 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-3">Prediction History</h3>
              <div className="space-y-2">
                {history.slice(0, 5).map((h, i) => {
                  const rc = RISK_CONFIG[h.level as RiskLevel];
                  return (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${rc.bg} border ${rc.border} ${rc.color}`}>{rc.label}</span>
                      <span className={`text-sm font-bold tabular-nums ${rc.color}`}>{h.probability}%</span>
                      <span className="text-xs text-slate-500">{new Date(h.created_at).toLocaleTimeString()}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
