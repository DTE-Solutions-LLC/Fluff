import React, { useState } from 'react';
import { ChevronLeft, Bell, Shield, Eye, Smartphone, Zap, Volume2, Moon } from 'lucide-react';

interface SettingsProps {
  onBack: () => void;
}

export default function Settings({ onBack }: SettingsProps) {
  const [notifications, setNotifications] = useState(true);
  const [darkTheme, setDarkTheme] = useState(true);
  const [audioFeedback, setDarkAudio] = useState(true);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-400" />
        </button>
        <h2 className="text-2xl font-serif italic text-white">App Settings</h2>
      </div>

      <div className="space-y-4">
        <p className="text-[9px] font-mono text-gray-600 uppercase tracking-widest px-2">Preference Engine</p>
        
        <div className="neo-card p-6 bg-zinc-900/40 border-white/5 space-y-6">
          <ToggleItem 
            icon={Bell} 
            label="Push Notifications" 
            desc="Alerts for group rankings"
            enabled={notifications} 
            onClick={() => setNotifications(!notifications)} 
          />
          <ToggleItem 
            icon={Volume2} 
            label="Audible Caddie" 
            desc="GPS distance callouts"
            enabled={audioFeedback} 
            onClick={() => setDarkAudio(!audioFeedback)} 
          />
          <ToggleItem 
            icon={Moon} 
            label="Night Protocol" 
            desc="OLED optimized interface"
            enabled={darkTheme} 
            onClick={() => setDarkTheme(!darkTheme)} 
          />
        </div>

        <p className="text-[9px] font-mono text-gray-600 uppercase tracking-widest px-2 pt-4">Security & System</p>
        
        <div className="neo-card p-6 bg-zinc-900/40 border-white/5 space-y-6">
          <LinkItem icon={Shield} label="Privacy Policy" />
          <LinkItem icon={Zap} label="System Calibration" />
          <div className="pt-4 border-t border-white/5 flex justify-between items-center">
            <span className="text-[10px] font-mono text-gray-500 uppercase">Version</span>
            <span className="text-[10px] font-mono text-golf-green">FLUFF_ELITE_2.4.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleItem({ icon: Icon, label, desc, enabled, onClick }: { icon: any, label: string, desc: string, enabled: boolean, onClick: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">{label}</p>
          <p className="text-[10px] text-gray-500 mt-1">{desc}</p>
        </div>
      </div>
      <button 
        onClick={onClick}
        className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${enabled ? 'bg-golf-green' : 'bg-zinc-800'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${enabled ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  );
}

function LinkItem({ icon: Icon, label }: { icon: any, label: string }) {
  return (
    <div className="flex items-center justify-between group cursor-pointer">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">{label}</span>
      </div>
      <ChevronLeft className="w-4 h-4 text-gray-700 rotate-180" />
    </div>
  );
}
