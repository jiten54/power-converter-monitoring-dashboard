/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'engineer' | 'maintenance' | 'operator';

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export type AssetStatus = 'online' | 'maintenance' | 'offline' | 'standby';

export interface PowerConverterAsset {
  id: string;
  name: string;
  type: string;
  location: string;
  status: AssetStatus;
  installationDate: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  operatingTemperature: number; // °C
  voltage: number;               // V
  current: number;               // A
  healthScore: number;           // 0 - 100
  assignedEngineer: string;
  maxVoltage: number;
  maxCurrent: number;
  maxTemp: number;
  powerOutput: number;           // kW
  efficiency: number;            // %
}

export type AlarmSeverity = 'critical' | 'high' | 'medium' | 'low';
export type AlarmStatus = 'active' | 'acknowledged' | 'resolved';

export interface Alarm {
  id: string;
  assetId: string;
  assetName: string;
  timestamp: string;
  description: string;
  severity: AlarmSeverity;
  status: AlarmStatus;
  assignedEngineer: string;
}

export type MaintenanceType = 'preventive' | 'corrective';
export type MaintenanceStatus = 'scheduled' | 'completed' | 'cancelled';

export interface MaintenanceRecord {
  id: string;
  assetId: string;
  assetName: string;
  type: MaintenanceType;
  scheduleDate: string;
  completionDate?: string;
  status: MaintenanceStatus;
  technicianName: string;
  description: string;
  cost: number;
  actionsTaken?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  action: string;
  details: string;
  ipAddress?: string;
}

export interface SystemNotification {
  id: string;
  type: 'alarm' | 'maintenance' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface DashboardMetrics {
  totalAssets: number;
  activeAssets: number;
  underMaintenance: number;
  criticalAlerts: number;
  systemHealthScore: number;
  averageUptime: number; // %
  maintenanceCompletionRate: number; // %
}
