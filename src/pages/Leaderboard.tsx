import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Users, Plus, Key, ArrowRight, ShieldCheck, Gamepad2, UserPlus } from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { TournamentRoom, GameMode, LeaderboardEntry } from '../types';

export default function Leaderboard() {
  const [rooms, setRooms] = useState<TournamentRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<TournamentRoom | null>(null);
  const [view, setView] = useState<'lobby' | 'create' | 'join' | 'live'>('lobby');
  
  // Form State
  const [roomName, setRoomName] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [selectedMode, setSelectedMode] = useState<GameMode>(GameMode.STROKE_PLAY);
  const [joinCode, setJoinCode] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'rooms'), where('isActive', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TournamentRoom));
      setRooms(roomData);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateRoom = async () => {
    if (!roomName) return setError('Room name required');
    
    try {
      const roomData = {
        name: roomName,
        password: roomPassword,
        adminId: auth.currentUser?.uid,
        gameMode: selectedMode,
        createdAt: new Date().toISOString(),
        players: {
          [auth.currentUser?.uid || '']: {
            userId: auth.currentUser?.uid,
            displayName: auth.currentUser?.displayName || 'Player',
            totalScore: 0,
            thru: 0,
            handicap: 0,
            netScore: 0
          }
        },
        isActive: true
      };
      
      const docRef = await addDoc(collection(db, 'rooms'), roomData);
      setActiveRoom({ id: docRef.id, ...roomData } as TournamentRoom);
      setView('live');
    } catch (err) {
      setError('Failed to create room');
    }
  };

  const handleJoinRoom = async () => {
    const room = rooms.find(r => r.name.toLowerCase() === joinCode.toLowerCase());
    if (!room) return setError('Room not found');
    if (room.password && room.password !== joinPassword) return setError('Invalid password');

    try {
      const playerEntry: LeaderboardEntry = {
        userId: auth.currentUser?.uid || '',
        displayName: auth.currentUser?.displayName || 'Guest',
        totalScore: 0,
        thru: 0,
        handicap: 0,
        netScore: 0
      };

      await updateDoc(doc(db, 'rooms', room.id), {
        [`players.${auth.currentUser?.uid}`]: playerEntry
      });
      
      setActiveRoom(room);
      setView('live');
    } catch (err) {
      setError('Failed to join room');
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* ── Header ── */}
      <div className="neo-card p-6 flex justify-between items-center bg-zinc-900/50">
        <div>
          <h3 className="font-serif italic text-2xl text-white tracking-tight">Leaderboard Hub</h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mt-1">Real-time Group Play</p>
        </div>
        <Users className="text-golf-green/50 w-6 h-6" />
      </div>

      <AnimatePresence mode="wait">
        {view === 'lobby' && (
          <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <button onClick={() => setView('create')} className="w-full h-24 neo-card bg-zinc-900/40 border-white/5 flex items-center justify-between px-8 group hover:border-golf-green/30 transition-all">
              <div className="text-left">
                <h4 className="text-white font-bold">Create Group</h4>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Start a new tournament</p>
              </div>
              <Plus className="text-golf-green group-hover:scale-110 transition-transform" />
            </button>

            <button onClick={() => setView('join')} className="w-full h-24 neo-card bg-zinc-900/40 border-white/5 flex items-center justify-between px-8 group hover:border-blue-400/30 transition-all">
              <div className="text-left">
                <h4 className="text-white font-bold">Join Group</h4>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Enter a group code</p>
              </div>
              <UserPlus className="text-blue-400 group-hover:scale-110 transition-transform" />
            </button>

            <div className="pt-4">
              <p className="text-[9px] font-mono text-gray-600 uppercase tracking-widest mb-4 px-2">Active Rooms</p>
              <div className="space-y-2">
                {rooms.map(room => (
                  <div key={room.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex justify-between items-center">
                    <div>
                      <span className="text-xs text-white font-medium">{room.name}</span>
                      <p className="text-[9px] text-gray-500 uppercase mt-1">{room.gameMode}</p>
                    </div>
                    <button onClick={() => { setJoinCode(room.name); setView('join'); }} className="text-[9px] font-black text-golf-green uppercase">Join</button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {view === 'create' && (
          <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="space-y-4">
              <div className="neo-card p-6 bg-zinc-950/50 space-y-4">
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 block">Group Name</label>
                  <input value={roomName} onChange={e => setRoomName(e.target.value)} type="text" className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-golf-green/50 outline-none" placeholder="e.g. Masters Sunday" />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 block">Password (Optional)</label>
                  <input value={roomPassword} onChange={e => setRoomPassword(e.target.value)} type="password" className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-golf-green/50 outline-none" placeholder="••••••" />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mb-2 block">Game Mode</label>
                  <select value={selectedMode} onChange={e => setSelectedMode(e.target.value as GameMode)} className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none">
                    {Object.values(GameMode).map(mode => <option key={mode} value={mode}>{mode}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={handleCreateRoom} className="w-full h-14 bg-golf-green text-golf-dark rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-golf-green/20">Launch Tournament</button>
              <button onClick={() => setView('lobby')} className="w-full text-[10px] text-gray-500 uppercase tracking-widest font-black">Cancel</button>
            </div>
          </motion.div>
        )}

        {view === 'live' && activeRoom && (
          <motion.div key="live" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="neo-card p-6 bg-zinc-900/80 border-l-2 border-golf-green">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-xl font-serif italic text-white">{activeRoom.name}</h4>
                  <span className="text-[9px] font-mono text-golf-green uppercase tracking-widest">{activeRoom.gameMode}</span>
                </div>
                <div className="bg-zinc-950 px-3 py-1 rounded-full border border-white/10">
                  <span className="text-[9px] font-mono text-gray-400">ID: {activeRoom.id.slice(0,5)}</span>
                </div>
              </div>
              
              <div className="space-y-3">
                {Object.values(activeRoom.players).sort((a,b) => a.totalScore - b.totalScore).map((player, idx) => (
                  <div key={player.userId} className="flex justify-between items-center p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-gray-600">{(idx+1).toString().padStart(2,'0')}</span>
                      <span className="text-xs text-white font-bold">{player.displayName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[10px] text-gray-500 uppercase font-mono">Thru {player.thru}</p>
                        <p className={`text-sm font-black ${player.totalScore <= 0 ? 'text-golf-green' : 'text-red-400'}`}>
                          {player.totalScore > 0 ? `+${player.totalScore}` : player.totalScore === 0 ? 'E' : player.totalScore}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => setView('lobby')} className="w-full h-14 border border-white/10 text-gray-500 rounded-2xl font-black uppercase tracking-widest text-xs">Exit Group</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
