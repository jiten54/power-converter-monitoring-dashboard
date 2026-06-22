/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Bell,
  Cpu,
  Tv,
  Wrench,
  AlertTriangle,
  Flame,
  ShieldCheck,
  TrendingUp,
  Sliders,
  LogOut,
  Sun,
  Moon,
  ChevronRight,
  Fingerprint,
  RefreshCw,
  HelpCircle,
  Menu,
  X,
  Clock
} from 'lucide-react';

import {
  User,
  PowerConverterAsset,
  Alarm,
  MaintenanceRecord,
  DashboardMetrics,
  UserRole,
  SystemNotification
} from './types';

import { apiService, LivePayload, ConnectionStatus } from './services/api';

// Subcomponents imports
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import Assets from './components/Assets';
import LiveMonitor from './components/LiveMonitor';
import Alarms from './components/Alarms';
import Maintenance from './components/Maintenance';
import Analytics from './components/Analytics';
import AuditConsole from './components/AuditConsole';
import Notifications from './components/Notifications';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication & session state
  const [currentUser, setCurrentUser] = useState<User | null>(apiService.getCurrentUser());
  const [authToken, setAuthToken] = useState<string | null>(localStorage.getItem('facility_auth_token'));

  // Theme support
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Real-Time Telemetry States
  const [assets, setAssets] = useState<PowerConverterAsset[]>([]);
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalAssets: 0,
    activeAssets: 0,
    underMaintenance: 0,
    criticalAlerts: 0,
    systemHealthScore: 100,
    averageUptime: 99.82,
    maintenanceCompletionRate: 100
  });

  const [connStatus, setConnStatus] = useState<ConnectionStatus>('disconnected');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Toggle dynamic light/dark mode classes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
  }, [theme]);

  // Handle stream listeners upon successful login session
  useEffect(() => {
    if (!currentUser) return;

    // Connect real-time SSE stream
    apiService.connectLiveStream();

    const unsubscribeLive = apiService.subscribeLive((payload: LivePayload) => {
      setAssets(payload.assets);
      setAlarms(payload.alarms);
      setNotifications(payload.notifications);
      setMaintenance(payload.maintenance);
      setMetrics(payload.metrics);
    });

    const unsubscribeStatus = apiService.subscribeStatus((status) => {
      setConnStatus(status);
    });

    return () => {
      unsubscribeLive();
      unsubscribeStatus();
      apiService.disconnectLiveStream();
    };
  }, [currentUser]);

  const handleLoginSuccess = (user: User, token: string) => {
    setAuthToken(token);
    setCurrentUser(user);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    apiService.setCurrentUser(null);
    setAuthToken(null);
    setCurrentUser(null);
    window.location.reload();
  };

  // Switch role dynamically to showcase permission rules
  const handleRoleOverride = (role: UserRole) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, role };
    apiService.setCurrentUser(updatedUser);
    setCurrentUser(updatedUser);
  };

  // --- REST OPERATIONS ---

  const handleCreateAsset = async (asset: Partial<PowerConverterAsset>) => {
    try {
      const created = await apiService.createAsset(asset);
      return created;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const handleUpdateAsset = async (id: string, asset: Partial<PowerConverterAsset>) => {
    try {
      const updated = await apiService.updateAsset(id, asset);
      return updated;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await apiService.deleteAsset(id);
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const handleAlarmAction = async (id: string, action: 'acknowledge' | 'resolve' | 'escalate') => {
    if (!currentUser) return;
    try {
      await apiService.triggerAlarmAction(id, action, currentUser.id, currentUser.username);
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleClearHistory = async () => {
    try {
      await apiService.clearResolvedAlarms();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleScheduleMaintenance = async (record: Partial<MaintenanceRecord>) => {
    try {
      const created = await apiService.scheduleMaintenance(record);
      return created;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleCompleteMaintenance = async (id: string, cost: number, actionsTaken: string) => {
    try {
      const completed = await apiService.completeMaintenance(id, cost, actionsTaken);
      return completed;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleMarkNotificationRead = async (id?: string) => {
    try {
      await apiService.markNotificationRead(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearNotifications = async () => {
    const confirmClear = window.confirm("Are you sure you want to completely clear notification tray history?");
    if (confirmClear) {
      try {
        await apiService.clearNotifications();
        setIsNotificationOpen(false);
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (!currentUser) {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        onLoginApi={apiService.login}
        onRegisterApi={apiService.register}
        onResetApi={apiService.resetPassword}
      />
    );
  }

  // Blinking emergency triggers
  const hasCriticalAlarms = alarms.some(a => a.status === 'active' && a.severity === 'critical');
  const hasHighAlarms = alarms.some(a => a.status === 'active' && a.severity === 'high');
  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className={`min-h-screen font-sans antialiased selection:bg-cyan-500/10 flex grid-bg ${
      theme === 'dark' ? 'bg-[#050608] text-[#E6EDF3]' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* CERN grid details based on active themes */}
      <div className={`absolute inset-0 pointer-events-none bg-[linear-gradient(to_right,rgba(148,163,184,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.03)_1px,transparent_1px)] bg-[size:24px_24px] ${
        theme === 'dark' ? 'opacity-80' : 'opacity-20'
      }`}></div>

      {/* --- DESKTOP NAVIGATION SIDEBAR --- */}
      <aside className={`hidden lg:flex flex-col w-64 border-r shrink-0 z-20 relative transition ${
        theme === 'dark' ? 'glass' : 'bg-white border-slate-200'
      }`}>
        {/* Brand identity */}
        <div className="p-6 border-b border-slate-900/60 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-cyan-950 border border-cyan-805/40 border-cyan-800 flex items-center justify-center shadow-lg shrink-0">
            <Cpu className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest font-display text-white">POWER MONITOR</h1>
            <span className="text-[9px] font-mono font-medium text-slate-500 uppercase tracking-widest block mt-0.5">CERN SEGMENT V4</span>
          </div>
        </div>

        {/* Tab links */}
        <nav className="grow p-4 space-y-1.5 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-wider font-mono text-slate-505 font-bold text-slate-500 pb-2 pl-2">
            Monitoring
          </div>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-semibold transition sidebar-link ${
              activeTab === 'dashboard'
                ? 'active-tab'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <Tv className="h-4 w-4" /> FACILITY OVERVIEW
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'dashboard' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setActiveTab('assets')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-semibold transition sidebar-link ${
              activeTab === 'assets'
                ? 'active-tab'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <Cpu className="h-4 w-4" /> ASSETS REGISTER
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'assets' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setActiveTab('monitoring')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-bold transition sidebar-link ${
              activeTab === 'monitoring'
                ? 'active-tab'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" /> LIVE SENSOR LAB
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'monitoring' ? 'rotate-90' : ''}`} />
          </button>

          <div className="text-[10px] uppercase tracking-wider font-mono text-slate-505 font-bold text-slate-500 pt-6 pb-2 pl-2">
            Operations
          </div>
          <button
            onClick={() => setActiveTab('alarms')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-semibold transition sidebar-link ${
              activeTab === 'alarms'
                ? 'active-tab text-red-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className={`h-4 w-4 ${hasCriticalAlarms ? 'animate-bounce text-red-500' : ''}`} /> ALARMS CONSOLE
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'alarms' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setActiveTab('maintenance')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-semibold transition sidebar-link ${
              activeTab === 'maintenance'
                ? 'active-tab text-amber-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <Wrench className="h-4 w-4" /> SERVICE PLANNER
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'maintenance' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-semibold transition sidebar-link ${
              activeTab === 'analytics'
                ? 'active-tab text-indigo-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> FACILITY TELEMATICS
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'analytics' ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={() => setActiveTab('audit-logs')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-semibold transition sidebar-link ${
              activeTab === 'audit-logs'
                ? 'active-tab text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <Fingerprint className="h-4 w-4" /> AUDIT RECORDS
            </span>
            <ChevronRight className={`h-3 w-3 opacity-60 transition ${activeTab === 'audit-logs' ? 'rotate-90' : ''}`} />
          </button>
        </nav>

        {/* User context footer */}
        <div className="p-4 border-t border-slate-900 mt-auto bg-slate-950 space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
              alt={currentUser.name}
              className="h-8 w-8 rounded-full border border-slate-800 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate leading-none mb-0.5">{currentUser.name}</div>
              <span className="text-[10px] font-mono text-slate-500 uppercase">{currentUser.role}</span>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 p-2 bg-slate-900/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-lg text-xs font-mono font-medium text-slate-400 hover:text-red-400 transition"
          >
            <LogOut className="h-3.5 w-3.5" /> SECURE DE-COUPLE
          </button>
        </div>
      </aside>

      {/* --- MOBILE NAVIGATION PANEL --- */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/60 backdrop-blur-md">
          <div className="bg-slate-950 border-r border-slate-900 w-64 p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-400">MOBILE REGISTRY</span>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-400">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                {['dashboard', 'assets', 'monitoring', 'alarms', 'maintenance', 'analytics', 'audit-logs'].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setActiveTab(t);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 font-mono text-xs font-semibold rounded-lg block ${
                      activeTab === t ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.replace('-', ' ').toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-900">
              <button
                onClick={handleLogout}
                className="w-full py-2 bg-slate-900 text-xs font-mono text-slate-400 hover:text-red-400 rounded-lg"
              >
                DE-COUPLE TERMINAL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MAIN OPERATIONAL WORKSPACE --- */}
      <div className="grow flex flex-col min-w-0 relative z-10 transition-colors duration-200">
        
        {/* --- TOP HEADER STATUS BAR --- */}
        <header className={`h-16 border-b flex items-center justify-between px-6 z-30 transition relative ${
          theme === 'dark' ? 'bg-slate-950/40 border-slate-900 backdrop-blur-md' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-800 text-slate-400"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Live operational pipeline signal light */}
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                {connStatus === 'connected' ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </>
                ) : connStatus === 'connecting' ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                )}
              </span>
              <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase hidden sm:inline">
                TELEMETRY LINK: <span className={connStatus === 'connected' ? 'text-emerald-400 font-bold' : 'text-amber-500 animate-pulse'}>{connStatus}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Dynamic Privilege Switcher Demo Segment */}
            <div className="hidden md:flex items-center gap-2 bg-slate-950/80 border border-slate-850 p-1 rounded-lg">
              <span className="text-[9px] font-mono text-slate-500 uppercase pl-1.5">Privilege Clearance:</span>
              <select
                value={currentUser.role}
                onChange={e => handleRoleOverride(e.target.value as UserRole)}
                className="bg-transparent border-none text-[10px] font-mono text-cyan-401 font-semibold text-cyan-400 focus:outline-hidden cursor-pointer"
                title="Bypass permissions instantly to test access rules!"
              >
                <option value="admin">SYSTEM ADMIN</option>
                <option value="engineer">POWER ENGINEER</option>
                <option value="maintenance">BAY TECH ENG</option>
                <option value="operator">ACCELERATOR OP</option>
              </select>
            </div>

            {/* Notification trigger with indicator */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-705 text-slate-400 hover:text-white transition"
              >
                <Bell className={`h-4.5 w-4.5 ${unreadNotifications > 0 ? 'animate-swing' : ''}`} />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-600 text-slate-95 text-white font-mono text-[9px] font-bold rounded-full flex items-center justify-center pulsing-hazard">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {isNotificationOpen && (
                <Notifications
                  notifications={notifications}
                  onMarkRead={handleMarkNotificationRead}
                  onClearAll={handleClearNotifications}
                  onClose={() => setIsNotificationOpen(false)}
                />
              )}
            </div>

            {/* Toggle light-dark themes */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* --- ACTUAL COMPONENT RUNTIME AREA --- */}
        <main className="grow p-6 overflow-y-auto max-w-[1700px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              metrics={metrics}
              assets={assets}
              alarms={alarms}
              currentUser={currentUser}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'assets' && (
            <Assets
              assets={assets}
              userRole={currentUser.role}
              onCreateAsset={handleCreateAsset}
              onUpdateAsset={handleUpdateAsset}
              onDeleteAsset={handleDeleteAsset}
            />
          )}

          {activeTab === 'monitoring' && (
            <LiveMonitor
              assets={assets}
            />
          )}

          {activeTab === 'alarms' && (
            <Alarms
              alarms={alarms}
              userRole={currentUser.role}
              onAlarmAction={handleAlarmAction}
              onClearHistory={handleClearHistory}
            />
          )}

          {activeTab === 'maintenance' && (
            <Maintenance
              maintenance={maintenance}
              assets={assets}
              userRole={currentUser.role}
              onScheduleMaintenance={handleScheduleMaintenance}
              onCompleteMaintenance={handleCompleteMaintenance}
            />
          )}

          {activeTab === 'analytics' && (
            <Analytics />
          )}

          {activeTab === 'audit-logs' && (
            <AuditConsole />
          )}
        </main>
      </div>
    </div>
  );
}
