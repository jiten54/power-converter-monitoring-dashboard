/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Search,
  Download,
  FileSpreadsheet,
  FileCode,
  ShieldAlert,
  RefreshCw,
  Clock,
  User,
  Monitor
} from 'lucide-react';
import { AuditLog } from '../types';
import { apiService } from '../services/api';

export default function AuditConsole() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState('ALL');

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await apiService.fetchAuditLogs();
      setLogs(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    
    // Auto refresh logs every 8 seconds to capture real-time simulations
    const interval = setInterval(loadLogs, 8000);
    return () => clearInterval(interval);
  }, []);

  const actions = Array.from(new Set(logs.map(l => l.action)));

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.username.toLowerCase().includes(search.toLowerCase()) || 
                          log.details.toLowerCase().includes(search.toLowerCase()) || 
                          log.action.toLowerCase().includes(search.toLowerCase());
    const matchesAction = selectedAction === 'ALL' || log.action === selectedAction;
    return matchesSearch && matchesAction;
  });

  // Export to CSV
  const handleExportCSV = () => {
    if (logs.length === 0) return;
    
    const headers = ['Log ID', 'Timestamp', 'User ID', 'Username', 'Action Event', 'Details'];
    const rows = logs.map(log => [
      log.id,
      log.timestamp,
      log.userId,
      log.username,
      log.action.replace(/"/g, '""'),
      log.details.replace(/"/g, '""')
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `facility_audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to generic printable report (equivalent to raw telemetry report)
  const handleExportReportPrinters = () => {
    // Generate a simple print-ready window with custom styles
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Popup blocked! Access denied by frames rules. Allow popups to print report.");
      return;
    }

    const htmlContent = `
      <html>
        <head>
          <title>Scientific Research Facility - Power Monitoring Audit Report</title>
          <style>
            body { font-family: monospace; padding: 30px; background: #fff; color: #000; }
            h1 { font-size: 16px; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
            th, td { border: 1px solid #ddd; padding: 6px 10px; text-align: left; }
            th { background: #f0f0f0; }
            .header-info { margin-bottom: 20px; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>ENTERPRISE ACTIVE POWER REGULATOR TELEMETRY HISTORY REPORT</h1>
          <div class="header-info">
            <strong>Facility Segment:</strong> sector-4-solenoid-diagnostic-node<br/>
            <strong>Exported At:</strong> ${new Date().toLocaleString()}<br/>
            <strong>Total Logs Processed:</strong> ${filteredLogs.length} cases<br/>
          </div>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>TIMESTAMP</th>
                <th>USER</th>
                <th>ACTION</th>
                <th>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              ${filteredLogs.map(l => `
                <tr>
                  <td>${l.id}</td>
                  <td>${new Date(l.timestamp).toLocaleString()}</td>
                  <td>${l.username}</td>
                  <td>${l.action.toUpperCase()}</td>
                  <td>${l.details}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Search and export buttons */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 grow max-w-2xl">
          {/* Search bar */}
          <div className="relative grow">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search active console trace..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-slate-200 focus:outline-hidden focus:border-slate-700"
            />
          </div>

          {/* Action category filter */}
          <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 shrink-0">
            <Terminal className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={selectedAction}
              onChange={e => setSelectedAction(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-300 font-mono focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">Action: All</option>
              {actions.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Exports */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 rounded-lg p-2 transition"
            title="Download CSV spreadsheet"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> CSV EXPORT
          </button>
          
          <button
            onClick={handleExportReportPrinters}
            className="flex items-center gap-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 rounded-lg p-2 transition"
            title="Export printable PDF report"
          >
            <Download className="h-4 w-4 text-cyan-400" /> DOWNLOAD REPORT
          </button>
        </div>
      </div>

      {/* Terminal Grid */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-inner font-mono text-xs flex flex-col relative h-[500px]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-slate-850 pb-3 mb-4 text-slate-500 text-[10px]">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/80"></span>
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80"></span>
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-500/80"></span>
            </span>
            <span>SYSTEM CONSOLE ACTIVE Handshake [SECURE CONNECTION SSL/TSX]</span>
          </div>
          <div>
            {loading ? (
              <span className="flex items-center gap-1.5"><RefreshCw className="h-3 w-3 animate-spin" /> STREAMING...</span>
            ) : (
              <span>ONLINE BACKUP PERSIST SYNC</span>
            )}
          </div>
        </div>

        {/* Scroll logs output */}
        <div className="grow overflow-y-auto space-y-2.5 scrollbar-thin pr-2">
          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-655 text-slate-600">
              <ShieldAlert className="h-8 w-8 text-slate-600 mb-2" />
              <span>TERMINAL RAW FEED INACTIVE</span>
              <span className="text-[10px] text-slate-705 mt-1">Check filters or trigger active events.</span>
            </div>
          ) : (
            filteredLogs.map((log, idx) => {
              const isStatusLog = log.action === "System Startup";
              const isErrorLog = log.action.includes("Alarm") || log.action.includes("Breach") || log.severity === "critical";
              const isCommission = log.action.includes("Commission") || log.action.includes("Complete");

              return (
                <div key={log.id} className="font-mono text-[11px] leading-relaxed flex items-start gap-2.5 hover:bg-slate-900/40 p-1 rounded">
                  <span className="text-slate-500 shrink-0 select-none">[{idx + 1}]</span>
                  <span className="text-slate-500 shrink-0 whitespace-nowrap">{new Date(log.timestamp).toLocaleTimeString([], {hour12:false})}</span>
                  <span className={`px-1 rounded-sm text-[9px] uppercase shrink-0 ${
                    isStatusLog ? 'bg-slate-800 text-slate-300' :
                    isErrorLog ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                    isCommission ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10'
                  }`}>
                    {log.action}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 font-bold flex items-center gap-0.5"><User className="h-3 w-3" /> {log.username} :</span>
                    <span className="text-slate-205 text-slate-200">{log.details}</span>
                    {log.ipAddress && (
                      <span className="text-[10px] text-slate-600 flex items-center gap-0.5 select-all font-sans">
                        &bull; <Monitor className="h-2.5 w-2.5" /> host IP: {log.ipAddress}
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
