import React, { useEffect, useRef, useState } from 'react';
import { 
  Shield, Activity, MapPin, AlertTriangle, Cpu, Eye, Zap, Car, 
  ChevronRight, CheckCircle, ArrowRight, Navigation, Lock, BarChart3,
  Radio, TrendingUp, Users, Bell, FileText, Star
} from 'lucide-react';

type Page = 'home' | 'dashboard' | 'tracking' | 'prediction' | 'driver' | 
  'speed' | 'emergency' | 'notifications' | 'reports' | 'admin' | 'analytics' | 'auth';

export default function HomePage({ setCurrentPage }: { setCurrentPage: (p: Page) => void }) {
  const [animatedStats, setAnimatedStats] = useState({ vehicles: 0, accidents: 0, accuracy: 0, uptime: 0 });
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        animateCounter('vehicles', 10000);
        animateCounter('accidents', 94);
        animateCounter('accuracy', 98);
        animateCounter('uptime', 99);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  function animateCounter(key: keyof typeof animatedStats, target: number) {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      setAnimatedStats(prev => ({ ...prev, [key]: Math.round(current) }));
      if (current >= target) clearInterval(timer);
    }, duration / steps);
  }

  const features = [
    { icon: Navigation, title: 'Live GPS Tracking', desc: 'Real-time vehicle location with route history and estimated arrival times.', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { icon: Cpu, title: 'AI Accident Prevention', desc: 'Machine learning models predict accident risk with 98% accuracy.', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
    { icon: Eye, title: 'Driver Monitoring', desc: 'Computer vision detects drowsiness, distraction, and seat belt usage.', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { icon: AlertTriangle, title: 'Emergency Detection', desc: 'Automatic crash detection with instant alerts to emergency services.', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    { icon: BarChart3, title: 'AI Analytics', desc: 'Comprehensive dashboards with speed, fuel, health, and risk analytics.', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
    { icon: Radio, title: 'Real-time Alerts', desc: 'Instant notifications for overspeed, offline, fatigue, and low battery.', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
  ];

  const stats = [
    { label: 'Vehicles Monitored', value: animatedStats.vehicles.toLocaleString() + '+', suffix: '' },
    { label: 'Accidents Prevented', value: animatedStats.accidents + '%', suffix: '' },
    { label: 'AI Accuracy', value: animatedStats.accuracy + '%', suffix: '' },
    { label: 'System Uptime', value: animatedStats.uptime + '.9%', suffix: '' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-600/6 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/5 rounded-full blur-[150px]" />
          {/* Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-sm text-blue-400 mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            AI-Powered Vehicle Intelligence Platform
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6">
            <span className="text-white">Smart Vehicle</span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text text-transparent">
              Tracking & Safety
            </span>
          </h1>

          <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Prevent accidents before they happen. AI-driven monitoring, real-time GPS tracking, 
            and intelligent driver analysis to protect your fleet and save lives.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={() => setCurrentPage('auth')}
              className="group flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/30 hover:shadow-blue-500/50 hover:scale-105"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="flex items-center gap-2 px-8 py-4 border border-white/10 hover:border-white/20 text-white font-semibold rounded-xl transition-all duration-300 hover:bg-white/5 backdrop-blur-sm"
            >
              View Demo Dashboard
            </button>
          </div>

          {/* Animated vehicle visual */}
          <div className="relative mx-auto max-w-4xl">
            <div className="bg-slate-900/60 backdrop-blur border border-blue-900/40 rounded-2xl p-6 shadow-2xl shadow-blue-950/40">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-500 rounded-full" />
                  <span className="w-3 h-3 bg-yellow-500 rounded-full" />
                  <span className="w-3 h-3 bg-green-500 rounded-full" />
                </div>
                <span className="text-xs text-slate-500 font-mono">SmartTrack AI Dashboard</span>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Active Vehicles', value: '24', color: 'text-blue-400', icon: Car, trend: '+2' },
                  { label: 'Risk Alerts', value: '3', color: 'text-amber-400', icon: AlertTriangle, trend: '-1' },
                  { label: 'AI Accuracy', value: '98.4%', color: 'text-emerald-400', icon: Cpu, trend: '+0.2' },
                  { label: 'Trips Today', value: '147', color: 'text-cyan-400', icon: Navigation, trend: '+12' },
                ].map(({ label, value, color, icon: Icon, trend }) => (
                  <div key={label} className="bg-slate-800/60 rounded-xl p-3 border border-white/5">
                    <div className="flex items-center justify-between mb-2">
                      <Icon className={`w-4 h-4 ${color}`} />
                      <span className="text-xs text-emerald-400">{trend}</span>
                    </div>
                    <div className={`text-xl font-bold ${color}`}>{value}</div>
                    <div className="text-xs text-slate-500 mt-1">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 h-24 bg-slate-800/60 rounded-xl border border-white/5 flex items-center justify-center overflow-hidden relative">
                <div className="absolute inset-0 flex items-end px-4 pb-2 gap-1">
                  {[40,55,35,70,85,60,45,75,90,65,80,70,55,85,95,72,68,82,76,88].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-blue-600/60 to-blue-400/40 rounded-t"
                      style={{ height: `${h}%`, animationDelay: `${i * 0.05}s` }}
                    />
                  ))}
                </div>
                <span className="relative text-xs text-slate-500 bg-slate-800/80 px-2 py-1 rounded">Risk Score History - Last 20 Hours</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section ref={statsRef} className="py-20 border-y border-blue-900/20 bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2 tabular-nums">{value}</div>
                <div className="text-slate-400 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-xs text-blue-400 mb-4">
              Comprehensive Feature Set
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything You Need to <span className="text-blue-400">Stay Safe</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Our AI-powered platform combines cutting-edge computer vision, machine learning, and real-time data to deliver unmatched fleet safety.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color, bg, border }) => (
              <div
                key={title}
                className="group p-6 bg-slate-900/60 border border-white/5 rounded-2xl hover:border-blue-900/40 transition-all duration-300 hover:bg-slate-900/80 hover:-translate-y-1 cursor-pointer"
                onClick={() => {
                  const map: Record<string, Page> = {
                    'Live GPS Tracking': 'tracking',
                    'AI Accident Prevention': 'prediction',
                    'Driver Monitoring': 'driver',
                    'Emergency Detection': 'emergency',
                    'AI Analytics': 'analytics',
                    'Real-time Alerts': 'notifications',
                  };
                  setCurrentPage(map[title] || 'dashboard');
                }}
              >
                <div className={`w-12 h-12 ${bg} border ${border} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <h3 className="text-white font-semibold mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                <div className={`flex items-center gap-1 mt-4 text-xs ${color} opacity-0 group-hover:opacity-100 transition-opacity`}>
                  Explore <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              How <span className="text-blue-400">SmartTrack AI</span> Works
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Connect Your Fleet', desc: 'Add vehicles and install tracking devices. Our platform auto-configures and begins monitoring immediately.', icon: Car },
              { step: '02', title: 'AI Analyzes Everything', desc: 'Our ML models process speed, location, driver behavior, weather, and traffic in real-time.', icon: Cpu },
              { step: '03', title: 'Get Instant Alerts', desc: 'Receive risk predictions, safety alerts, and emergency notifications before incidents occur.', icon: Bell },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="relative">
                <div className="bg-slate-900/60 border border-blue-900/20 rounded-2xl p-6">
                  <div className="text-5xl font-black text-blue-900/60 mb-4 font-mono">{step}</div>
                  <div className="w-10 h-10 bg-blue-600/20 border border-blue-500/20 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="relative bg-gradient-to-b from-blue-600/20 to-blue-900/10 border border-blue-500/20 rounded-3xl p-12 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1),transparent_70%)]" />
            <div className="relative">
              <Shield className="w-12 h-12 text-blue-400 mx-auto mb-6" />
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Start Protecting Your Fleet Today
              </h2>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                Join thousands of fleet operators who trust SmartTrack AI to keep their drivers and vehicles safe.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => setCurrentPage('auth')}
                  className="group flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/30 hover:scale-105"
                >
                  Get Started Free <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => setCurrentPage('dashboard')}
                  className="flex items-center justify-center gap-2 px-8 py-4 border border-white/10 hover:border-blue-500/30 text-white font-semibold rounded-xl transition-all duration-300 hover:bg-blue-950/30"
                >
                  View Demo
                </button>
              </div>
              <div className="flex items-center justify-center gap-6 mt-8">
                {['No credit card required', 'Free 30-day trial', '24/7 support'].map(t => (
                  <div key={t} className="flex items-center gap-1.5 text-sm text-slate-400">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-900/20 py-12 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-white text-sm"><span className="text-blue-400">Smart</span>Track AI</span>
            </div>
            <p className="text-xs text-slate-500">
              &copy; 2026 SmartTrack AI. AI-Powered Vehicle Safety Platform.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
