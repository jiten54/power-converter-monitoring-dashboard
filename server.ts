/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import {
  User,
  PowerConverterAsset,
  Alarm,
  MaintenanceRecord,
  AuditLog,
  SystemNotification,
  DashboardMetrics,
  UserRole,
  AlarmSeverity,
  AlarmStatus
} from './src/types';

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'src', 'db.json');

// --- INTEGRATED DATABASE STORAGE ---
interface LocalDatabase {
  users: User[];
  assets: PowerConverterAsset[];
  alarms: Alarm[];
  maintenance: MaintenanceRecord[];
  auditLogs: AuditLog[];
  notifications: SystemNotification[];
}

// Initial Scientific CERN/Siemens-style default data
const INITIAL_DATA: LocalDatabase = {
  users: [
    { id: 'u1', username: 'admin', email: 'admin@facility.org', name: 'Dr. Marcus Vance', role: 'admin', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
    { id: 'u2', username: 'engineer_pc', email: 'engineer.pc@facility.org', name: 'Sarah Connor', role: 'engineer', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100' },
    { id: 'u3', username: 'maint_eng', email: 'maint.eng@facility.org', name: 'Alex Kincaid', role: 'maintenance', avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=100' },
    { id: 'u4', username: 'operator_1', email: 'op.alpha@facility.org', name: 'Dave Bowman', role: 'operator', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100' }
  ],
  assets: [
    {
      id: "pc-01",
      name: "Superconducting Dipole Quad (Sector 4)",
      type: "Superconducting Magnet PS",
      location: "Ring Tunnel Zone A",
      status: "online",
      installationDate: "2023-01-15",
      lastMaintenanceDate: "2026-05-10",
      nextMaintenanceDate: "2026-09-10",
      operatingTemperature: 1.8, // Kelvin/Cold block
      voltage: 6.2,               // High current, low voltage
      current: 4800,              // 4.8kA
      healthScore: 98,
      assignedEngineer: "Sarah Connor",
      maxVoltage: 15.0,
      maxCurrent: 6000,
      maxTemp: 4.5,               // Critical temp limit
      powerOutput: 29.76,         // 6.2 * 4800 / 1000 kW
      efficiency: 99.4
    },
    {
      id: "pc-02",
      name: "Linac RF Amplifier High-Power Pulser",
      type: "RF Amplifier Klystron Regulator",
      location: "Linac Hall Sector B",
      status: "online",
      installationDate: "2022-06-20",
      lastMaintenanceDate: "2026-04-18",
      nextMaintenanceDate: "2026-08-18",
      operatingTemperature: 65.4,
      voltage: 125000,            // 125kV
      current: 85,                // 85A
      healthScore: 89,
      assignedEngineer: "Sarah Connor",
      maxVoltage: 140000,
      maxCurrent: 100,
      maxTemp: 75.0,
      powerOutput: 10625,         // kW
      efficiency: 94.2
    },
    {
      id: "pc-03",
      name: "Sextupole Correction Magnet Regulator",
      type: "Precision Correction PS",
      location: "Storage Ring Zone C",
      status: "standby",
      installationDate: "2024-03-11",
      lastMaintenanceDate: "2026-06-05",
      nextMaintenanceDate: "2026-10-05",
      operatingTemperature: 28.5,
      voltage: 0.0,
      current: 0.0,
      healthScore: 95,
      assignedEngineer: "Sarah Connor",
      maxVoltage: 80.0,
      maxCurrent: 120,
      maxTemp: 45.0,
      powerOutput: 0.0,
      efficiency: 98.7
    },
    {
      id: "pc-04",
      name: "Inflection Kicker Fast Switch Bank",
      type: "Kicker Pulse Modulator",
      location: "Injection Beamline",
      status: "online",
      installationDate: "2021-09-02",
      lastMaintenanceDate: "2026-05-22",
      nextMaintenanceDate: "2026-07-22",
      operatingTemperature: 48.2,
      voltage: 42000,             // 42kV
      current: 240,               // Pulse equivalent Peak
      healthScore: 78,
      assignedEngineer: "Sarah Connor",
      maxVoltage: 45000,
      maxCurrent: 300,
      maxTemp: 55.0,
      powerOutput: 10080,         // kW
      efficiency: 88.5
    },
    {
      id: "pc-05",
      name: "Booster Quadrupole Focus Regulator",
      type: "Warm Magnet High-Current PS",
      location: "Booster Ring Gallery",
      status: "maintenance",
      installationDate: "2020-11-30",
      lastMaintenanceDate: "2026-06-20",
      nextMaintenanceDate: "2026-11-20",
      operatingTemperature: 51.0,
      voltage: 0.0,
      current: 0.0,
      healthScore: 64,
      assignedEngineer: "Alex Kincaid",
      maxVoltage: 600.0,
      maxCurrent: 800,
      maxTemp: 70.0,
      powerOutput: 0.0,
      efficiency: 92.1
    },
    {
      id: "pc-06",
      name: "Main Injector Solenoid Regulator",
      type: "Warm Solenoid Exciter",
      location: "Linac Source Room",
      status: "offline",
      installationDate: "2019-05-14",
      lastMaintenanceDate: "2026-03-01",
      nextMaintenanceDate: "2026-07-01",
      operatingTemperature: 21.4,
      voltage: 0.0,
      current: 0.0,
      healthScore: 45,
      assignedEngineer: "Alex Kincaid",
      maxVoltage: 240.0,
      maxCurrent: 500,
      maxTemp: 60.0,
      powerOutput: 0.0,
      efficiency: 91.5
    }
  ],
  alarms: [
    {
      id: "al-01",
      assetId: "pc-04",
      assetName: "Inflection Kicker Fast Switch Bank",
      timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      description: "Discharge timing jitter exceeds safe threshold (12.4 ns > 10.0 ns limit)",
      severity: "high",
      status: "acknowledged",
      assignedEngineer: "Sarah Connor"
    },
    {
      id: "al-02",
      assetId: "pc-05",
      assetName: "Booster Quadrupole Focus Regulator",
      timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
      description: "Chilled water flow failure causing output stage thermal warning",
      severity: "critical",
      status: "active",
      assignedEngineer: "Alex Kincaid"
    },
    {
      id: "al-03",
      assetId: "pc-02",
      assetName: "Linac RF Amplifier High-Power Pulser",
      timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
      description: "Interlock pulse loop warning on vacuum level sub-chassis",
      severity: "low",
      status: "resolved",
      assignedEngineer: "Sarah Connor"
    }
  ],
  maintenance: [
    {
      id: "m-01",
      assetId: "pc-05",
      assetName: "Booster Quadrupole Focus Regulator",
      type: "corrective",
      scheduleDate: "2026-06-20",
      status: "scheduled",
      cost: 0,
      technicianName: "Alex Kincaid",
      description: "Flush thyristor cooling lines and check for coolant loop scaling. Investigate flow sensor output."
    },
    {
      id: "m-02",
      assetId: "pc-01",
      assetName: "Superconducting Dipole Quad (Sector 4)",
      type: "preventive",
      scheduleDate: "2026-05-10",
      completionDate: "2026-05-10",
      status: "completed",
      technicianName: "Dave Bowman",
      description: "Recalibrate cryogenic quench protection sensors, check vacuum shield vacuum leak rate.",
      cost: 1540.0,
      actionsTaken: "Successfully calibrated standard quench resistors. Vacuum level optimized to 1.2e-8 mbar."
    },
    {
      id: "m-03",
      assetId: "pc-03",
      assetName: "Sextupole Correction Magnet Regulator",
      type: "preventive",
      scheduleDate: "2026-06-05",
      completionDate: "2026-06-05",
      status: "completed",
      technicianName: "Alex Kincaid",
      description: "Validate loop ripple current and harmonic content via diagnostic ports.",
      cost: 450.0,
      actionsTaken: "Measured loop ripple at 0.002% RMS. Within the 0.005% CERN spec."
    }
  ],
  auditLogs: [
    {
      id: "log-001",
      timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
      userId: "u1",
      username: "admin",
      action: "System Startup",
      details: "Power Monitoring Server initialized successfully with 6 active nodes.",
      ipAddress: "127.0.0.1"
    }
  ],
  notifications: [
    {
      id: "n-01",
      type: "alarm",
      title: "New Critical Alarm",
      message: "Chilled water failure on Booster Quadrupole Focus Regulator (pc-05).",
      timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
      read: false
    },
    {
      id: "n-02",
      type: "maintenance",
      title: "Scheduled Service Reminder",
      message: "Preventive maintenance scheduled for Superconducting Dipole Quad.",
      timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
      read: true
    }
  ]
};

// Database state
let db: LocalDatabase = { ...INITIAL_DATA };

// Read db from storage file if exists
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const stored = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(stored);
      console.log(`Loaded ${db.assets.length} assets, ${db.alarms.length} alarms, ${db.maintenance.length} maintenance planner details.`);
    } else {
      saveDatabase();
    }
  } catch (error) {
    console.error("Failed to load persistence database. Continuing with seeded data.", error);
  }
}

function saveDatabase() {
  try {
    const parentDir = path.dirname(DB_FILE);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error("Failed to write to database file", error);
  }
}

loadDatabase();

// --- LIVE SSE CLIENTS REGISTRY ---
let sseClients: any[] = [];

// Broadcast function to SSE clients
function broadcastMetrics() {
  const payload = {
    assets: db.assets,
    alarms: db.alarms,
    notifications: db.notifications,
    maintenance: db.maintenance,
    metrics: calculateMetrics()
  };

  sseClients.forEach(client => {
    client.res.write(`data: ${JSON.stringify(payload)}\n\n`);
  });
}

// Calculate runtime aggregate metrics
function calculateMetrics(): DashboardMetrics {
  const totalAssets = db.assets.length;
  const activeAssets = db.assets.filter(a => a.status === 'online').length;
  const underMaintenance = db.assets.filter(a => a.status === 'maintenance').length;
  const criticalAlerts = db.alarms.filter(a => a.status === 'active' && a.severity === 'critical').length;

  // Weighted health calculation
  let sumHealth = 0;
  db.assets.forEach(a => {
    sumHealth += a.healthScore;
  });
  const systemHealthScore = totalAssets > 0 ? Math.round(sumHealth / totalAssets) : 100;

  // Constant simulated static uptime rates or computed maintenance completion
  const completedMaint = db.maintenance.filter(m => m.status === 'completed').length;
  const totalMaint = db.maintenance.length;
  const maintenanceCompletionRate = totalMaint > 0 ? Math.round((completedMaint / totalMaint) * 100) : 100;

  return {
    totalAssets,
    activeAssets,
    underMaintenance,
    criticalAlerts,
    systemHealthScore,
    averageUptime: 99.82,
    maintenanceCompletionRate
  };
}

// Log utility for user actions
function appendAuditLog(userId: string, username: string, action: string, details: string) {
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    userId,
    username,
    action,
    details
  };
  db.auditLogs.unshift(newLog);
  saveDatabase();
}

