/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Cpu,
  MapPin,
  Clock,
  User,
  ShieldCheck,
  Percent,
  Thermometer,
  Zap,
  Activity,
  Trash2,
  Edit3,
  X,
  AlertOctagon
} from 'lucide-react';
import { PowerConverterAsset, AssetStatus, UserRole } from '../types';

interface AssetsProps {
  assets: PowerConverterAsset[];
  userRole: UserRole;
  onCreateAsset: (asset: Partial<PowerConverterAsset>) => Promise<any>;
  onUpdateAsset: (id: string, asset: Partial<PowerConverterAsset>) => Promise<any>;
  onDeleteAsset: (id: string) => Promise<any>;
}

export default function Assets({ assets, userRole, onCreateAsset, onUpdateAsset, onDeleteAsset }: AssetsProps) {
  // Filters & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Modal Control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  // Inspector card
  const [inspectedAssetId, setInspectedAssetId] = useState<string | null>(assets[0]?.id || null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('Superconducting Magnet PS');
  const [formLocation, setFormLocation] = useState('Ring Tunnel Zone A');
  const [formStatus, setFormStatus] = useState<AssetStatus>('online');
  const [formEngineer, setFormEngineer] = useState('Sarah Connor');
  const [formVoltage, setFormVoltage] = useState('110');
  const [formCurrent, setFormCurrent] = useState('320');
  const [formMaxVoltage, setFormMaxVoltage] = useState('600');
  const [formMaxCurrent, setFormMaxCurrent] = useState('1200');
  const [formMaxTemp, setFormMaxTemp] = useState('75');
  const [formEfficiency, setFormEfficiency] = useState('95.5');

  const canMutate = userRole === 'admin' || userRole === 'engineer';

  const locations = Array.from(new Set(assets.map(a => a.location)));
  const types = Array.from(new Set(assets.map(a => a.type)));

  // Filtered Assets
  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(search.toLowerCase()) || 
                          asset.id.toLowerCase().includes(search.toLowerCase()) ||
                          asset.assignedEngineer.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || asset.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || asset.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const inspectedAsset = assets.find(a => a.id === inspectedAssetId) || assets[0];

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setFormName('');
    setFormType('Superconducting Magnet PS');
    setFormLocation('Ring Tunnel Zone A');
    setFormStatus('online');
    setFormEngineer('Sarah Connor');
    setFormVoltage('6.2');
    setFormCurrent('4500');
    setFormMaxVoltage('15.0');
    setFormMaxCurrent('6000');
    setFormMaxTemp('4.5');
    setFormEfficiency('99.2');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (asset: PowerConverterAsset) => {
    setModalMode('edit');
    setSelectedAssetId(asset.id);
    setFormName(asset.name);
    setFormType(asset.type);
    setFormLocation(asset.location);
    setFormStatus(asset.status);
    setFormEngineer(asset.assignedEngineer);
    setFormVoltage(asset.voltage.toString());
    setFormCurrent(asset.current.toString());
    setFormMaxVoltage(asset.maxVoltage.toString());
    setFormMaxCurrent(asset.maxCurrent.toString());
    setFormMaxTemp(asset.maxTemp.toString());
    setFormEfficiency(asset.efficiency.toString());
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canMutate) return;

    const payload: Partial<PowerConverterAsset> = {
      name: formName,
      type: formType,
      location: formLocation,
      status: formStatus,
      assignedEngineer: formEngineer,
      voltage: Number(formVoltage) || 0,
      current: Number(formCurrent) || 0,
      maxVoltage: Number(formMaxVoltage) || 500,
      maxCurrent: Number(formMaxCurrent) || 1000,
      maxTemp: Number(formMaxTemp) || 80,
      efficiency: Number(formEfficiency) || 95.0
    };

    try {
      if (modalMode === 'create') {
        const created = await onCreateAsset(payload);
        if (created) setInspectedAssetId(created.id);
      } else if (modalMode === 'edit' && selectedAssetId) {
        await onUpdateAsset(selectedAssetId, payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert("Error saving mechanical state parameters: " + err);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (userRole !== 'admin') {
      alert("CRITICAL AUTHORIZATION FAILURE: Decommission operations restricted to System Administrators.");
      return;
    }
    const confirmDecom = window.confirm(`[Decommission Protocol] Are you absolutely sure you want to permanently decommission and delete ${name} from active grid matrix?`);
    if (confirmDecom) {
      await onDeleteAsset(id);
      if (inspectedAssetId === id) {
        setInspectedAssetId(assets.find(a => a.id !== id)?.id || null);
      }
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* List Panel (Left Side - 7 Cols) */}
      <div className="xl:col-span-7 space-y-4">
        {/* Header Controls */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold font-display text-white">Active Grid Matrix Registers</h2>
              <p className="text-xs text-slate-400 mt-1">Configure, inspect, or calibrate high-voltage converters.</p>
            </div>
            {canMutate && (
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white font-mono text-xs rounded-lg font-medium transition duration-150"
              >
                <Plus className="h-4 w-4" /> COMMISSION DEVICE
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search index..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-sans text-slate-200 focus:outline-hidden focus:border-slate-700 placeholder-slate-600"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-transparent border-none text-xs text-slate-300 font-sans focus:outline-hidden w-full cursor-pointer"
              >
                <option value="ALL">Status: All States</option>
                <option value="online">ONLINE</option>
                <option value="standby">STANDBY</option>
                <option value="maintenance">MAINTENANCE</option>
                <option value="offline">OFFLINE</option>
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="bg-transparent border-none text-xs text-slate-300 font-sans focus:outline-hidden w-full cursor-pointer"
              >
                <option value="ALL">Type: All Classes</option>
                {types.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Assets List */}
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {filteredAssets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 border border-dashed border-slate-800 rounded-xl text-slate-500">
              <AlertOctagon className="h-10 w-10 text-slate-600 mb-2" />
              <span className="text-sm font-semibold">Regulatory Search Yields No Results</span>
              <span className="text-xs text-slate-600 mt-1">Refine active status variables or commissions index.</span>
            </div>
          ) : (
            filteredAssets.map(asset => {
              const isSelected = asset.id === inspectedAssetId;
              const isCriticalHealth = asset.healthScore < 70;
              const isWarnHealth = asset.healthScore >= 70 && asset.healthScore < 90;

              return (
                <div
                  key={asset.id}
                  onClick={() => setInspectedAssetId(asset.id)}
                  className={`p-4 bg-slate-900/60 hover:bg-slate-900 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer transition ${
                    isSelected ? 'border-cyan-500 bg-slate-900/90 shadow-cyan-950/10 shadow-lg' : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                      <Cpu className={`h-5 w-5 ${
                        asset.status === 'online' ? 'text-cyan-400 animate-pulse' :
                        asset.status === 'maintenance' ? 'text-amber-500' :
                        'text-slate-500'
                      }`} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-500">{asset.id}</span>
                        <h3 className="text-sm font-bold text-white leading-none">{asset.name}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 gap-y-1 text-xs text-slate-400">
                        <span className="font-mono text-[10px] bg-slate-950 px-1.5 py-0.5 rounded text-cyan-400 border border-cyan-900/40">{asset.type}</span>
                        <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" /> {asset.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Operational parameters */}
                  <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-none border-slate-800/50 pt-3 md:pt-0">
                    <div className="grid grid-cols-3 gap-4 text-center md:text-right">
                      <div>
                        <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Volts</div>
                        <div className="text-xs font-mono font-semibold text-slate-200">
                          {asset.status === 'online' ? `${asset.voltage.toLocaleString()} V` : '0 V'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Amps</div>
                        <div className="text-xs font-mono font-semibold text-slate-200">
                          {asset.status === 'online' ? `${asset.current.toLocaleString()} A` : '0 A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500">Health</div>
                        <div className={`text-xs font-mono font-semibold ${
                          isCriticalHealth ? 'text-red-500' : isWarnHealth ? 'text-amber-500' : 'text-emerald-400'
                        }`}>
                          {asset.healthScore}%
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                        asset.status === 'online' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        asset.status === 'maintenance' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        asset.status === 'standby' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {asset.status}
                      </span>
                      
                      {canMutate && (
                        <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleOpenEditModal(asset)}
                            title="Edit Core Parameters"
                            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(asset.id, asset.name)}
                            title="Decommission Node"
                            className="p-1 text-slate-500 hover:text-red-500 hover:bg-slate-800 rounded transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Inspector Detail Panel (Right Side - 5 Cols) */}
      <div className="xl:col-span-5">
        {inspectedAsset ? (
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl p-6 shadow-sm space-y-6 sticky top-4">
            <div className="flex items-center justify-between border-b border-slate-800/85 pb-4">
              <div>
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase">{inspectedAsset.id} INSPECTOR</span>
                <h2 className="text-lg font-bold font-display text-white mt-1">{inspectedAsset.name}</h2>
              </div>
              <span className={`px-2.5 py-0.5 rounded-sm text-xs font-mono uppercase ${
                inspectedAsset.status === 'online' ? 'bg-emerald-950 border border-emerald-800 text-emerald-400' :
                inspectedAsset.status === 'maintenance' ? 'bg-amber-950 border border-amber-800 text-amber-400' :
                'bg-slate-950 border border-slate-800 text-slate-400'
              }`}>
                {inspectedAsset.status}
              </span>
            </div>

            {/* Micro dials & telemetry */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 flex items-center gap-1">
                  <Zap className="h-3 w-3 text-cyan-455" /> Active Output Power
                </span>
                <div className="text-lg font-mono font-bold text-white">
                  {inspectedAsset.status === 'online' ? `${inspectedAsset.powerOutput.toLocaleString()} kW` : '0 kW'}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {inspectedAsset.status === 'online' ? `Avg Efficiency: ${inspectedAsset.efficiency}%` : 'INACTIVE'}
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 flex items-center gap-1">
                  <Thermometer className="h-3 w-3 text-amber-500" /> Temperature Block
                </span>
                <div className="text-lg font-mono font-bold text-white">
                  {inspectedAsset.operatingTemperature.toFixed(2)} &deg;C
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Thermal Boundary: {inspectedAsset.maxTemp} &deg;C
                </div>
              </div>
            </div>

            {/* Core Physics Ratings Status */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-mono uppercase text-slate-500 tracking-wider">Calibration Indexes</h4>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Current Output Stage Load</span>
                  <span className="text-slate-200">
                    {inspectedAsset.status === 'online' ? inspectedAsset.current : 0} A / {inspectedAsset.maxCurrent} A Max
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/80">
                  <div 
                    className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${inspectedAsset.status === 'online' ? (inspectedAsset.current / inspectedAsset.maxCurrent) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Output Potential Voltage</span>
                  <span className="text-slate-200">
                    {inspectedAsset.status === 'online' ? inspectedAsset.voltage : 0} V / {inspectedAsset.maxVoltage} V Max
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/80">
                  <div 
                    className="bg-purple-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${inspectedAsset.status === 'online' ? (inspectedAsset.voltage / inspectedAsset.maxVoltage) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Thermal Stage Dissipation</span>
                  <span className="text-slate-200">
                    {inspectedAsset.operatingTemperature.toFixed(1)} &deg;C / {inspectedAsset.maxTemp} &deg;C limit
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/80">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      inspectedAsset.operatingTemperature / inspectedAsset.maxTemp > 0.85 ? 'bg-red-500' : 'bg-transparent-500 bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, (inspectedAsset.operatingTemperature / inspectedAsset.maxTemp) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Asset Details Grid */}
            <div className="border-t border-slate-800/80 pt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Engineer</span>
                <span className="text-slate-300 font-medium flex items-center gap-1">
                  <User className="h-3 w-3 text-slate-400" /> {inspectedAsset.assignedEngineer}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Installation Date</span>
                <span className="text-slate-300 font-mono font-medium flex items-center gap-1">
                  <Clock className="h-3 w-3 text-slate-400" /> {inspectedAsset.installationDate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-mono">Last Serviced</span>
                <span className="text-slate-300 font-mono font-medium">{inspectedAsset.lastMaintenanceDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-mono">Next Calibration Due</span>
                <span className="text-cyan-405 text-cyan-400 font-mono font-semibold">{inspectedAsset.nextMaintenanceDate}</span>
              </div>
            </div>

            {/* Actions overlay block */}
            <div className="p-4 bg-slate-950 border border-slate-850/80 rounded-lg flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              <p className="text-[11px] text-slate-400 leading-normal">
                This unit is tracked by interlock sensor registers. Operating parameters are dynamically adjusted based on coolant feedback loop status.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500">
            Select a power converter from active matrix to inspect telemetry.
          </div>
        )}
      </div>

      {/* Commission / Update Parameters Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-850 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-800/80 bg-slate-950 rounded-t-xl">
              <h3 className="text-md uppercase tracking-wider font-mono font-bold text-white">
                {modalMode === 'create' ? 'Commission New Converter' : `Configure ${selectedAssetId}`}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-500 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-400 font-mono uppercase">Asset Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g., Kicker Modulator Timing Controller"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-hidden focus:border-slate-700 placeholder-slate-650"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-mono uppercase">Device Type Class</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-hidden focus:border-slate-700"
                  >
                    <option value="Superconducting Magnet PS">Superconducting Magnet PS</option>
                    <option value="RF Amplifier Klystron Regulator">RF Amplifier Klystron Regulator</option>
                    <option value="Kicker Pulse Modulator">Kicker Pulse Modulator</option>
                    <option value="Precision Correction PS">Precision Correction PS</option>
                    <option value="Warm Magnet High-Current PS">Warm Magnet High-Current PS</option>
                    <option value="Warm Solenoid Exciter">Warm Solenoid Exciter</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-mono uppercase">Zone Location</label>
                  <input
                    type="text"
                    required
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    placeholder="e.g., Linac Hall Room B"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-hidden focus:border-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-mono uppercase">Operational State</label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as AssetStatus)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-hidden"
                  >
                    <option value="online">ONLINE</option>
                    <option value="standby">STANDBY</option>
                    <option value="maintenance">MAINTENANCE</option>
                    <option value="offline">OFFLINE</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-mono uppercase">Assigned System Engineer</label>
                  <input
                    type="text"
                    required
                    value={formEngineer}
                    onChange={e => setFormEngineer(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-4">
                <h4 className="text-slate-400 font-mono uppercase mb-3 tracking-wider">Calibration Setpoints</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-slate-500 font-mono">Volts Set (V)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={formVoltage}
                      onChange={e => setFormVoltage(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white uppercase"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-500 font-mono">Amps Set (A)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={formCurrent}
                      onChange={e => setFormCurrent(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white uppercase"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-slate-500 font-mono">Efficiency (%)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      max="100"
                      value={formEfficiency}
                      onChange={e => setFormEfficiency(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-mono">Max Voltage</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formMaxVoltage}
                    onChange={e => setFormMaxVoltage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-mono">Max Current</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formMaxCurrent}
                    onChange={e => setFormMaxCurrent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-500 font-mono">Max Temp (&deg;C)</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formMaxTemp}
                    onChange={e => setFormMaxTemp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-800/85 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 rounded-lg font-mono"
                >
                  ABORT
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white rounded-lg font-mono font-semibold"
                >
                  SAVE PARAMETERS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
