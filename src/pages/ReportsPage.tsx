import React, { useState } from 'react';
import { FileText, Download, Calendar, BarChart3, Plus, Loader, CheckCircle, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type ReportType = 'daily' | 'weekly' | 'monthly' | 'accident' | 'performance' | 'driver_behaviour';

const REPORT_TEMPLATES = [
  { type: 'daily', label: 'Daily Report', desc: 'Complete daily fleet activity summary', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { type: 'weekly', label: 'Weekly Report', desc: '7-day performance and incident analysis', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  { type: 'monthly', label: 'Monthly Report', desc: 'Monthly fleet statistics and trends', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
  { type: 'accident', label: 'Accident Report', desc: 'Detailed incident and emergency log', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  { type: 'performance', label: 'Vehicle Performance', desc: 'Engine, fuel, speed, health metrics', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { type: 'driver_behaviour', label: 'Driver Behaviour', desc: 'Driver safety scores and violations', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
];

const SAMPLE_REPORTS = [
  { id: '1', title: 'Daily Fleet Report - Jul 2, 2026', report_type: 'daily', status: 'generated', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', title: 'Weekly Performance Report - W26 2026', report_type: 'weekly', status: 'generated', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '3', title: 'Accident Report - Jun 2026', report_type: 'accident', status: 'generated', created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: '4', title: 'Driver Behaviour Report - Jun 2026', report_type: 'driver_behaviour', status: 'generated', created_at: new Date(Date.now() - 259200000).toISOString() },
];

export default function ReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState(SAMPLE_REPORTS);
  const [generating, setGenerating] = useState<string | null>(null);
  const [format, setFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');

  async function generateReport(type: ReportType, label: string) {
    setGenerating(type);
    await new Promise(r => setTimeout(r, 1800));
    
    const title = `${label} - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    
    if (user) {
      const { data } = await supabase.from('reports').insert({
        title,
        report_type: type,
        status: 'generated',
        period_start: new Date(Date.now() - 86400000 * 30).toISOString().slice(0, 10),
        period_end: new Date().toISOString().slice(0, 10),
        data: { generated: true, records: Math.floor(Math.random() * 500 + 100) },
      }).select().single();
      if (data) setReports(prev => [data, ...prev]);
    } else {
      setReports(prev => [{
        id: Date.now().toString(),
        title,
        report_type: type,
        status: 'generated',
        created_at: new Date().toISOString(),
      }, ...prev]);
    }
    setGenerating(null);
  }

  function downloadReport(title: string) {
    const content = `SmartTrack AI - ${title}\n\nGenerated: ${new Date().toLocaleString()}\n\n[Report data would be exported here in ${format.toUpperCase()} format]`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_')}.${format === 'excel' ? 'xlsx' : format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex-1 p-6 space-y-6 overflow-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports</h1>
        <p className="text-slate-400 text-sm mt-1">Generate and export fleet analytics reports</p>
      </div>

      {/* Export format */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-400">Export as:</span>
        <div className="flex bg-slate-800/60 rounded-lg p-0.5 gap-0.5">
          {(['pdf', 'excel', 'csv'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all uppercase ${
                format === f ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Templates */}
      <div>
        <h3 className="text-white font-medium mb-3">Generate New Report</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REPORT_TEMPLATES.map(({ type, label, desc, color, bg, border }) => (
            <button
              key={type}
              onClick={() => !generating && generateReport(type as ReportType, label)}
              disabled={!!generating}
              className={`group text-left p-4 rounded-xl border ${border} ${bg} hover:opacity-90 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className={`text-sm font-semibold ${color} mb-1`}>{label}</div>
                  <div className="text-xs text-slate-400">{desc}</div>
                </div>
                {generating === type ? (
                  <Loader className={`w-4 h-4 ${color} animate-spin flex-shrink-0`} />
                ) : (
                  <Plus className={`w-4 h-4 ${color} flex-shrink-0 group-hover:scale-110 transition-transform`} />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Reports List */}
      <div>
        <h3 className="text-white font-medium mb-3">Generated Reports</h3>
        {reports.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No reports generated yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {reports.map(r => {
              const tpl = REPORT_TEMPLATES.find(t => t.type === r.report_type);
              return (
                <div
                  key={r.id}
                  className="flex items-center gap-4 p-4 bg-slate-900/60 border border-white/5 rounded-xl hover:border-blue-900/40 transition-all"
                >
                  <div className={`w-9 h-9 ${tpl?.bg || 'bg-slate-800'} border ${tpl?.border || 'border-white/10'} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <FileText className={`w-4 h-4 ${tpl?.color || 'text-slate-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{r.title}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-md flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Ready
                    </span>
                    <button
                      onClick={() => downloadReport(r.title)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs rounded-lg transition-colors"
                    >
                      <Download className="w-3 h-3" /> Download
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Reports This Month', value: reports.length, color: 'text-blue-400' },
          { label: 'Total Generated', value: reports.length + 28, color: 'text-cyan-400' },
          { label: 'Exports', value: 14, color: 'text-emerald-400' },
          { label: 'Scheduled', value: 3, color: 'text-amber-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-900/60 border border-white/5 rounded-xl p-4">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