// --- PHYSICS & SCENARIO SIMULATOR (Real-Time loop) ---
setInterval(() => {
  let updatedAny = false;

  db.assets = db.assets.map(asset => {
    if (asset.status === 'online') {
      // Small fluctuation
      updatedAny = true;
      const fRatio = 1 + (Math.random() - 0.5) * 0.008; // +/- 0.4% fluctuation
      
      // Keep voltages in safety ranges
      let nextV = asset.voltage * fRatio;
      if (asset.voltage > 10000) {
        nextV = Math.max(110000, Math.min(130000, nextV));
      } else if (asset.voltage > 50) {
        nextV = Math.max(220, Math.min(260, nextV));
      } else {
        nextV = Math.max(5.8, Math.min(6.6, nextV));
      }

      let nextI = asset.current * (1 + (Math.random() - 0.5) * 0.012);
      if (asset.current > 3000) {
        nextI = Math.max(4500, Math.min(5200, nextI));
      } else if (asset.current > 10) {
        nextI = Math.max(75, Math.min(95, nextI));
      }

      // Heat dissipation vs load physics
      const loadFactor = nextI / asset.maxCurrent;
      let targetTemp = 20.0; // Ambient base temp
      if (asset.type.includes("Superconducting")) {
        targetTemp = 1.8 + loadFactor * 0.2; // Keep at ultra cold liquid helium temperatures
      } else {
        targetTemp = 35.0 + loadFactor * 40.0; // Warm magnet temp
      }

      // Smooth step towards target temperature
      let nextT = asset.operatingTemperature + (targetTemp - asset.operatingTemperature) * 0.1;
      
      // Power Output calculation: P = V * I / 1000 kW
      const nextPower = Math.round(((nextV * nextI) / 1000) * 100) / 100;

      // Check if temperature or current triggers alarms
      if (nextT > asset.maxTemp && asset.status === 'online') {
        const alreadyHasActiveAlarm = db.alarms.some(a => a.assetId === asset.id && a.status === 'active');
        if (!alreadyHasActiveAlarm) {
          // Trigger high temp alarm
          const alarmId = `al-${Date.now()}`;
          const newAlarm: Alarm = {
            id: alarmId,
            assetId: asset.id,
            assetName: asset.name,
            timestamp: new Date().toISOString(),
            description: `Core temperature critical limit exceeded (${nextT.toFixed(1)}°C > ${asset.maxTemp.toFixed(1)}°C limit)`,
            severity: asset.type.includes("Superconducting") ? 'critical' : 'high',
            status: 'active',
            assignedEngineer: asset.assignedEngineer
          };
          db.alarms.unshift(newAlarm);

          // Add system notification
          db.notifications.unshift({
            id: `n-${Date.now()}`,
            type: 'alarm',
            title: `CRITICAL THERMAL RAMP: ${asset.name}`,
            message: `Asset operating temperature breached maximum threshold of ${asset.maxTemp}°C. Current temperature: ${nextT.toFixed(1)}°C.`,
            timestamp: new Date().toISOString(),
            read: false
          });

          // Drop health
          asset.healthScore = Math.max(30, asset.healthScore - 15);
        }
      }

      return {
        ...asset,
        voltage: Math.round(nextV * 100) / 100,
        current: Math.round(nextI * 100) / 100,
        operatingTemperature: Math.round(nextT * 100) / 100,
        powerOutput: nextPower
      };
    } else {
      // Inactive assets cool down slowly
      let targetTemp = 21.0; // Room temp
      if (asset.type.includes("Superconducting")) {
        targetTemp = 4.2; // Quenched standby/boilout temp
      }
      
      if (Math.abs(asset.operatingTemperature - targetTemp) > 0.5) {
        updatedAny = true;
        let nextT = asset.operatingTemperature + (targetTemp - asset.operatingTemperature) * 0.05;
        return {
          ...asset,
          operatingTemperature: Math.round(nextT * 100) / 100
        };
      }
    }
    return asset;
  });

  // Random Operational Intercept Simulation
  // Once in a while (1% chance), toggle an alarm or add a diagnostic warning
  if (Math.random() < 0.015 && db.assets.some(a => a.status === 'online')) {
    const runningAssets = db.assets.filter(a => a.status === 'online');
    const chosenOne = runningAssets[Math.floor(Math.random() * runningAssets.length)];
    const alreadyHasAlarm = db.alarms.some(a => a.assetId === chosenOne.id && a.status === 'active');
    
    if (!alreadyHasAlarm) {
      const severities: AlarmSeverity[] = ['medium', 'low', 'high'];
      const chosenSeverity = severities[Math.floor(Math.random() * severities.length)];
      
      const newAlarm: Alarm = {
        id: `al-${Date.now()}`,
        assetId: chosenOne.id,
        assetName: chosenOne.name,
        timestamp: new Date().toISOString(),
        description: `Stray pulse feedback or electromagnetic interference detected in output transformer capacitor network.`,
        severity: chosenSeverity,
        status: 'active',
        assignedEngineer: chosenOne.assignedEngineer
      };
      
      db.alarms.unshift(newAlarm);
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        type: 'alarm',
        title: `Electromagnetic Interference Action: ${chosenOne.name}`,
        message: `Automatic grid suppressors initiated. Severity: ${chosenSeverity.toUpperCase()}.`,
        timestamp: new Date().toISOString(),
        read: false
      });
      
      chosenOne.healthScore = Math.max(50, chosenOne.healthScore - 8);
      updatedAny = true;
    }
  }

  if (updatedAny) {
    saveDatabase();
    broadcastMetrics();
  }
}, 4000);

