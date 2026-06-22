/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  BarChart4,
  DollarSign,
  AlertOctagon,
  Clock,
  RefreshCw,
  Info
} from 'lucide-react';
import { apiService } from '../services/api';

interface AnalyticsData {
  performanceTrends: { date: string; "Avg Active Grid Load (MW)": number; "System Utilization (%)": number; "Harmonic Distortion (%)": number; "Voltage Ripple Peak-to-Peak (mV)": number }[];
  temperatureTrends: { name: string; temp: number; max: number; status: string }[];
  failureDistribution: { category: string; count: number }[];
  maintenanceCosts: { quarter: string; preventive: number; corrective: number }[];
  downtimeSectorAnalysis: { sector: string; minutes: number }[];
  assetHealthScatter: { name: string; health: number; ageMonths: number }[];
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiService.fetchAnalytics();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-500">
        <RefreshCw className="h-10 w-10 animate-spin text-cyan-400 mb-3" />
        <span className="text-sm font-mono uppercase tracking-wider">Syncing diagnostics database...</span>
      </div>
    );
  }

  // --- SVG HELPERS ---
  const lineValues = data.performanceTrends.map(p => p["Avg Active Grid Load (MW)"]);
  const maxLineVal = Math.max(...lineValues);

  return (
    <div className="space-y-6">
      {/* Header telemetry info */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
            <BarChart4 className="h-5 w-5 text-indigo-400" /> Facility Telematics &amp; Analytics
          </h2>
          <p className="text-xs text-slate-400 mt-1">Aggregated logs processing historical grid performance indicators, failure rates, and service cost structures.</p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs font-mono text-slate-350 rounded-lg transition"
        >
          <RefreshCw className="h-3.5 w-3.5" /> RE-CALIBRATE FEED
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Performance Grid Load Trends (7 Days Line) - Col 7 */}
        <div className="lg:col-span-12 xl:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-350 flex items-center gap-1.5">
              <TrendingUp className="h-4.5 w-4.5 text-cyan-405 text-cyan-400" /> Active Grid Load &bull; past 7 days
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Unit: Megawatts (MW)</span>
          </div>

          {/* Lines SVG */}
          <div className="relative h-64 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden p-4">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,41,59,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,41,59,0.15)_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            
            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
              {/* Plot grid line */}
              <path
                d={data.performanceTrends.map((p, idx) => {
                  const x = (idx / 6) * 480 + 10;
                  const ratio = p["Avg Active Grid Load (MW)"] / maxLineVal;
                  const y = 190 - ratio * 150;
                  return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                }).join(' ')}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              
              {/* Highlight Nodes */}
              {data.performanceTrends.map((p, idx) => {
                const x = (idx / 6) * 480 + 10;
                const ratio = p["Avg Active Grid Load (MW)"] / maxLineVal;
                const y = 190 - ratio * 150;
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r="4"
                    className="fill-cyan-500 stroke-slate-950 stroke-2 cursor-pointer hover:r-6 hover:fill-white transition-all duration-150"
                  />
                );
              })}
            </svg>

            {/* Labels timeline */}
            <div className="absolute bottom-1 left-4 right-4 flex justify-between text-[8px] font-mono text-slate-500 uppercase">
              {data.performanceTrends.map((p, idx) => (
                <span key={idx} style={{left: `${(idx / 6) * 94}%`}}>{p.date}</span>
              ))}
            </div>

            {/* Float value indicators on dots */}
            <div className="absolute top-2 left-4 flex gap-4 text-[10px] font-mono">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyan-400"></span> Active Load</span>
            </div>
          </div>
        </div>

        {/* Component Failures Distribution - Col 5 */}
        <div className="lg:col-span-12 xl:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-6">
          <h3 className="text-sm font-bold font-mono uppercase text-slate-350 mb-6 flex items-center gap-1.5">
            <AlertOctagon className="h-4.5 w-4.5 text-red-500" /> Historic Breakdown Categories
          </h3>

          <div className="space-y-4">
            {data.failureDistribution.map((item, idx) => {
              const maxCount = Math.max(...data.failureDistribution.map(f => f.count));
              const percentage = Math.round((item.count / maxCount) * 100);

              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300 font-medium">{item.category}</span>
                    <span className="text-slate-500 font-semibold">{item.count} occurrences</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                    <div 
                      className="bg-red-500/80 h-full rounded-full" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Maintenance cost grouping Per Quarter - Col 6 */}
        <div className="lg:col-span-12 xl:col-span-6 bg-slate-900/80 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-350 flex items-center gap-1.5">
              <DollarSign className="h-4.5 w-4.5 text-emerald-400" /> Maintenance Expenditure Indexes
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Per Quarter (USD)</span>
          </div>

          <div className="space-y-4">
            {data.maintenanceCosts.map((c, idx) => {
              const total = c.preventive + c.corrective;
              const maxTotal = Math.max(...data.maintenanceCosts.map(m => m.preventive + m.corrective));
              const prevPct = (c.preventive / maxTotal) * 100;
              const corrPct = (c.corrective / maxTotal) * 100;

              return (
                <div key={idx} className="flex items-center gap-4 text-xs">
                  <span className="w-16 font-mono text-[10px] text-slate-450 uppercase">{c.quarter}</span>
                  <div className="grow bg-slate-950 h-5 rounded-md overflow-hidden border border-slate-850 flex font-mono text-[9px] text-white">
                    <div 
                      className="bg-cyan-600 hover:bg-cyan-500 transition duration-150 flex items-center justify-center shrink-0"
                      style={{ width: `${prevPct}%` }}
                      title={`Preventive: ${c.preventive.toLocaleString()} USD`}
                    >
                      {prevPct > 15 && 'PREV'}
                    </div>
                    <div 
                      className="bg-amber-600 hover:bg-amber-500 transition duration-150 flex items-center justify-center shrink-0"
                      style={{ width: `${corrPct}%` }}
                      title={`Corrective: ${c.corrective.toLocaleString()} USD`}
                    >
                      {corrPct > 15 && 'CORR'}
                    </div>
                  </div>
                  <span className="w-16 text-right font-mono text-slate-300 font-semibold">${total.toLocaleString()}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-850 flex justify-center gap-6 text-[10px] font-mono">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-cyan-600"></span> Preventive Services</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-amber-600"></span> Corrective Services</span>
          </div>
        </div>

        {/* Outage downtime sector limits - Col 6 */}
        <div className="lg:col-span-12 xl:col-span-6 bg-slate-900/80 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold font-mono uppercase text-slate-350 flex items-center gap-1.5">
              <Clock className="h-4.5 w-4.5 text-indigo-400 animate-pulse" /> Outage Down-time Analysis
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Minutes Online Defect</span>
          </div>

          <div className="space-y-4">
            {data.downtimeSectorAnalysis.map((sector, idx) => {
              const maxMin = Math.max(...data.downtimeSectorAnalysis.map(d => d.minutes), 1);
              const percentage = (sector.minutes / maxMin) * 100;

              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300 font-medium">{sector.sector}</span>
                    <span className="text-slate-450 text-slate-400 font-semibold">{sector.minutes} min</span>
                  </div>
                  <div className="w-full bg-slate-950 h-3 rounded-lg overflow-hidden border border-slate-850">
                    <div 
                      className={`h-full rounded-lg transition-all duration-500 ${
                        sector.minutes > 80 ? 'bg-red-500/80' : sector.minutes > 30 ? 'bg-amber-500/80' : 'bg-emerald-500/80'
                      }`}
                      style={{ width: `${Math.max(2, percentage)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
