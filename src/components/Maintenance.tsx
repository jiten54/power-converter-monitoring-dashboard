/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Wrench,
  Calendar,
  Clock,
  User,
  Plus,
  CheckCircle,
  FileText,
  DollarSign,
  AlertOctagon,
  TrendingUp,
  X,
  BookOpen
} from 'lucide-react';
import { MaintenanceRecord, PowerConverterAsset, MaintenanceType, UserRole } from '../types';

interface MaintenanceProps {
  maintenance: MaintenanceRecord[];
  assets: PowerConverterAsset[];
  userRole: UserRole;
  onScheduleMaintenance: (record: Partial<MaintenanceRecord>) => Promise<any>;
  onCompleteMaintenance: (id: string, cost: number, actionsTaken: string) => Promise<any>;
}

export default function Maintenance({ maintenance, assets, userRole, onScheduleMaintenance, onCompleteMaintenance }: MaintenanceProps) {
  const [activeTab, setActiveTab] = useState<'backlog' | 'calendar' | 'reports'>('backlog');
  
  // Modals state
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedMaint, setSelectedMaint] = useState<MaintenanceRecord | null>(null); // For completing maintenance

  // Schedule wizard form
  const [assetId, setAssetId] = useState(assets[0]?.id || '');
  const [maintType, setMaintType] = useState<MaintenanceType>('preventive');
  const [scheduleDate, setScheduleDate] = useState('');
  const [technicianName, setTechnicianName] = useState('Alex Kincaid');
  const [maintDesc, setMaintDesc] = useState('');
  const [targetCost, setTargetCost] = useState('350');

  // Complete work order form
  const [actualCost, setActualCost] = useState('350');
  const [actionsTaken, setActionsTaken] = useState('');

  const canMutate = userRole === 'admin' || userRole === 'engineer' || userRole === 'maintenance';

  const scheduledTasks = maintenance.filter(m => m.status === 'scheduled');
  const finishedTasks = maintenance.filter(m => m.status === 'completed');

  const handleOpenSchedule = () => {
    if (assets.length === 0) {
      alert("No available components. Configure active asset nodes in facility directories first.");
      return;
    }
    setAssetId(assets[0].id);
    setMaintType('preventive');
    setScheduleDate(new Date().toISOString().split('T')[0]);
    setTechnicianName('Alex Kincaid');
    setMaintDesc('');
    setTargetCost('350');
    setIsScheduleOpen(true);
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canMutate) return;

    const chosenAsset = assets.find(a => a.id === assetId);

    const payload: Partial<MaintenanceRecord> = {
      assetId,
      assetName: chosenAsset ? chosenAsset.name : "Auxiliary Converter",
      type: maintType,
      scheduleDate,
      technicianName,
      description: maintDesc,
      cost: Number(targetCost) || 0
    };

    try {
      await onScheduleMaintenance(payload);
      setIsScheduleOpen(false);
    } catch (err: any) {
      alert("Scheduling conflict: " + err.message);
    }
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaint) return;

    try {
      await onCompleteMaintenance(selectedMaint.id, Number(actualCost) || 350, actionsTaken);
      setSelectedMaint(null);
      setActionsTaken('');
    } catch (err: any) {
      alert("Failed to commit completion event parameters: " + err.message);
    }
  };

  // Generate calendar days for visual grid
  const renderCalendar = () => {
    const days = [];
    const today = new Date();
    // Generate 14 days representing current bi-weekly sprint
    for (let i = -3; i < 11; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      days.push(d);
    }

    return (
      <div className="grid grid-cols-2 md:grid-cols-7 gap-3 mt-4">
        {days.map((date, idx) => {
          const dateStr = date.toISOString().split('T')[0];
          const daysTasks = maintenance.filter(m => m.scheduleDate === dateStr);
          const isToday = date.toDateString() === today.toDateString();

          return (
            <div 
              key={idx} 
              className={`p-3 bg-slate-950 border rounded-lg hover:border-slate-700 min-h-[100px] flex flex-col justify-between transition ${
                isToday ? 'border-cyan-500' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono leading-none px-1.5 py-0.5 rounded ${
                  isToday ? 'bg-cyan-500/10 text-cyan-400 font-bold' : 'text-slate-400'
                }`}>
                  {date.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
                {isToday && <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>}
              </div>

              <div className="space-y-1.5 mt-2 grow overflow-y-auto">
                {daysTasks.map(t => (
                  <div 
                    key={t.id} 
                    onClick={() => t.status === 'scheduled' ? setSelectedMaint(t) : null}
                    className={`p-1.5 rounded text-[10px] font-mono cursor-pointer transition leading-tight ${
                      t.status === 'completed'
                        ? 'bg-emerald-950/30 border border-emerald-900/40 text-emerald-400 hover:bg-emerald-900/20'
                        : t.type === 'corrective'
                        ? 'bg-red-950/30 border border-red-900/40 text-red-400 hover:bg-red-900/20 animate-pulse'
                        : 'bg-amber-950/30 border border-amber-900/40 text-amber-400 hover:bg-amber-900/20'
                    }`}
                    title={`${t.type.toUpperCase()}: ${t.description}`}
                  >
                    <div className="font-semibold truncate">{t.assetName.substring(0, 15)}...</div>
                    <div className="text-[8px] text-slate-500">{t.technicianName}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Navigation and Actions */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Tabs */}
          <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('backlog')}
              className={`px-4 py-2 text-xs font-mono font-medium rounded-md transition ${
                activeTab === 'backlog' ? 'bg-slate-850 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              WORK BACKLOG
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-2 text-xs font-mono font-bold rounded-md transition ${
                activeTab === 'calendar' ? 'bg-slate-850 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SATELLITE CALENDAR
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-4 py-2 text-xs font-mono font-medium rounded-md transition ${
                activeTab === 'reports' ? 'bg-slate-850 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              COMPLETED SERVICE REGISTERS
            </button>
          </div>
        </div>

        {canMutate && (
          <button
            onClick={handleOpenSchedule}
            className="flex items-center gap-1.5 self-start md:self-auto px-4 py-2 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white font-mono text-xs rounded-lg font-medium transition"
          >
            <Plus className="h-4 w-4" /> CREATE WORK ORDER
          </button>
        )}
      </div>

      {/* Main Views */}
      {activeTab === 'backlog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Work list */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <h3 className="text-md font-bold font-display text-white mb-4">Active Sprints Work Items</h3>

              <div className="space-y-3.5 max-h-[600px] overflow-y-auto">
                {scheduledTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                    <CheckCircle className="h-10 w-10 text-emerald-500 mb-2" />
                    <span className="text-sm font-semibold text-slate-350 font-sans">No Outstanding Work Orders</span>
                    <span className="text-xs text-slate-600 mt-1">Diagnostic system tracks all devices at nominal threshold values.</span>
                  </div>
                ) : (
                  scheduledTasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`p-5 bg-slate-950 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${
                        task.type === 'corrective' ? 'border-red-950/80 bg-red-950/5' : 'border-slate-800'
                      }`}
                    >
                      <div className="space-y-1.5 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                            task.type === 'corrective'
                              ? 'bg-red-500/10 border-red-500 text-red-400'
                              : 'bg-amber-500/10 border-amber-500 text-amber-400'
                          }`}>
                            {task.type}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">[{task.id}]</span>
                          <h4 className="text-sm font-bold text-white">{task.assetName}</h4>
                        </div>
                        <p className="text-xs text-slate-300">{task.description}</p>
                        
                        <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
                          <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Target: {task.scheduleDate}</span>
                          <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> Assignee: {task.technicianName}</span>
                        </div>
                      </div>

                      {canMutate && (
                        <button
                          onClick={() => setSelectedMaint(task)}
                          className="px-4.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-white font-mono text-[10px] uppercase font-bold rounded-lg transition"
                        >
                          EXECUTE BAY WORK
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick specs sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-cyan-400" /> Facility Manual References
              </h3>
              
              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg space-y-1">
                  <span className="font-bold text-white">Preventive Protocol Cycle (PPC):</span>
                  <p className="text-[10px] text-slate-450 leading-normal ml-0.5">
                    Cryogenic sensors require helium-level inspection every 180 runs. Output thyristors require timing calibration cycles at 90 days.
                  </p>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg space-y-1">
                  <span className="font-bold text-white">Corrective Interlock Overrides:</span>
                  <p className="text-[10px] text-slate-405 leading-normal ml-0.5">
                    Triggered high-temperature critical warnings immediately place converter units in local lockouts. Technicians must service line water systems first.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-md font-bold font-display text-white">Bi-Weekly Facility Deployment Board</h3>
            <span className="text-xs font-mono text-slate-450 lowercase">active timeline</span>
          </div>
          {renderCalendar()}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
          <h3 className="text-md font-bold font-display text-white mb-4">Completed Service Logs</h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {finishedTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <FileText className="h-10 w-10 text-slate-600 mb-2" />
                <span className="text-sm font-semibold text-slate-350">Service Log Catalog Empty</span>
              </div>
            ) : (
              finishedTasks.map(task => (
                <div key={task.id} className="p-5 bg-slate-950 border border-slate-850 rounded-xl space-y-3 text-xs">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-850 pb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-[8px] font-mono bg-emerald-500/15 text-emerald-400 font-bold uppercase">COMPLETED</span>
                      <span className="text-xs font-mono text-slate-400">[{task.id}] {task.assetName}</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-emerald-400 flex items-center gap-0.5">
                      <DollarSign className="h-3.5 w-3.5" /> {task.cost.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Planned Maintenance Target</span>
                      <p className="text-slate-300 mt-1">{task.description}</p>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono text-emerald-500 font-bold">Actions Taken by Technician</span>
                      <p className="text-slate-205 text-emerald-400/90 mt-1">{task.actionsTaken}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-850/40">
                    <span>Calibration Date: {task.completionDate}</span>
                    <span>Approved By: {task.technicianName}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Schedule wizard Modal */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-5 border-b border-slate-850 bg-slate-950 rounded-t-xl">
              <h3 className="text-sm font-bold font-mono uppercase text-white">Create Work Assignment</h3>
              <button onClick={() => setIsScheduleOpen(false)} className="p-1 text-slate-500 hover:text-white rounded-lg"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase">Target Converter Unit</label>
                <select
                  value={assetId}
                  onChange={e => setAssetId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-300 focus:outline-hidden"
                >
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>[{a.id}] {a.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono uppercase">Task Priority Type</label>
                  <select
                    value={maintType}
                    onChange={e => setMaintType(e.target.value as MaintenanceType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-300 focus:outline-hidden"
                  >
                    <option value="preventive">PREVENTATIVE</option>
                    <option value="corrective">CORRECTIVE</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono uppercase">Calibration Timeline</label>
                  <input
                    type="date"
                    required
                    value={scheduleDate}
                    onChange={e => setScheduleDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-300 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono uppercase">Assigned Tech Specialist</label>
                  <select
                    value={technicianName}
                    onChange={e => setTechnicianName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-305 text-slate-300 focus:outline-hidden"
                  >
                    <option value="Alex Kincaid">Alex Kincaid (Maint Specialist)</option>
                    <option value="Sarah Connor">Sarah Connor (System Lead)</option>
                    <option value="Dave Bowman">Dave Bowman (Cryo Tech)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono uppercase">Planned Budget (USD)</label>
                  <input
                    type="number"
                    value={targetCost}
                    onChange={e => setTargetCost(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-300 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase">Service Description Targets</label>
                <textarea
                  required
                  rows={3}
                  value={maintDesc}
                  onChange={e => setMaintDesc(e.target.value)}
                  placeholder="State thyristor loop tests, quench sensors adjustments, flow monitors..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-hidden placeholder-slate-650"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-850 pt-4">
                <button type="button" onClick={() => setIsScheduleOpen(false)} className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 rounded-lg">DISMISS</button>
                <button type="submit" className="px-5 py-2 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white rounded-lg font-mono font-bold">DEPLOY TASK</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete execution card modal */}
      {selectedMaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-5 border-b border-slate-850 bg-slate-950 rounded-t-xl">
              <h3 className="text-sm font-bold font-mono uppercase text-white">Execute Service: {selectedMaint.id}</h3>
              <button onClick={() => setSelectedMaint(null)} className="p-1 text-slate-500 hover:text-white rounded-lg"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-950 border border-slate-850 rounded-md">
                <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">Assigned Work Order targets</span>
                <span className="text-white font-medium block mt-1">{selectedMaint.assetName}</span>
                <p className="text-slate-400 text-[11px] mt-1 leading-normal">{selectedMaint.description}</p>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase">Actual Material Cost (USD)</label>
                <input
                  type="number"
                  required
                  value={actualCost}
                  onChange={e => setActualCost(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase">Service Actions Taken &amp; Recalibration Remarks</label>
                <textarea
                  required
                  rows={4}
                  value={actionsTaken}
                  onChange={e => setActionsTaken(e.target.value)}
                  placeholder="e.g., Flushed standard coolant pipes. Replaced thyristor diode trigger board, tested output current ripple below 0.005%, calibrated quench loop sensor."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-205 text-white focus:outline-hidden placeholder-slate-650"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-850 pt-4">
                <button type="button" onClick={() => setSelectedMaint(null)} className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 rounded-lg">ABORT</button>
                <button type="submit" className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white rounded-lg font-mono font-bold">CLOSE EVENT</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