async function startServer() {
  const app = express();
  
  app.use(express.json());

  // --- REST ENDPOINTS ---

  // Standard health check
  app.get('/api/health', (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString(), node: "Node-Solenoid-3" });
  });

  // Authentication APIs
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    // Look up user
    const user = db.users.find(u => u.username === username.toLowerCase());
    if (user) {
      appendAuditLog(user.id, user.username, "User Authentication", "User successfully authenticated through enterprise JWT proxy layer.");
      return res.json({
        token: `mock-jwt-token-for-${user.id}-${Math.random().toString(36).substring(7)}`,
        user
      });
    }

    // Default fallback to auto-create user with Operator or Engineer profile if registered
    // For convenience of user interface, register if matches secret password or allow simple demo login:
    if (password) {
      const newUser: User = {
        id: `u-${Date.now()}`,
        username: username.toLowerCase(),
        email: `${username}@facility.org`,
        name: username.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        role: 'operator',
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100`
      };
      db.users.push(newUser);
      saveDatabase();
      appendAuditLog(newUser.id, newUser.username, "User Registration", "New account provisioned via dynamic sign-in portal.");
      return res.json({
        token: `mock-jwt-token-for-${newUser.id}`,
        user: newUser
      });
    }

    return res.status(401).json({ error: "Invalid credential parameters." });
  });

  app.post('/api/auth/register', (req, res) => {
    const { username, email, name, role } = req.body;
    const exists = db.users.find(u => u.username === username.toLowerCase() || u.email === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "User or Email already exists inside facility registry." });
    }

    const newUser: User = {
      id: `u-${Date.now()}`,
      username: username.toLowerCase(),
      email,
      name,
      role: (role as UserRole) || 'operator',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100`
    };

    db.users.push(newUser);
    saveDatabase();
    appendAuditLog(newUser.id, newUser.username, "User Registration", `New role of ${newUser.role.toUpperCase()} configured.`);

    res.json({ token: `mock-jwt-token-for-${newUser.id}`, user: newUser });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { email } = req.body;
    const user = db.users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({ error: "No physical account registered under this email locator." });
    }
    appendAuditLog(user.id, user.username, "Password Reset Solicitation", `Reset link generated and sent to facility channel.`);
    res.json({ message: "Password reset instructions dispatched to registered facility email." });
  });

  app.put('/api/auth/profile', (req, res) => {
    const { id, name, email, avatar } = req.body;
    const userIdx = db.users.findIndex(u => u.id === id);
    if (userIdx === -1) {
      return res.status(404).json({ error: "User not found." });
    }
    
    db.users[userIdx] = {
      ...db.users[userIdx],
      name: name || db.users[userIdx].name,
      email: email || db.users[userIdx].email,
      avatar: avatar || db.users[userIdx].avatar
    };
    saveDatabase();
    appendAuditLog(db.users[userIdx].id, db.users[userIdx].username, "Profile Modification", "User profile payload edited successfully.");
    res.json({ user: db.users[userIdx] });
  });

  // Asset API Module
  app.get('/api/assets', (req, res) => {
    res.json(db.assets);
  });

  app.get('/api/assets/:id', (req, res) => {
    const asset = db.assets.find(a => a.id === req.params.id);
    if (!asset) return res.status(404).json({ error: "Asset node not found." });
    res.json(asset);
  });

  app.post('/api/assets', (req, res) => {
    const payload = req.body;
    const newAsset: PowerConverterAsset = {
      id: `pc-${Math.floor(Math.random() * 900 + 100)}`,
      name: payload.name || "Auxiliary Regulator Core",
      type: payload.type || "Warm Magnet Resonator",
      location: payload.location || "Sector D Ring",
      status: payload.status || "standby",
      installationDate: payload.installationDate || new Date().toISOString().split('T')[0],
      lastMaintenanceDate: payload.lastMaintenanceDate || new Date().toISOString().split('T')[0],
      nextMaintenanceDate: payload.nextMaintenanceDate || new Date(Date.now() + 3600000 * 24 * 90).toISOString().split('T')[0],
      operatingTemperature: payload.status === 'online' ? 25.0 : 21.0,
      voltage: payload.voltage ? Number(payload.voltage) : 0.0,
      current: payload.current ? Number(payload.current) : 0.0,
      healthScore: payload.healthScore ? Number(payload.healthScore) : 100,
      assignedEngineer: payload.assignedEngineer || "Sarah Connor",
      maxVoltage: payload.maxVoltage ? Number(payload.maxVoltage) : 500.0,
      maxCurrent: payload.maxCurrent ? Number(payload.maxCurrent) : 1000.0,
      maxTemp: payload.maxTemp ? Number(payload.maxTemp) : 80.0,
      powerOutput: 0.0,
      efficiency: payload.efficiency ? Number(payload.efficiency) : 95.5
    };

    // Calculate initial power matching
    newAsset.powerOutput = Math.round(((newAsset.voltage * newAsset.current) / 1000) * 100) / 100;

    db.assets.push(newAsset);
    saveDatabase();
    appendAuditLog("SYSTEM", "User-Action", "Asset Commission", `Commissioned converter node: ${newAsset.name} [ID: ${newAsset.id}]`);
    broadcastMetrics();
    res.status(201).json(newAsset);
  });

  app.put('/api/assets/:id', (req, res) => {
    const idx = db.assets.findIndex(a => a.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Asset not found" });

    const payload = req.body;
    db.assets[idx] = {
      ...db.assets[idx],
      ...payload
    };

    // Recalculate output power
    db.assets[idx].powerOutput = Math.round(((db.assets[idx].voltage * db.assets[idx].current) / 1000) * 100) / 100;

    saveDatabase();
    appendAuditLog("SYSTEM", "User-Action", "Asset Modification", `Modified structural parameters for node [ID: ${req.params.id}]`);
    broadcastMetrics();
    res.json(db.assets[idx]);
  });

  app.delete('/api/assets/:id', (req, res) => {
    const asset = db.assets.find(a => a.id === req.params.id);
    if (!asset) return res.status(404).json({ error: "Asset node not found" });

    db.assets = db.assets.filter(a => a.id !== req.params.id);
    // clean up cascade alarms or maintenance if necessary
    db.alarms = db.alarms.filter(al => al.assetId !== req.params.id);
    db.maintenance = db.maintenance.filter(m => m.assetId !== req.params.id);

    saveDatabase();
    appendAuditLog("SYSTEM", "User-Action", "Decommission Node", `Decommissioned and deleted power converter node: ${asset.name}`);
    broadcastMetrics();
    res.json({ success: true, message: `Node ${req.params.id} permanently decommissioned.` });
  });

  // Alarm Management APIs
  app.get('/api/alarms', (req, res) => {
    res.json(db.alarms);
  });

  app.post('/api/alarms/:id/action', (req, res) => {
    const { action, userId, username } = req.body; // 'acknowledge' | 'resolve' | 'escalate'
    const idx = db.alarms.findIndex(al => al.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Alarm not found" });

    const alarm = db.alarms[idx];
    const asset = db.assets.find(a => a.id === alarm.assetId);

    if (action === 'acknowledge') {
      alarm.status = 'acknowledged';
      appendAuditLog(userId || "SYS", username || "operator", "Alarm Acknowledgment", `Acknowledged alarm on node ${alarm.assetName}: ${alarm.description}`);
    } else if (action === 'resolve') {
      alarm.status = 'resolved';
      appendAuditLog(userId || "SYS", username || "operator", "Alarm Resolution", `Resolved structural alarm on node ${alarm.assetName}. Operational safety limits restored.`);
      
      // If resolver is active, restore health score
      if (asset) {
        asset.healthScore = Math.min(100, asset.healthScore + 10);
      }
    } else if (action === 'escalate') {
      alarm.severity = alarm.severity === 'low' ? 'medium' : alarm.severity === 'medium' ? 'high' : 'critical';
      appendAuditLog(userId || "SYS", username || "operator", "Alarm Escalation", `Escalated safety warning priority on node ${alarm.assetName} to ${alarm.severity.toUpperCase()}`);
    }

    saveDatabase();
    broadcastMetrics();
    res.json(alarm);
  });

  app.post('/api/alarms/clear-history', (req, res) => {
    // Keep active and acknowledged, delete resolved alarms
    const activeAlarms = db.alarms.filter(al => al.status !== 'resolved');
    const removedCount = db.alarms.length - activeAlarms.length;
    db.alarms = activeAlarms;
    saveDatabase();
    appendAuditLog("SYSTEM", "User-Action", "Clear Resolved Diagnostics", `Cleaned database of ${removedCount} stale resolved alarm logs.`);
    res.json({ success: true, deleted: removedCount });
  });

  // Maintenance Management APIs
  app.get('/api/maintenance', (req, res) => {
    res.json(db.maintenance);
  });

  app.post('/api/maintenance', (req, res) => {
    const payload = req.body;
    const newMaint: MaintenanceRecord = {
      id: `m-${Date.now()}`,
      assetId: payload.assetId,
      assetName: payload.assetName || "Unspecified Node",
      type: payload.type || "preventive",
      scheduleDate: payload.scheduleDate || new Date().toISOString().split('T')[0],
      status: "scheduled",
      technicianName: payload.technicianName || "Sarah Connor",
      description: payload.description || "Routine calibration cycle.",
      cost: payload.cost ? Number(payload.cost) : 0.0
    };

    db.maintenance.push(newMaint);

    // Update asset state status if scheduled today
    const asset = db.assets.find(a => a.id === payload.assetId);
    if (asset && payload.scheduleDate === new Date().toISOString().split('T')[0]) {
      asset.status = 'maintenance';
    }

    saveDatabase();
    appendAuditLog("SYSTEM", "User-Action", "Service Scheduling", `Scheduled ${newMaint.type} maintenance task for ${newMaint.assetName}. Target: ${newMaint.scheduleDate}.`);
    broadcastMetrics();
    res.status(201).json(newMaint);
  });

  app.put('/api/maintenance/:id/complete', (req, res) => {
    const idx = db.maintenance.findIndex(m => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Service task record not found." });

    const payload = req.body;
    db.maintenance[idx].status = 'completed';
    db.maintenance[idx].completionDate = new Date().toISOString().split('T')[0];
    db.maintenance[idx].cost = payload.cost ? Number(payload.cost) : 350.0;
    db.maintenance[idx].actionsTaken = payload.actionsTaken || "Completed routine check and hardware diagnostics. Voltage and phase metrics calibrated.";

    // Restore associated asset values
    const asset = db.assets.find(a => a.id === db.maintenance[idx].assetId);
    if (asset) {
      asset.status = 'online';
      asset.healthScore = 100;
      asset.lastMaintenanceDate = new Date().toISOString().split('T')[0];
      asset.nextMaintenanceDate = new Date(Date.now() + 3600000 * 24 * 120).toISOString().split('T')[0];
    }

    saveDatabase();
    appendAuditLog("SYSTEM", "User-Action", "Service Complete", `Service completed on node ${db.maintenance[idx].assetName} by technician ${db.maintenance[idx].technicianName}`);
    broadcastMetrics();
    res.json(db.maintenance[idx]);
  });

  // Audit Logs API
  app.get('/api/audit-logs', (req, res) => {
    res.json(db.auditLogs);
  });

  // System Notifications API
  app.get('/api/notifications', (req, res) => {
    res.json(db.notifications);
  });

  app.post('/api/notifications/mark-read', (req, res) => {
    const { id } = req.body;
    if (id) {
      db.notifications = db.notifications.map(n => n.id === id ? { ...n, read: true } : n);
    } else {
      db.notifications = db.notifications.map(n => ({ ...n, read: true }));
    }
    saveDatabase();
    res.json({ success: true });
  });

  app.delete('/api/notifications/clear-all', (req, res) => {
    db.notifications = [];
    saveDatabase();
    res.json({ success: true });
  });

  // Analytics API
  app.get('/api/analytics', (req, res) => {
    // Generate mock performance telemetry trends over the past 7 days
    const performanceTrends = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        date: dateStr,
        "Avg Active Grid Load (MW)": Math.round((20.4 + Math.random() * 2.5) * 10) / 10,
        "System Utilization (%)": Math.round((78.5 + Math.random() * 12) * 10) / 10,
        "Harmonic Distortion (%)": Math.round((0.08 + Math.random() * 0.12) * 1000) / 1000,
        "Voltage Ripple Peak-to-Peak (mV)": Math.round(15 + Math.random() * 8)
      };
    });

    // Asset temperatures comparison telemetry
    const temperatureTrends = db.assets.map(a => ({
      name: a.name.split(' (')[0], // Clean name
      temp: a.operatingTemperature,
      max: a.maxTemp,
      status: a.status
    }));

    // Failure distribution by component category
    const failureDistribution = [
      { category: "Converter Thyristor / SCR Short", count: 18 },
      { category: "Cooling Channel Blockage", count: 14 },
      { category: "Vacuum Seal Micro-Leaks", count: 8 },
      { category: "Quench Protection Sensor Drift", count: 12 },
      { category: "EMI Control Circuit Noise", count: 6 }
    ];

    // Maintenance cost historical tracking (per quarter)
    const maintenanceCosts = [
      { quarter: "Q1 2025", preventive: 4800, corrective: 1250 },
      { quarter: "Q2 2025", preventive: 5200, corrective: 2400 },
      { quarter: "Q3 2025", preventive: 4100, corrective: 1100 },
      { quarter: "Q4 2025", preventive: 6100, corrective: 8400 }, // Klystron replacement spikes
      { quarter: "Q1 2026", preventive: 5800, corrective: 1500 },
      { quarter: "Q2 2026", preventive: 6400, corrective: 3200 }
    ];

    // Down-time calculation in minutes per sector
    const downtimeSectorAnalysis = [
      { sector: "Ring Injector Zone A (LN)", minutes: 120 },
      { sector: "Linac High Power (LH)", minutes: 45 },
      { sector: "Storage Ring Zone C (SR)", minutes: 15 },
      { sector: "Cryogenics Comp (CR)", minutes: 0 }
    ];

    // Asset health spread
    const assetHealthScatter = db.assets.map(a => ({
      name: a.name,
      health: a.healthScore,
      ageMonths: Math.round((Date.now() - new Date(a.installationDate).getTime()) / (1000 * 3600 * 24 * 30))
    }));

    res.json({
      performanceTrends,
      temperatureTrends,
      failureDistribution,
      maintenanceCosts,
      downtimeSectorAnalysis,
      assetHealthScatter
    });
  });

  // --- SERVER-SENT EVENTS (SSE) STREAM FOR REAL-TIME SIMULATED DATA ---
  app.get('/api/live-stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const client = { id: Date.now(), res };
    sseClients.push(client);

    // Initial load feed push
    const initialPayload = {
      assets: db.assets,
      alarms: db.alarms,
      notifications: db.notifications,
      maintenance: db.maintenance,
      metrics: calculateMetrics()
    };
    res.write(`data: ${JSON.stringify(initialPayload)}\n\n`);

    req.on('close', () => {
      sseClients = sseClients.filter(c => c.id !== client.id);
    });
  });

  // Serve static UI assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FACILITY HOST READY] Enterprise diagnostics node serving on http://localhost:${PORT}`);
  });
}

startServer();
