import React, { useState } from 'react';
import { User, Settings as SettingsIcon, CreditCard, History, LogOut, Award } from 'lucide-react';
import { UserProfile } from '../types';
import { auth } from '../firebase';
import Settings from './Settings';

interface ProfileProps {
  profile: UserProfile;
}

export default function Profile({ profile }: ProfileProps) {
  const [view, setView] = useState<'profile' | 'settings'>('profile');

  const handleLogout = () => {
    auth.signOut();
  };

  if (view === 'settings') {
    return <Settings onBack={() => setView('profile')} />;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Profile Header */}
      <div className="flex flex-col items-center gap-4">
        <div className="w-24 h-24 rounded-full border-2 border-golf-green p-1">
          <div className="w-full h-full rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-10 h-10 text-gray-600" />
            )}
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-serif italic text-white">{profile.displayName}</h2>
          <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mt-1">Clubhouse Member</p>
        </div>
      </div>

      {/* Handicap Badge */}
      <div className="neo-card p-6 flex justify-between items-center bg-gradient-to-br from-golf-card to-zinc-900 border border-white/5">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-1">Current Handicap</p>
          <h3 className="text-3xl font-serif italic text-white">{profile.handicap}</h3>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1 text-golf-green shadow-green-glow">
            <Award className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase">Natural</span>
          </div>
          <p className="text-[8px] font-mono text-gray-600 uppercase tracking-tighter">Verified by Fluff Engine</p>
        </div>
      </div>

      {/* Menu Options */}
      <div className="space-y-2">
        <MenuButton icon={History} label="Round History" />
        <MenuButton icon={CreditCard} label="GHIN Uplink" />
        <MenuButton icon={SettingsIcon} label="App Settings" onClick={() => setView('settings')} />
        <MenuButton icon={LogOut} label="Logout" onClick={handleLogout} danger />
      </div>

      {/* Footer Info */}
      <div className="text-center opacity-20 mt-12">
        <p className="text-[8px] font-mono uppercase tracking-widest">Fluff Elite v2.4 • Built with Intention</p>
      </div>
    </div>
  );
}

function MenuButton({ icon: Icon, label, danger, onClick }: { icon: any, label: string, danger?: boolean, onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full p-4 neo-card flex items-center justify-between group active:scale-[0.98] transition-all border border-transparent hover:border-white/10 ${
      danger ? 'hover:bg-red-500/5' : 'hover:bg-white/5'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          danger ? 'bg-red-500/10 text-red-400' : 'bg-white/5 text-gray-400'
        }`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={`text-sm font-bold ${danger ? 'text-red-400' : 'text-gray-300'}`}>{label}</span> 
      </div>
      <div className="w-1.5 h-1.5 rounded-full bg-gray-800 group-hover:bg-golf-green transition-colors" />
    </button>
  );
}
