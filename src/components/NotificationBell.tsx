import React, { useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, Info, Smile } from 'lucide-react';
import { NotificationItem } from '../types.js';

interface NotificationBellProps {
  notifications: NotificationItem[];
  onMarkRead: () => Promise<any>;
}

export default function NotificationBell({ notifications, onMarkRead }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'urgent': return <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />;
      case 'success': return <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />;
      default: return <Info className="h-4 w-4 text-blue-500 shrink-0" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'urgent': return 'bg-rose-50 border-rose-100';
      case 'success': return 'bg-emerald-50 border-emerald-100';
      default: return 'bg-blue-50 border-blue-100';
    }
  };

  return (
    <div id="notification-core-bell" className="relative">
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && unreadCount > 0) {
            onMarkRead();
          }
        }}
        className="relative bg-white hover:bg-slate-50 border border-slate-200 p-2.5 rounded-xl transition-all shadow-xs cursor-pointer text-slate-650 flex items-center justify-center"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 block h-5 w-5 rounded-full bg-rose-600 border-2 border-white font-bold text-[9px] text-white flex items-center justify-center animate-[bounce_1.5s_infinite]">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsOpen(false)} />
          
          {/* Dropdown panel */}
          <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-3 duration-250">
            <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Cooperative Dispatch Signals</span>
              {unreadCount > 0 && (
                <button
                  onClick={onMarkRead}
                  className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-1.5">
                  <Smile className="h-6 w-6 text-slate-300 stroke-[1.5]" />
                  <p className="font-semibold text-slate-500">Notifications feed clear</p>
                  <p className="text-[10px]">Real-time transactional log events will register here.</p>
                </div>
              ) : (
                notifications.map((not) => (
                  <div
                    key={not.id}
                    className={`p-3.5 flex gap-2.5 text-xs transition-colors ${not.read ? 'bg-white' : 'bg-slate-50/50'}`}
                  >
                    {getIcon(not.type)}
                    <div className="space-y-1">
                      <p className="font-bold text-slate-850 leading-snug">{not.title}</p>
                      <p className="text-slate-500 leading-normal text-[11px]">{not.message}</p>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                        {new Date(not.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="bg-slate-50/50 p-2.5 text-center text-[10px] text-slate-400 border-t border-slate-100 font-mono">
              Socket network: Active (Simulated)
            </div>
          </div>
        </>
      )}
    </div>
  );
}
