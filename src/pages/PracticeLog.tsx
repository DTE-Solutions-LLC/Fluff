import React, { useState, useEffect } from "react";
import { BookOpen, Plus, Calendar, Clock, MapPin, X } from "lucide-react";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";
import {
	collection,
	query,
	where,
	onSnapshot,
	addDoc,
	serverTimestamp,
	orderBy,
} from "firebase/firestore";

export default function PracticeLog() {
	const [logs, setLogs] = useState<any[]>([]);
	const [showAdd, setShowAdd] = useState(false);
	const [newLog, setNewLog] = useState({
		type: "Range Session",
		duration: "60m",
		location: "",
	});

	useEffect(() => {
		if (!auth.currentUser) return;

		const q = query(
			collection(db, "practice"),
			where("userId", "==", auth.currentUser.uid),
			orderBy("date", "desc"),
		);

		const unsubscribe = onSnapshot(
			q,
			(snapshot) => {
				const docs = snapshot.docs.map((doc) => ({
					id: doc.id,
					...doc.data(),
				}));
				setLogs(docs);
			},
			(error) => {
				handleFirestoreError(error, OperationType.LIST, "practice");
			},
		);

		return () => unsubscribe();
	}, []);

	const handleAddLog = async () => {
		if (!auth.currentUser) return;
		try {
			await addDoc(collection(db, "practice"), {
				userId: auth.currentUser.uid,
				...newLog,
				date: new Date().toISOString(),
			});
			setShowAdd(false);
			setNewLog({ type: "Range Session", duration: "60m", location: "" });
		} catch (error) {
			handleFirestoreError(error, OperationType.CREATE, "practice");
		}
	};

	const formatDate = (dateStr: string) => {
		const date = new Date(dateStr);
		const months = [
			"Jan",
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul",
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec",
		];
		return {
			month: months[date.getMonth()],
			day: date.getDate(),
		};
	};

	return (
		<div className='space-y-6'>
			<div className='flex justify-between items-center'>
				<h3 className='text-2xl font-serif italic text-white'>Practice Log</h3>
				<button
					onClick={() => setShowAdd(!showAdd)}
					className='w-10 h-10 rounded-full bg-golf-green text-golf-dark flex items-center justify-center shadow-lg shadow-golf-green/20 active:scale-95 transition-transform'>
					{showAdd ? <X className='w-6 h-6' /> : <Plus className='w-6 h-6' />}
				</button>
			</div>

			{showAdd && (
				<div className='neo-card p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300'>
					<div className='space-y-2'>
						<label className='text-[10px] font-mono uppercase text-gray-500'>
							Session Type
						</label>
						<select
							value={newLog.type}
							onChange={(e) => setNewLog({ ...newLog, type: e.target.value })}
							className='w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white outline-none focus:border-golf-green'>
							<option value='Range Session'>Range Session</option>
							<option value='Putting Green'>Putting Green</option>
							<option value='Short Game'>Short Game</option>
							<option value='Full Round'>Full Round</option>
						</select>
					</div>
					<div className='space-y-2'>
						<label className='text-[10px] font-mono uppercase text-gray-500'>
							Location
						</label>
						<input
							type='text'
							placeholder='e.g. Augusta National'
							value={newLog.location}
							onChange={(e) =>
								setNewLog({ ...newLog, location: e.target.value })
							}
							className='w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white outline-none focus:border-golf-green'
						/>
					</div>
					<button
						onClick={handleAddLog}
						className='w-full h-12 bg-golf-green text-golf-dark rounded-xl font-bold shadow-lg shadow-golf-green/20'>
						Save Session
					</button>
				</div>
			)}

			<div className='space-y-4'>
				{logs.length > 0 ? (
					logs.map((log) => {
						const { month, day } = formatDate(log.date);
						return (
							<div
								key={log.id}
								className='neo-card p-5 flex items-center gap-4 group hover:border-golf-green/30 transition-colors'>
								<div className='w-12 h-12 rounded-xl bg-white/5 flex flex-col items-center justify-center text-golf-green'>
									<span className='text-[10px] font-mono font-bold uppercase'>
										{month}
									</span>
									<span className='text-lg font-serif italic leading-none'>
										{day}
									</span>
								</div>
								<div className='flex-1'>
									<h4 className='text-sm font-bold text-white'>{log.type}</h4>
									<div className='flex items-center gap-3 mt-1'>
										<div className='flex items-center gap-1 text-[10px] text-gray-500 font-mono'>
											<Clock className='w-3 h-3' />
											{log.duration}
										</div>
										<div className='flex items-center gap-1 text-[10px] text-gray-500 font-mono'>
											<MapPin className='w-3 h-3' />
											{log.location}
										</div>
									</div>
								</div>
								<div className='w-1.5 h-1.5 rounded-full bg-gray-800 group-hover:bg-golf-green transition-colors' />
							</div>
						);
					})
				) : (
					<div className='neo-card p-12 text-center text-gray-600'>
						<p className='text-xs font-mono uppercase tracking-widest'>
							No sessions logged yet
						</p>
					</div>
				)}
			</div>
			<div className='neo-card p-6 bg-gradient-to-br from-golf-card to-zinc-900'>
				<h4 className='text-xs font-mono uppercase tracking-widest text-gray-500 mb-4'>
					Monthly Summary
				</h4>
				<div className='grid grid-cols-3 gap-4'>
					<div className='text-center'>
						<p className='text-2xl font-serif italic text-white'>12</p>
						<p className='text-[8px] font-mono uppercase text-gray-600'>
							Sessions
						</p>
					</div>
					<div className='text-center'>
						<p className='text-2xl font-serif italic text-white'>18.5</p>
						<p className='text-[8px] font-mono uppercase text-gray-600'>
							Hours
						</p>
					</div>
					<div className='text-center'>
						<p className='text-2xl font-serif italic text-white'>4</p>
						<p className='text-[8px] font-mono uppercase text-gray-600'>
							Rounds
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
