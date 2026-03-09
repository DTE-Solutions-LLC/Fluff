import React, { useState, useRef } from 'react';
import { Camera, RefreshCw, Send, AlertCircle, History, Zap } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';

export default function SwingAnalyst() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [swingHistory, setSwingHistory] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeSwing = async () => {
    if (!image) return;
    setLoading(true);
    setAnalysis(null);

    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "" });
      const base64Data = image.split(',')[1];
      
      const prompt = `
        You are an elite PGA-certified biomechanics analyst. 
        Analyze this golf swing frame with professional precision. 
        
        STRUCTURE YOUR REPORT:
        1. BIOMECHANIC DATA: Estimate Spine Angle, Wrist Cock, and Hip Rotation degrees.
        2. KINETIC CHAIN: Identify the sequence of movement and any leaks in power.
        3. PRIMARY FIX: Provide ONE high-fidelity corrective drill.
        4. ANALYST VERDICT: A single sentence describing the "Swing DNA" (e.g., 'Aggressive Draw Bias').

        TONE: Sophisticated, clinical, and data-driven.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType: "image/jpeg"
            }
          }
        ]
      });

      const text = response.text || "Analysis complete, finding data...";
      const verdictMatch = text.match(/VERDICT:\s*(.*)/i);
      const verdictText = verdictMatch ? verdictMatch[1].replace(/[*_~`]/g, '').trim() : 'Analyzed';
      
      setAnalysis(text);
      setSwingHistory(prev => [{ date: new Date().toLocaleDateString(), verdict: verdictText }, ...prev]);
    } catch (error) {
      console.error("Analysis error:", error);
      setAnalysis("## System Error\nUnable to reach AI biomechanics engine. Please verify VITE_GEMINI_API_KEY.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="neo-card p-6 flex justify-between items-center bg-zinc-900/50">
        <div>
          <h3 className="font-serif italic text-2xl text-white">Swing Lab</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-2 h-2 rounded-full bg-golf-green animate-pulse" />
            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Swing Doctor Live</p>
          </div>
        </div>
        <Zap className="text-golf-green w-6 h-6 opacity-50" />
      </div>

      <div className="neo-card overflow-hidden aspect-[3/4] relative bg-zinc-950 border border-white/5 flex items-center justify-center">
        {image ? (
          <img src={image} alt="Swing" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-4 text-gray-700">
            <Camera className="w-16 h-16 opacity-10" />
            <p className="text-[10px] font-mono uppercase tracking-[0.3em]">Load Frame Data</p>
          </div>
        )}

        <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />

        <div className="absolute bottom-6 left-6 right-6 flex gap-3">
          <button onClick={() => fileInputRef.current?.click()} className="flex-1 h-14 bg-zinc-900/80 backdrop-blur-xl border border-white/10 text-white rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest transition-all hover:bg-zinc-800">
            <RefreshCw className="w-4 h-4" /> {image ? 'Reshoot' : 'Capture'}
          </button>
          {image && !loading && (
            <button onClick={analyzeSwing} className="flex-1 h-14 bg-golf-green text-golf-dark rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest shadow-xl shadow-golf-green/20">
              <Send className="w-4 h-4" /> Analyze
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="neo-card p-10 flex flex-col items-center gap-6 animate-in fade-in">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-golf-green/20 rounded-full" />
            <div className="absolute inset-0 w-12 h-12 border-2 border-golf-green border-t-transparent rounded-full animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-xs font-mono text-golf-green uppercase tracking-[0.2em] mb-2 font-black">Syncing Kinetic Chain</p>
            <p className="text-[10px] text-gray-500 italic">Calculating spine angle and wrist release...</p>
          </div>
        </div>
      )}

      {analysis && (
        <div className="neo-card p-8 bg-zinc-900/80 backdrop-blur-md border-l-2 border-golf-green animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-golf-green/10 rounded-lg">
              <AlertCircle className="w-4 h-4 text-golf-green" />
            </div>
            <h4 className="text-xs font-mono font-black uppercase tracking-widest text-white">Analyst Report 01</h4>
          </div>
          <div className="prose prose-invert prose-p:text-gray-400 prose-headings:text-golf-green prose-headings:font-serif prose-headings:italic prose-p:text-xs prose-p:leading-relaxed max-w-none">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      )}

      {swingHistory.length > 0 && (
        <div className="neo-card p-6 bg-zinc-950/50">
          <div className="flex items-center gap-2 mb-4 opacity-40">
            <History className="w-3 h-3" />
            <span className="text-[10px] font-mono uppercase tracking-widest">History</span>
          </div>
          <div className="space-y-3">
            {swingHistory.map((item, i) => (
              <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-gray-500 font-bold">{item.date}</span>
                <span className="text-[10px] text-white font-mono truncate max-w-[150px]">{item.verdict}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
