/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Terminal,
  Lock,
  User,
  Mail,
  Sliders,
  CheckCircle,
  HelpCircle,
  Cpu
} from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: (user: any, token: string) => void;
  onLoginApi: (username: string, password?: string) => Promise<any>;
  onRegisterApi: (username: string, email: string, name: string, role: string) => Promise<any>;
  onResetApi: (email: string) => Promise<any>;
}

export default function AuthScreen({ onLoginSuccess, onLoginApi, onRegisterApi, onResetApi }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  
  // Login fields
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password123'); // Preset password
  
  // Register fields
  const [regUser, setRegUser] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regName, setRegName] = useState('');
  const [regRole, setRegRole] = useState('operator');

  // Reset fields
  const [resetEmail, setResetEmail] = useState('');

  // Status updates
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const data = await onLoginApi(username, password);
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || 'Invalid system access keys.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUser || !regEmail || !regName) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const data = await onRegisterApi(regUser, regEmail, regName, regRole);
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const data = await onResetApi(resetEmail);
      setMessage(data.message || 'Instruction set generated. Check inbox.');
    } catch (err: any) {
      setError(err.message || 'Email trace failed.');
    } finally {
      setLoading(false);
    }
  };

  // Instant login keys simulation for demo convenience
  const handleQuickRoles = async (roleName: string) => {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const map: Record<string, string> = {
        'admin': 'admin',
        'engineer': 'engineer_pc',
        'maintenance': 'maint_eng',
        'operator': 'operator_1'
      };
      const usr = map[roleName] || 'admin';
      const data = await onLoginApi(usr, 'demo_bypass');
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 selection:bg-cyan-500/20">
      {/* CERN Geometric grid lines background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,41,59,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,41,59,0.1)_1px,transparent_1px)] bg-[size:32px_32px]"></div>
      
      {/* Scanner Sweep effect */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative z-10 scanner-sweep">
        
        {/* Guard Station Banner */}
        <div className="bg-slate-950 p-6 border-b border-slate-850/80 text-center relative">
          <div className="absolute top-2 right-2 flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
            <span className="h-2 w-2 rounded-full bg-slate-700"></span>
          </div>

          <div className="mx-auto h-12 w-12 rounded-xl bg-cyan-950/40 border border-cyan-800 flex items-center justify-center mb-3">
            <Cpu className="h-6 w-6 text-cyan-400 animate-pulse" />
          </div>

          <h2 className="text-md uppercase font-mono tracking-widest font-bold text-white">Grid Monitor Gate</h2>
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mt-0.5">Facility Segment Sector 4</span>
        </div>

        <div className="p-6">
          {error && (
            <div className="p-3 bg-red-950/20 border border-red-900/50 text-red-400 rounded-lg text-xs font-mono mb-4 flex items-start gap-2 animate-bounce">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>OVERRIDE REJECTED: {error}</span>
            </div>
          )}

          {message && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 text-emerald-400 rounded-lg text-xs font-mono mb-4 flex items-start gap-2">
              <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
          )}

          {/* Login Mode View */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase tracking-wider block">Security ID (Username)</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="e.g., admin, operator_1"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs font-mono text-cyan-405 text-cyan-400 focus:outline-hidden focus:border-cyan-800 placeholder-slate-705"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <label className="text-slate-400 font-mono uppercase tracking-wider">Access Pass (Password)</label>
                  <button
                    type="button"
                    onClick={() => setMode('reset')}
                    className="text-[10px] font-mono text-slate-500 hover:text-slate-350"
                  >
                    FORGOT PASS?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter security passcode..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs font-mono text-slate-300 focus:outline-hidden focus:border-slate-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 disabled:opacity-50 text-white rounded-lg font-mono font-semibold transition"
              >
                {loading ? 'AUTHENTICATING HANDSHAKE...' : 'INITIATE CONNECTION'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[11px] font-mono text-slate-500 hover:text-slate-300"
                >
                  NO CLEARANCE? REGISTER RECONSTRUCTION &rarr;
                </button>
              </div>
            </form>
          )}

          {/* Register Mode */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase tracking-wider block">Select Seat Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="text"
                    required
                    value={regUser}
                    onChange={e => setRegUser(e.target.value)}
                    placeholder="e.g., kincaid_3"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs font-mono text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase tracking-wider block">Active Facility Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    placeholder="e.g., worker@facility.org"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs font-sans text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-mono uppercase tracking-wider block">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder="Dr. Alex K."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-mono uppercase tracking-wider block">Facility Role</label>
                  <select
                    value={regRole}
                    onChange={e => setRegRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-hidden"
                  >
                    <option value="operator">Operator Node</option>
                    <option value="maintenance">Maintenance Engineer</option>
                    <option value="engineer">Power Converter Engineer</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white rounded-lg font-mono font-semibold transition"
              >
                PROVISION ACCESS LOG
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[11px] font-mono text-slate-500 hover:text-slate-300"
                >
                  ALREADY REGISTERED? SECURE LOG IN &rarr;
                </button>
              </div>
            </form>
          )}

          {/* Password Reset Mode */}
          {mode === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4 text-xs">
              <p className="text-[10px] uppercase font-mono text-slate-500 leading-normal">
                Dispatches a password security reset ticket sequence to the active registered SMTP address channel mapped to the unit database.
              </p>
              
              <div className="space-y-1">
                <label className="text-slate-400 font-mono uppercase tracking-wider block">Registered Email Link</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-600" />
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={e => setResetEmail(e.target.value)}
                    placeholder="e.g., admin@facility.org"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white rounded-lg font-mono font-semibold"
              >
                DISPATCH SECURITY KEY
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[11px] font-mono text-slate-500 hover:text-slate-305"
                >
                  RETURN TO LOGIN OVERVIEW &rarr;
                </button>
              </div>
            </form>
          )}

          {/* Quick tester bypass segment */}
          <div className="mt-6 pt-5 border-t border-slate-850/80">
            <div className="flex items-center gap-1 text-[10px] font-mono text-slate-550 text-slate-500 uppercase tracking-widest mb-3 justify-center">
              <Sliders className="h-3 w-3" /> Facility Bypass Roles (Quick Test)
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <button
                onClick={() => handleQuickRoles('admin')}
                className="p-2 bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-350 hover:text-cyan-400 rounded-lg font-mono flex items-center justify-center gap-1.5 transition"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span> Administrators
              </button>
              <button
                onClick={() => handleQuickRoles('engineer')}
                className="p-2 bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-350 hover:text-pink-400 rounded-lg font-mono flex items-center justify-center gap-1.5 transition"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-pink-400"></span> System Engineers
              </button>
              <button
                onClick={() => handleQuickRoles('maintenance')}
                className="p-2 bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-350 hover:text-amber-500 rounded-lg font-mono flex items-center justify-center gap-1.5 transition"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span> Bay Techs
              </button>
              <button
                onClick={() => handleQuickRoles('operator')}
                className="p-2 bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-350 hover:text-white rounded-lg font-mono flex items-center justify-center gap-1.5 transition"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-slate-550 bg-slate-550 bg-slate-500"></span> Operators
              </button>
            </div>
          </div>
        </div>

        {/* Legal terms footer bar */}
        <div className="p-4 bg-slate-950 border-t border-slate-850/50 text-center text-[10px] text-slate-600 font-mono">
          UNAUTHORIZED COPIES OR INTERFACES VIOLATE FACILITY CODE 104-D.
        </div>
      </div>
    </div>
  );
}
