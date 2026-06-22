/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  Zap,
  Thermometer,
  Disc,
  Play,
  Pause,
  AlertTriangle,
  Lightbulb,
  Radio,
  Sliders
} from 'lucide-react';
import { PowerConverterAsset } from '../types';

interface LiveMonitorProps {
  assets: PowerConverterAsset[];
}

interface TelemetryPoint {
  time: string;
  voltage: number;
  current: number;
  temp: number;
  power: number;
}

export default function LiveMonitor({ assets }: LiveMonitorProps) {
  const onlineAssets = assets.filter(a => a.status === 'online');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id || '');
  const [history, setHistory] = useState<Record<string, TelemetryPoint[]>>({});
  const [isRecording, setIsRecording] = useState(true);
  const [pulseCount, setPulseCount] = useState(0);

  const selectedAsset = assets.find(a => a.id === selectedAssetId) || assets[0];

  // Capture asset data changes and append to historical trace array
  useEffect(() => {
    if (!isRecording) return;

    // Run interval to record current values of all online assets
    const interval = setInterval(() => {
      setHistory(prev => {
        const nextHist = { ...prev };
        
        assets.forEach(asset => {
          if (!nextHist[asset.id]) {
            nextHist[asset.id] = [];
          }

          const pts = nextHist[asset.id];
          const timeStr = new Date().toLocaleTimeString([], { hour12: false });
          
          const newPt: TelemetryPoint = {
            time: timeStr,
            voltage: asset.status === 'online' ? asset.voltage : 0,
            current: asset.status === 'online' ? asset.current : 0,
            temp: asset.operatingTemperature,
            power: asset.status === 'online' ? asset.powerOutput : 0
          };

          const updatedPts = [...pts, newPt];
          // Keep last 15 points
          if (updatedPts.length > 20) {
            updatedPts.shift();
          }
          nextHist[asset.id] = updatedPts;
        });

        return nextHist;
      });

      setPulseCount(p => p + 1);
    }, 2000);

    return () => clearInterval(interval);
  }, [assets, isRecording]);

  const currentHistory = selectedAsset ? (history[selectedAsset.id] || []) : [];

  // Helper to generate SVG Path points from historic scalar values
  const getSvgPath = (
    pts: TelemetryPoint[],
    key: 'voltage' | 'current' | 'temp' | 'power',
    maxVal: number,
    height: number,
    width: number
  ) => {
    if (pts.length < 2) return '';
    const padding = 10;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // Find absolute maximum in series to prevent index clipping
    const seriesVals = pts.map(p => p[key]);
    const maxValFound = Math.max(...seriesVals, maxVal, 1);

    const stepX = chartWidth / (pts.length - 1);
    
    return pts.map((pt, idx) => {
      const x = padding + idx * stepX;
      // invert Y coordinate for SVG space
      const y = padding + chartHeight - (pt[key] / maxValFound) * chartHeight;
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Inject a manual system current transient surge to inspect automatic breaker dynamics
  const handleInjectTransient = async () => {
    if (!selectedAsset) return;
    try {
      // Simulate by making a PUT request with a elevated temperature and load transient
      const raisedV = selectedAsset.voltage * 1.08; // 8% electrical load spike
      const raisedI = selectedAsset.current * 1.15; // 15% phase load surge
      const raisedT = selectedAsset.operatingTemperature + 3.5; // Instant thermal heating step

      await fetch(`/api/assets/${selectedAsset.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voltage: Math.round(raisedV * 10) / 10,
          current: Math.round(raisedI * 10) / 10,
          operatingTemperature: Math.round(raisedT * 10) / 10
        })
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Node selector rail */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
            <Radio className="h-5 w-5 text-cyan-400 animate-pulse" /> Live Telemetry Waveform Scopes
          </h2>
          <p className="text-xs text-slate-400 mt-1">Oscilloscope feed tracking transient harmonic phases and cryogenic regulators in real-time.</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500">TARGET NODE:</span>
          <select
            value={selectedAssetId}
            onChange={e => setSelectedAssetId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg py-1.5 px-3 text-xs font-sans text-slate-300 focus:outline-hidden"
          >
            {assets.map(a => (
              <option key={a.id} value={a.id}>
                [{a.id}] {a.name} ({a.status})
              </option>
            ))}
          </select>

          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`p-2 rounded-lg border transition ${
              isRecording 
                ? 'bg-cyan-950 border-cyan-800 text-cyan-400' 
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}
            title={isRecording ? 'Pause feed stream' : 'Resume feed stream'}
          >
            {isRecording ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {selectedAsset ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active stats column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex items-center gap-2.5">
                <Disc className={`h-5 w-5 ${selectedAsset.status === 'online' ? 'text-cyan-40 animate-spin text-cyan-400' : 'text-slate-500'}`} style={{animationDuration: '3s'}} />
                <h3 className="text-sm font-bold font-mono uppercase text-slate-350 tracking-wider">Device Signal Status</h3>
              </div>

              {/* Dynamic telemetry dials */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-xs text-slate-500 font-mono">NODE IDENTIFIER</span>
                  <span className="text-sm font-mono font-bold text-white">{selectedAsset.id}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-xs text-slate-500 font-mono">GRID WAVE VOLTAGE</span>
                  <span className="text-sm font-mono font-bold text-cyan-400">
                    {selectedAsset.status === 'online' ? `${selectedAsset.voltage.toLocaleString()} V` : '0 V'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-xs text-slate-500 font-mono">RMS GRID CURRENT</span>
                  <span className="text-sm font-mono font-bold text-cyan-400">
                    {selectedAsset.status === 'online' ? `${selectedAsset.current.toLocaleString()} A` : '0 A'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-xs text-slate-500 font-mono">POWER RATING</span>
                  <span className="text-sm font-mono font-bold text-white">
                    {selectedAsset.status === 'online' ? `${selectedAsset.powerOutput.toLocaleString()} kW` : '0 kW'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <span className="text-xs text-slate-500 font-mono">MODULE EFFICIENCY</span>
                  <span className="text-sm font-mono font-bold text-white">{selectedAsset.efficiency}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-mono">TEMPERATURE GAP</span>
                  <span className="text-sm font-mono font-bold text-amber-500">{selectedAsset.operatingTemperature.toFixed(2)} &deg;C</span>
                </div>
              </div>

              {/* Simulation interventions */}
              {selectedAsset.status === 'online' && (
                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  <button
                    onClick={handleInjectTransient}
                    className="w-full flex items-center justify-center gap-2 p-3 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/40 rounded-lg font-mono text-xs font-semibold transition"
                  >
                    <Sliders className="h-4 w-4" /> INJECT GRID TRANSIENT SURGE
                  </button>
                  <p className="text-[10px] text-slate-500 leading-normal text-center">
                    Simulates immediate high-voltage inductive phase kickback to test limits. High alert threshold triggers automatic dampeners.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Scrolling Waves Charts Columns */}
          <div className="lg:col-span-8 space-y-6">
            {currentHistory.length < 2 ? (
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-20 text-center text-slate-500">
                <div className="flex flex-col items-center justify-center">
                  <Activity className="h-10 w-10 text-slate-600 animate-pulse mb-3" />
                  <span className="text-sm font-semibold text-slate-350">Listening to Waveform Carrier Signal</span>
                  <span className="text-xs text-slate-650 mt-1">Collecting telemetry points. Graph lines will render momentarily...</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Voltage Core Oscilloscope */}
                <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
                    <span className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-cyan-400" /> Output Potential Wave
                    </span>
                    <span className="text-xs font-mono font-semibold text-cyan-400">
                      {selectedAsset.status === 'online' ? `${selectedAsset.voltage} V` : '0 V'}
                    </span>
                  </div>
                  
                  {/* Scope Plot Svg */}
                  <div className="relative h-44 bg-slate-950 border border-slate-850 rounded-lg overflow-hidden flex items-center justify-center">
                    {/* Grid Background Pattern */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,41,59,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,41,59,0.2)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                    <svg className="w-full h-full absolute inset-0">
                      <path
                        d={getSvgPath(currentHistory, 'voltage', selectedAsset.maxVoltage, 176, 300)}
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Current Oscilloscope */}
                <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
                    <span className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-pink-400" /> Current Phase Load
                    </span>
                    <span className="text-xs font-mono font-semibold text-pink-400">
                      {selectedAsset.status === 'online' ? `${selectedAsset.current} A` : '0 A'}
                    </span>
                  </div>

                  <div className="relative h-44 bg-slate-950 border border-slate-850 rounded-lg overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,41,59,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,41,59,0.2)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                    <svg className="w-full h-full absolute inset-0">
                      <path
                        d={getSvgPath(currentHistory, 'current', selectedAsset.maxCurrent, 176, 300)}
                        fill="none"
                        stroke="#f472b6"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Temperature Trend */}
                <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
                    <span className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-1.5">
                      <Thermometer className="h-3.5 w-3.5 text-amber-500" /> Core Thermal Ramp
                    </span>
                    <span className="text-xs font-mono font-semibold text-amber-500">
                      {selectedAsset.operatingTemperature.toFixed(2)} &deg;C
                    </span>
                  </div>

                  <div className="relative h-44 bg-slate-950 border border-slate-850 rounded-lg overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,41,59,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,41,59,0.2)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                    <svg className="w-full h-full absolute inset-0">
                      <path
                        d={getSvgPath(currentHistory, 'temp', selectedAsset.maxTemp, 176, 300)}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Power Output Oscilloscope */}
                <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
                    <span className="text-xs uppercase font-mono tracking-widest text-slate-400 flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-purple-400" /> Power Output Dissipation
                    </span>
                    <span className="text-xs font-mono font-semibold text-purple-400">
                      {selectedAsset.status === 'online' ? `${selectedAsset.powerOutput} kW` : '0 kW'}
                    </span>
                  </div>

                  <div className="relative h-44 bg-slate-950 border border-slate-850 rounded-lg overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,41,59,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,41,59,0.2)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                    <svg className="w-full h-full absolute inset-0">
                      <path
                        d={getSvgPath(currentHistory, 'power', selectedAsset.powerOutput, 176, 300)}
                        fill="none"
                        stroke="#c084fc"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-xl p-20 text-center text-slate-500">
          No converter assets registered in system directory. Create or commission nodes first.
        </div>
      )}
    </div>
  );
}
