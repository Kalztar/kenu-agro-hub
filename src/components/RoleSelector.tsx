import React from 'react';
import { User, UserRole } from '../types.js';
import { Sprout, ShoppingBag, Truck, ShieldCheck, HelpCircle } from 'lucide-react';

interface RoleSelectorProps {
  currentUserId: string;
  onSelectUser: (user: User) => void;
  allUsers: User[];
}

export default function RoleSelector({ currentUserId, onSelectUser, allUsers }: RoleSelectorProps) {

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'farmer': return <Sprout className="h-4.5 w-4.5" />;
      case 'buyer': return <ShoppingBag className="h-4.5 w-4.5" />;
      case 'driver': return <Truck className="h-4.5 w-4.5" />;
      case 'admin': return <ShieldCheck className="h-4.5 w-4.5" />;
    }
  };

  const getRoleColor = (role: UserRole, active: boolean) => {
    if (!active) return 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300';
    switch (role) {
      case 'farmer': return 'bg-emerald-600 border-emerald-750 text-white';
      case 'buyer': return 'bg-blue-600 border-blue-750 text-white';
      case 'driver': return 'bg-teal-600 border-teal-750 text-white';
      case 'admin': return 'bg-rose-700 border-rose-800 text-white';
    }
  };

  const getRoleSubtitle = (role: UserRole) => {
    switch (role) {
      case 'farmer': return 'List crops & coordinate loader crews';
      case 'buyer': return 'Browse agricultural catalog & buy';
      case 'driver': return 'Accept shipping jobs & track routes';
      case 'admin': return 'Review logistics flow & growth charts';
    }
  };

  return (
    <div id="role-identity-selector" className="bg-slate-100/80 border border-slate-220 rounded-2xl p-4.5 max-w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase font-mono">SIMULATION CONTROL PAD: TEST SESSIONS</h3>
          <p className="text-xs text-slate-500 mt-1">Kenu is a collaborative network app. Switch identities below to simulate the end-to-end booking flow.</p>
        </div>
        
        <div className="bg-white px-2.5 py-1 text-[10px] font-bold text-slate-500 rounded border border-slate-200 shrink-0 self-start sm:self-center">
          Active Profile Context: <strong className="text-slate-800">{allUsers.find(u => u.id === currentUserId)?.name || 'Guest'}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
        {allUsers.map((user) => {
          const isActive = user.id === currentUserId;
          return (
            <button
              key={user.id}
              onClick={() => onSelectUser(user)}
              className={`flex flex-col items-start p-3 rounded-xl border text-left cursor-pointer transition-all ${getRoleColor(user.role, isActive)}`}
            >
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20' : 'bg-slate-200/50 text-slate-600'}`}>
                  {getRoleIcon(user.role)}
                </div>
                <span className="text-xs font-bold leading-none">{user.name}</span>
              </div>
              
              <div className="mt-2 space-y-0.5">
                <p className="text-[10px] font-semibold opacity-90">{user.organization}</p>
                <p className={`text-[9px] line-clamp-1 ${isActive ? 'text-white/80 font-medium' : 'text-slate-400 font-normal'}`}>
                  {getRoleSubtitle(user.role)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
