/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Bell,
  ShieldCheck,
  Zap,
  CheckCircle,
  AlertTriangle,
  ArrowUp,
  Trash2,
  Filter,
  User,
  Clock,
  Briefcase
} from 'lucide-react';
import { Alarm, AlarmSeverity, AlarmStatus, UserRole } from '../types';

interface AlarmsProps {
  alarms: Alarm[];
  userRole: UserRole;
  onAlarmAction: (id: string, action: 'acknowledge' | 'resolve' | 'escalate') => Promise<any>;
  onClearHistory: () => Promise<any>;
}

export default function Alarms({ alarms, userRole, onAlarmAction, onClearHistory }: AlarmsProps) {
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ACTIVE_ACK');

  // Filter logic
  const filteredAlarms = alarms.filter(al => {
    const matchesSeverity = severityFilter === 'ALL' || al.severity === severityFilter;
    
    if (statusFilter === 'ACTIVE_ACK') {
      return matchesSeverity && (al.status === 'active' || al.status === 'acknowledged');
    } else if (statusFilter === 'RESOLVED') {
      return matchesSeverity && al.status === 'resolved';
    } else {
      return matchesSeverity;
    }
  });

  const handleAction = async (id: string, action: 'acknowledge' | 'resolve' | 'escalate') => {
    try {
      await onAlarmAction(id, action);
    } catch (err: any) {
      alert("Diagnostic override failed: " + err.message);
    }
  };

  const handlePurge = async () => {
    if (userRole !== 'admin') {
      alert("AUTHORIZATION ERROR: Complete alarm log purge operations are restricted to System Administrators.");
      return;
    }
    const confirmPurge = window.confirm("[Clean Database] Are you sure you want to completely purge all RESOLVED historical alarm telemetry from storage?");
    if (confirmPurge) {
      await onClearHistory();
    }
  };

  return (
    <div className="space-y-6">
      {/* Alarms Header stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Active Alarms */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Unresolved Interlocks</span>
            <div className="text-2xl font-bold font-mono text-white mt-1">
              {alarms.filter(a => a.status !== 'resolved').length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-red-950/25 border border-red-900/40 flex items-center justify-center">
            <Bell className="h-5 w-5 text-red-500 animate-bounce" />
          </div>
        </div>

        {/* Critical alarms */}
        <div className="bg-slate-900/80 border border-slate-850 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Critical Alarms</span>
            <div className="text-2xl font-bold font-mono text-red-500 mt-1">
              {alarms.filter(a => a.status === 'active' && a.severity === 'critical').length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-red-950/20 border border-red-900 flex items-center justify-center pulsing-hazard">
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
        </div>

        {/* Acknowledged warnings */}
        <div className="bg-slate-900/80 border border-slate-850 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-mono">Acknowledged Workflows</span>
            <div className="text-2xl font-bold font-mono text-amber-500 mt-1">
              {alarms.filter(a => a.status === 'acknowledged').length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-amber-950/20 border border-amber-920 flex items-center justify-center">
            <Briefcase className="h-5 w-5 text-amber-500" />
          </div>
        </div>

        {/* Total resolved count */}
        <div className="bg-slate-900/80 border border-slate-850 rounded-xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">History Resolved</span>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
              {alarms.filter(a => a.status === 'resolved').length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-950/20 border border-emerald-910 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
          </div>
        </div>
      </div>

      {/* Control panel & filter list */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-display text-white">Alarm Incident Matrix Registers</h2>
            <p className="text-xs text-slate-400 mt-1">Track electromagnetic anomalies, timing jitters, or core thermal warning thresholds.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter state tab */}
            <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              <button
                onClick={() => setStatusFilter('ACTIVE_ACK')}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition ${
                  statusFilter === 'ACTIVE_ACK'
                    ? 'bg-slate-850 text-white'
                    : 'text-slate-405 text-slate-400 hover:text-slate-200'
                }`}
              >
                ACTIVE &bull; ACK
              </button>
              <button
                onClick={() => setStatusFilter('RESOLVED')}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition ${
                  statusFilter === 'RESOLVED'
                    ? 'bg-slate-850 text-white'
                    : 'text-slate-405 text-slate-400 hover:text-slate-200'
                }`}
              >
                RESOLVED HIST
              </button>
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition ${
                  statusFilter === 'ALL'
                    ? 'bg-slate-850 text-white'
                    : 'text-slate-405 text-slate-400 hover:text-slate-200'
                }`}
              >
                ALL EVENTS
              </button>
            </div>

            {/* Severity Filter select */}
            <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <select
                value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value)}
                className="bg-transparent border-none text-xs text-slate-300 font-sans focus:outline-hidden cursor-pointer"
              >
                <option value="ALL">Severity: All</option>
                <option value="critical">CRITICAL</option>
                <option value="high">HIGH</option>
                <option value="medium">MEDIUM</option>
                <option value="low">LOW</option>
              </select>
            </div>

            {/* Admin purge tool */}
            {userRole === 'admin' && statusFilter === 'RESOLVED' && (
              <button
                onClick={handlePurge}
                className="flex items-center gap-1 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/40 rounded-lg p-2 text-xs font-mono"
                title="Purge historical completed entries"
              >
                <Trash2 className="h-3.5 w-3.5" /> PURGE HISTORY
              </button>
            )}
          </div>
        </div>

        {/* Incidents stack */}
        <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
          {filteredAlarms.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-950/40 border border-dashed border-slate-855 border-slate-800 rounded-lg text-slate-500">
              <ShieldCheck className="h-10 w-10 text-emerald-500/60 mb-2" />
              <span className="text-sm font-semibold">Incident Grid Clear</span>
              <span className="text-xs text-slate-600 mt-1">No alarm logs match active priority settings.</span>
            </div>
          ) : (
            filteredAlarms.map(alarm => {
              const isActive = alarm.status === 'active';
              const isAck = alarm.status === 'acknowledged';
              const isResolved = alarm.status === 'resolved';

              return (
                <div
                  key={alarm.id}
                  className={`p-5 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-150 ${
                    alarm.severity === 'critical'
                      ? 'border-red-950/90 bg-red-950/10'
                      : alarm.severity === 'high'
                      ? 'border-amber-950 bg-amber-950/10'
                      : alarm.severity === 'medium'
                      ? 'border-yellow-950 bg-yellow-950/5'
                      : 'border-slate-800 bg-slate-950/50'
                  }`}
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase border ${
                        alarm.severity === 'critical'
                          ? 'bg-red-500/25 border-red-500 text-red-400 font-bold'
                          : alarm.severity === 'high'
                          ? 'bg-amber-500/25 border-amber-500 text-amber-400 font-semibold'
                          : alarm.severity === 'medium'
                          ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400'
                          : 'bg-slate-800 border-slate-705 text-slate-350'
                      }`}>
                        {alarm.severity}
                      </span>

                      <span className="text-xs font-mono text-slate-500 font-bold">[{alarm.id}]</span>
                      <h3 className="text-sm font-bold text-white leading-none">{alarm.assetName}</h3>
                    </div>

                    <p className="text-xs text-slate-300 leading-normal">{alarm.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-mono text-slate-500">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(alarm.timestamp).toLocaleString()}</span>
                      <span className="flex items-center gap-1"><User className="h-3 w-3" /> Assignee: {alarm.assignedEngineer}</span>
                      <span className="flex items-center gap-1 font-semibold text-slate-450 uppercase">&bull; Status: {alarm.status}</span>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center gap-2 self-start md:self-auto block shrink-0">
                    {/* Acknowledge */}
                    {isActive && (
                      <button
                        onClick={() => handleAction(alarm.id, 'acknowledge')}
                        className="px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 border border-amber-800/80 text-amber-400 hover:text-amber-300 font-mono text-[10px] uppercase font-bold rounded-lg transition"
                      >
                        ACKNOWLEDGE
                      </button>
                    )}

                    {/* Resolve */}
                    {(isActive || isAck) && (
                      <button
                        onClick={() => handleAction(alarm.id, 'resolve')}
                        className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 hover:text-emerald-300 font-mono text-[10px] uppercase font-bold rounded-lg transition"
                      >
                        RESOLVE ANOMALY
                      </button>
                    )}

                    {/* Escalate */}
                    {(isActive || isAck) && alarm.severity !== 'critical' && (
                      <button
                        onClick={() => handleAction(alarm.id, 'escalate')}
                        title="Escalate Warning Priority"
                        className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg transition"
                      >
                        <ArrowUp className="h-4.5 w-4.5 text-violet-400" />
                      </button>
                    )}

                    {isResolved && (
                      <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-mono text-emerald-500 bg-emerald-500/10 rounded-lg">
                        <CheckCircle className="h-3.5 w-3.5" /> SECURE NOMINAL
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
