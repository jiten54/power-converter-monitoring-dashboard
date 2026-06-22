/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Bell,
  Check,
  CheckSquare,
  Clock,
  Trash2,
  Wrench,
  AlertTriangle,
  Radio,
  X
} from 'lucide-react';
import { SystemNotification } from '../types';

interface NotificationsProps {
  notifications: SystemNotification[];
  onMarkRead: (id?: string) => Promise<any>;
  onClearAll: () => Promise<any>;
  onClose: () => void;
}

export default function Notifications({ notifications, onMarkRead, onClearAll, onClose }: NotificationsProps) {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="absolute top-14 right-4 z-40 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-bold font-display text-white">System Notifications</h3>
          {unreadCount > 0 && (
            <span className="bg-cyan-500 text-slate-950 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full">
              {unreadCount} NEW
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={() => onMarkRead()}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-850"
              title="Mark all as read"
            >
              <CheckSquare className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            onClick={onClearAll}
            className="p-1 text-slate-400 hover:text-red-400 rounded hover:bg-slate-850"
            title="Clear all notification history"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1 text-slate-500 hover:text-white rounded hover:bg-slate-850 ml-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2.5 max-h-[355px] overflow-y-auto pr-1">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <Check className="h-8 w-8 text-emerald-500/80 mb-1.5" />
            <span className="text-xs font-semibold text-slate-400">Notification Feed Nominal</span>
            <span className="text-[10px] text-slate-600">All updates cleared.</span>
          </div>
        ) : (
          notifications.map(notification => {
            const isAlarm = notification.type === 'alarm';
            const isMaint = notification.type === 'maintenance';

            return (
              <div
                key={notification.id}
                className={`p-3 rounded-lg border text-xs relative flex items-start gap-2.5 transition ${
                  notification.read ? 'bg-slate-950/40 border-slate-850 text-slate-400' : 'bg-slate-950 border-slate-800 text-white'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isAlarm ? (
                    <AlertTriangle className={`h-4 w-4 ${notification.read ? 'text-slate-600' : 'text-red-400 animate-pulse'}`} />
                  ) : isMaint ? (
                    <Wrench className={`h-4 w-4 ${notification.read ? 'text-slate-600' : 'text-amber-500'}`} />
                  ) : (
                    <Radio className="h-4 w-4 text-cyan-400" />
                  )}
                </div>

                <div className="space-y-1 pr-4 grow">
                  <span className="font-bold block leading-snug">{notification.title}</span>
                  <p className="text-[11px] leading-relaxed text-slate-400">{notification.message}</p>
                  <span className="text-[9px] text-slate-500 flex items-center gap-1 font-mono mt-1">
                    <Clock className="h-3 w-3" />
                    {new Date(notification.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                  </span>
                </div>

                {!notification.read && (
                  <button
                    onClick={() => onMarkRead(notification.id)}
                    className="absolute top-2 right-2 p-0.5 hover:text-cyan-400 hover:bg-slate-900 rounded shrink-0 transition"
                    title="Mark as read"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
