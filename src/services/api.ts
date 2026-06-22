/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  User,
  PowerConverterAsset,
  Alarm,
  MaintenanceRecord,
  AuditLog,
  SystemNotification,
  DashboardMetrics
} from '../types';

export interface LivePayload {
  assets: PowerConverterAsset[];
  alarms: Alarm[];
  notifications: SystemNotification[];
  maintenance: MaintenanceRecord[];
  metrics: DashboardMetrics;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected';

class FacilityApiService {
  private eventSource: EventSource | null = null;
  private listeners: ((payload: LivePayload) => void)[] = [];
  private statusListeners: ((status: ConnectionStatus) => void)[] = [];
  private currentStatus: ConnectionStatus = 'disconnected';

  constructor() {
    this.getCurrentUser = this.getCurrentUser.bind(this);
    this.setCurrentUser = this.setCurrentUser.bind(this);
    this.connectLiveStream = this.connectLiveStream.bind(this);
    this.disconnectLiveStream = this.disconnectLiveStream.bind(this);
    this.subscribeLive = this.subscribeLive.bind(this);
    this.subscribeStatus = this.subscribeStatus.bind(this);
    this.setStatus = this.setStatus.bind(this);
    this.login = this.login.bind(this);
    this.register = this.register.bind(this);
    this.resetPassword = this.resetPassword.bind(this);
    this.updateProfile = this.updateProfile.bind(this);
  }

  // Auth storage
  getCurrentUser(): User | null {
    const data = localStorage.getItem('facility_session_user');
    return data ? JSON.parse(data) : null;
  }

  setCurrentUser(user: User | null, token?: string) {
    if (user) {
      localStorage.setItem('facility_session_user', JSON.stringify(user));
      if (token) localStorage.setItem('facility_auth_token', token);
    } else {
      localStorage.removeItem('facility_session_user');
      localStorage.removeItem('facility_auth_token');
    }
  }

  // SSE Real-Time pipeline
  connectLiveStream() {
    if (this.eventSource) {
      this.eventSource.close();
    }

    this.setStatus('connecting');

    this.eventSource = new EventSource('/api/live-stream');

    this.eventSource.onopen = () => {
      this.setStatus('connected');
    };

    this.eventSource.onmessage = (event) => {
      try {
        const payload: LivePayload = JSON.parse(event.data);
        this.listeners.forEach(cb => cb(payload));
      } catch (err) {
        console.error("Failed to parse live telemetry stream packet", err);
      }
    };

    this.eventSource.onerror = (err) => {
      console.warn("Telemetry grid link dropped. Retrying connected handshake...", err);
      this.setStatus('disconnected');
      
      // Auto reconnect after 5 seconds
      setTimeout(() => {
        if (this.currentStatus === 'disconnected') {
          this.connectLiveStream();
        }
      }, 5000);
    };
  }

  disconnectLiveStream() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.setStatus('disconnected');
  }

  subscribeLive(callback: (payload: LivePayload) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  subscribeStatus(callback: (status: ConnectionStatus) => void) {
    this.statusListeners.push(callback);
    callback(this.currentStatus);
    return () => {
      this.statusListeners = this.statusListeners.filter(cb => cb !== callback);
    };
  }

  private setStatus(status: ConnectionStatus) {
    this.currentStatus = status;
    this.statusListeners.forEach(cb => cb(status));
  }

  // --- REST INTERFACES ---

  async fetchHealth() {
    const res = await fetch('/api/health');
    return res.json();
  }

  async login(username: string, password?: string): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Authentication failed.");
    }
    const data = await res.json();
    this.setCurrentUser(data.user, data.token);
    return data;
  }

  async register(username: string, email: string, name: string, role: string): Promise<{ user: User; token: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, name, role })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Registration validation error.");
    }
    const data = await res.json();
    this.setCurrentUser(data.user, data.token);
    return data;
  }

  async resetPassword(email: string): Promise<{ message: string }> {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Email not registered.");
    }
    return res.json();
  }

  async updateProfile(id: string, name: string, email: string, avatar?: string): Promise<{ user: User }> {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, email, avatar })
    });
    if (!res.ok) {
      throw new Error("Failed to edit personnel profile.");
    }
    const data = await res.json();
    this.setCurrentUser(data.user);
    return data;
  }

  // Assets Management
  async createAsset(asset: Partial<PowerConverterAsset>): Promise<PowerConverterAsset> {
    const res = await fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(asset)
    });
    if (!res.ok) throw new Error("Failed to commission new node.");
    return res.json();
  }

  async updateAsset(id: string, asset: Partial<PowerConverterAsset>): Promise<PowerConverterAsset> {
    const res = await fetch(`/api/assets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(asset)
    });
    if (!res.ok) throw new Error("Failed to modify converter node.");
    return res.json();
  }

  async deleteAsset(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/assets/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error("Failed to decommission converter node.");
    return res.json();
  }

  // Alarms System
  async triggerAlarmAction(alarmId: string, action: 'acknowledge' | 'resolve' | 'escalate', userId: string, username: string): Promise<Alarm> {
    const res = await fetch(`/api/alarms/${alarmId}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, userId, username })
    });
    if (!res.ok) throw new Error(`Failed to commit action '${action}' on alarm.`);
    return res.json();
  }

  async clearResolvedAlarms(): Promise<{ success: boolean; deleted: number }> {
    const res = await fetch('/api/alarms/clear-history', { method: 'POST' });
    if (!res.ok) throw new Error("Failed to purge historical resolved alarms.");
    return res.json();
  }

  // Maintenance Planner
  async scheduleMaintenance(record: Partial<MaintenanceRecord>): Promise<MaintenanceRecord> {
    const res = await fetch('/api/maintenance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
    if (!res.ok) throw new Error("Failed to queue maintenance record.");
    return res.json();
  }

  async completeMaintenance(id: string, cost: number, actionsTaken: string): Promise<MaintenanceRecord> {
    const res = await fetch(`/api/maintenance/${id}/complete`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cost, actionsTaken })
    });
    if (!res.ok) throw new Error("Failed to complete maintenance event.");
    return res.json();
  }

  async fetchMaintenance(): Promise<MaintenanceRecord[]> {
    const res = await fetch('/api/maintenance');
    return res.json();
  }

  // Audit tracing logs
  async fetchAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch('/api/audit-logs');
    return res.json();
  }

  // Notifications
  async fetchNotifications(): Promise<SystemNotification[]> {
    const res = await fetch('/api/notifications');
    return res.json();
  }

  async markNotificationRead(id?: string): Promise<{ success: boolean }> {
    const res = await fetch('/api/notifications/mark-read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    return res.json();
  }

  async clearNotifications(): Promise<{ success: boolean }> {
    const res = await fetch('/api/notifications/clear-all', { method: 'DELETE' });
    return res.json();
  }

  // Analytics API
  async fetchAnalytics() {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error("Failed to load historical core analytics.");
    return res.json();
  }
}

export const apiService = new FacilityApiService();
