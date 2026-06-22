/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Activity,
  Cpu,
  Tv,
  Wrench,
  AlertTriangle,
  Flame,
  ShieldCheck,
  CheckCircle,
  TrendingUp,
  Clock,
  Compass
} from 'lucide-react';
import {
  PowerConverterAsset,
  Alarm,
  DashboardMetrics,
  User
} from '../types';

interface DashboardProps {
  metrics: DashboardMetrics;
  assets: PowerConverterAsset[];
  alarms: Alarm[];
  currentUser: User;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ metrics, assets, alarms, currentUser, onNavigate }: DashboardProps) {
  const activeAlarms = alarms.filter(a => a.status !== 'resolved');
  const criticalAlarms = activeAlarms.filter(a => a.severity === 'critical');

  return (
    <div className="space-y-6">
      {/* Welcome Header Banner */}
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-linear-to-r from-slate-900 via-slate-950 to-cyan-950 p-6 shadow-xl scanner-sweep">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400 font-mono">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              Solenoid Sector 4 Diagnostic Station
            </div>
            <h1 className="text-3xl font-bold font-display text-white mt-1 tracking-tight">
              Welcome Back, {currentUser.name}
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl font-sans">
              Monitoring node active. Current clearance level: <span className="text-cyan-300 font-mono uppercase bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800/50">{currentUser.role}</span>. All diagnostic telemetry pipes are nominal.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-xs border border-slate-700/50 p-3 rounded-lg self-start md:self-auto">
            <span className="text-xs font-mono text-slate-400">SERVER STATUS:</span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              ONLINE
            </span>
          </div>
        </div>
      </div>

      {/* Grid of 7 Industrial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div className="glass rounded-xl p-5 shadow-sm hover:border-slate-700 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-mono font-medium">Total Converters</span>
            <Cpu className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tracking-tight text-white">{metrics.totalAssets}</span>
            <span className="text-xs text-slate-500 font-mono">NODES</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-sans flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span>Standby Ready</span>
            <span className="font-mono text-slate-350">{assets.filter(a => a.status === 'standby').length} nodes</span>
          </div>
        </div>

        {/* Active Assets */}
        <div className="glass status-glow-green rounded-xl p-5 shadow-sm hover:border-slate-700 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono font-medium">Active Generators</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tracking-tight text-cyan-455 text-white">{metrics.activeAssets}</span>
            <span className="text-xs text-cyan-400 font-mono">ONLINE</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-sans flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span>Power Output (Sum)</span>
            <span className="font-mono text-cyan-400">
              {(assets.reduce((sum, a) => sum + (a.status === 'online' ? a.powerOutput : 0), 0) / 1000).toFixed(2)} MW
            </span>
          </div>
        </div>

        {/* Assets Under Maintenance */}
        <div className="glass rounded-xl p-5 shadow-sm hover:border-slate-700 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-amber-500 font-mono font-medium">Bay Maintenance</span>
            <Wrench className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tracking-tight text-amber-500">{metrics.underMaintenance}</span>
            <span className="text-xs text-amber-500 font-mono">BAY ACTIVE</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-sans flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span>Completion Target</span>
            <span className="font-mono text-amber-400">{metrics.maintenanceCompletionRate}% rate</span>
          </div>
        </div>

        {/* Critical Alerts */}
        <div className={`glass rounded-xl p-5 shadow-sm transition duration-200 ${
          metrics.criticalAlerts > 0 ? 'border-red-900/80 bg-red-950/20 status-glow-red' : ''
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-red-500 font-mono font-medium">Critical Breaches</span>
            <AlertTriangle className={`h-5 w-5 ${metrics.criticalAlerts > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className={`text-3xl font-bold font-mono tracking-tight ${metrics.criticalAlerts > 0 ? 'text-red-500' : 'text-white'}`}>
              {metrics.criticalAlerts}
            </span>
            <span className="text-xs text-red-500 font-mono">ACTIVE LIMITS</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-sans flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span>Total Active Warns</span>
            <span className="font-mono text-red-400">{activeAlarms.length} alerts</span>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* System Health Score Gauge */}
        <div className="glass rounded-xl p-5 shadow-sm">
          <span className="text-xs uppercase tracking-widest text-slate-400 font-mono font-medium">Facility Health Coefficient</span>
          <div className="mt-6 flex flex-col items-center justify-center space-y-3">
            <div className="relative flex items-center justify-center">
              {/* Radial Score Render */}
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="54" strokeWidth="8" stroke="rgba(30, 41, 59, 0.5)" fill="transparent" />
                <circle cx="64" cy="64" r="54" strokeWidth="8" 
                  stroke={metrics.systemHealthScore > 85 ? "#06b6d4" : metrics.systemHealthScore > 65 ? "#f59e0b" : "#ef4444"} 
                  fill="transparent" 
                  strokeDasharray={2 * Math.PI * 54} 
                  strokeDashoffset={2 * Math.PI * 54 * (1 - metrics.systemHealthScore / 100)} 
                  strokeLinecap="round" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold font-mono text-white">{metrics.systemHealthScore}%</span>
                <span className="text-[10px] text-slate-400 font-mono uppercase">COEFF</span>
              </div>
            </div>
            <p className="text-xs text-center text-slate-400 font-sans">
              Weighted structural equation aggregating power converter heat indexes, current ripple tolerances, and interlock failures.
            </p>
          </div>
        </div>

        {/* System Mean Uptime Tracker */}
        <div className="glass rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-mono font-medium">Operational Mean Uptime</span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-bold font-mono tracking-tight text-emerald-400">{metrics.averageUptime}%</span>
              <span className="text-xs text-slate-500 font-mono">ANNUALIZED</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 font-sans">
              Dynamic operational integration tracking system failures relative to high-power physics run milestones. Limit exceeds target of 99.5%.
            </p>
          </div>
          <div className="space-y-2 mt-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Target Standard deviation</span>
              <span>&plusmn; 0.03%</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: '99.82%' }}></div>
            </div>
          </div>
        </div>

        {/* Maintenance Completion Matrix */}
        <div className="glass rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase tracking-widest text-slate-400 font-mono font-medium">Active Maintenance Backlog</span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-bold font-mono tracking-tight text-white">{metrics.maintenanceCompletionRate}%</span>
              <span className="text-xs text-slate-500 font-mono">RESOLVED TEMP</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 font-sans">
              Preventative queue status. Completed events compared with active correction pipelines for sector safety integration loops.
            </p>
          </div>
          <div className="space-y-2 mt-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Calibration Complete</span>
              <span>{assets.filter(a => a.status === 'online' || a.status === 'standby').length} / {assets.length} OK</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${metrics.maintenanceCompletionRate}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Bottom Section Layout: Alerts and Operational Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Critical Alerts Console (Left) */}
        <div className="glass rounded-xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
              <h2 className="text-lg font-bold font-display text-white">Active Grid Interlocks</h2>
            </div>
            <button 
              onClick={() => onNavigate('alarms')}
              className="text-xs font-mono text-cyan-400 hover:underline hover:text-cyan-300"
            >
              INVESTIGATE LOOP &rarr;
            </button>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {activeAlarms.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500 border border-dashed border-slate-800 rounded-lg">
                <ShieldCheck className="h-8 w-8 text-emerald-500/80 mb-2" />
                <span className="text-sm font-semibold text-slate-350">Diagnostic Loop Clear</span>
                <span className="text-xs text-slate-500">No active physical alert codes in sector registry.</span>
              </div>
            ) : (
              activeAlarms.map(alarm => (
                <div 
                  key={alarm.id} 
                  className={`p-3.5 rounded-lg border flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm transition duration-150 ${
                    alarm.severity === 'critical' 
                      ? 'border-red-950/80 bg-red-950/20 text-red-100 hover:bg-red-950/30' 
                      : alarm.severity === 'high'
                      ? 'border-amber-950 bg-amber-950/20 text-amber-100 hover:bg-amber-950/30'
                      : alarm.severity === 'medium'
                      ? 'border-yellow-950 bg-yellow-950/15 text-yellow-100'
                      : 'border-slate-800 bg-slate-950 text-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium uppercase border ${
                        alarm.severity === 'critical'
                          ? 'bg-red-500/20 border-red-500 text-red-400'
                          : alarm.severity === 'high'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                          : 'bg-slate-800 border-slate-700 text-slate-350'
                      }`}>
                        {alarm.severity}
                      </span>
                      <span className="font-semibold text-white">{alarm.assetName}</span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">{alarm.description}</p>
                    <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(alarm.timestamp).toLocaleTimeString()} &bull; Assigned: {alarm.assignedEngineer}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end md:self-auto">
                    <span className="text-[10px] font-mono bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded text-slate-450 uppercase">
                      {alarm.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Role-Based Quick Actions Panel (Right) */}
        <div className="glass rounded-xl p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold font-display text-white mb-4">Role Clearance Actions</h2>
            <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg space-y-2 mb-4">
              <div className="text-xs text-slate-500 font-mono">AUTHORIZED OPERATOR ACCOUNT:</div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-white">{currentUser.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase">
                  {currentUser.role}
                </span>
              </div>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Industrial action policies restrict interface controls to system-authorized clearance paths. Admin and Engineers carry safety authorization to commission or execute power regulator parameters. Maintenance can clear bay work orders.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => onNavigate('assets')}
              className="p-3 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-left rounded-lg group transition duration-150"
            >
              <Cpu className="h-4 w-4 text-cyan-400 mb-2 group-hover:scale-110 transition" />
              <div className="text-xs font-bold text-white">Grid Assets</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Manage &amp; config devices</div>
            </button>

            <button 
              onClick={() => onNavigate('monitoring')}
              className="p-3 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-left rounded-lg group transition duration-150"
            >
              <Activity className="h-4 w-4 text-emerald-400 mb-2 group-hover:scale-110 transition" />
              <div className="text-xs font-bold text-white">Live Monitor</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Scope waveform readouts</div>
            </button>

            <button 
              onClick={() => onNavigate('maintenance')}
              className="p-3 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-left rounded-lg group transition duration-150"
            >
              <Wrench className="h-4 w-4 text-amber-500 mb-2 group-hover:scale-110 transition" />
              <div className="text-xs font-bold text-white">Work Planner</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Corrective schedules</div>
            </button>

            <button 
              onClick={() => onNavigate('analytics')}
              className="p-3 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-left rounded-lg group transition duration-150"
            >
              <TrendingUp className="h-4 w-4 text-indigo-400 mb-2 group-hover:scale-110 transition" />
              <div className="text-xs font-bold text-white">Telematic Stats</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Failure trends &amp; analysis</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
