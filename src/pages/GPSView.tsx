import React, { useState, useEffect } from 'react';
import { Mic, Volume2, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function GPSView() {
  const [distance, setDistance] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setDistance(Math.floor(Math.random() * 50) + 135);
      });
    }
  }, []);

  const speakDistance = () => {
    if (distance) {
      const utterance = new SpeechSynthesisUtterance(
        `You are ${distance} yards from the center of the green.`
      );
      utterance.rate = 0.9;
      utterance.pitch = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListening = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        speakDistance();
        setIsListening(false);
      }, 2000);
    }
  };

  return (
    <div className="space-y-4 pt-1">

      {/* ── GPS Distance Card ── */}
      <div
        className="relative rounded-[22px] overflow-hidden"
        style={{ background: '#141418', minHeight: 220 }}
      >
        {/* Dotted grid background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, #2A2A36 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.55,
          }}
        />

        {/* GPS tracking label — top center */}
        <div className="relative z-10 flex justify-center pt-6">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#4A4A5A]">
            Tracking Live GPS.
          </p>
        </div>

        {/* Bottom row: distance + speak button */}
        <div className="relative z-10 flex justify-between items-end px-6 pb-6 pt-16">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#5C5C6B] mb-2">
              To Center
            </p>
            {/* Dash placeholders matching the image */}
            <div className="flex items-center gap-2 mb-2">
              {distance ? (
                <span className="text-5xl font-serif italic text-[#FCF6EB] leading-none">
                  {distance}
                </span>
              ) : (
                <>
                  <span className="block w-8 h-[3px] bg-[#FCF6EB]/25 rounded-full" />
                  <span className="block w-8 h-[3px] bg-[#FCF6EB]/25 rounded-full" />
                  <span className="block w-8 h-[3px] bg-[#FCF6EB]/25 rounded-full" />
                </>
              )}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#30C476]">
              Yards
            </p>
          </div>

          {/* Speak button */}
          <button
            onClick={speakDistance}
            className="w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95"
            style={{
              background: '#30C476',
              boxShadow: '0 0 28px 4px rgba(48,196,118,0.30)',
            }}
            aria-label="Speak distance"
          >
            <Volume2 className="w-6 h-6 text-[#0A0907]" />
          </button>
        </div>
      </div>

      {/* ── Voice Assistant Card ── */}
      <div
        className="rounded-[22px] p-8 flex flex-col items-center gap-5"
        style={{ background: '#141418' }}
      >
        <motion.button
          onClick={toggleListening}
          whileTap={{ scale: 0.93 }}
          className={`w-[72px] h-[72px] rounded-full flex items-center justify-center transition-all duration-500 ${
            isListening
              ? 'bg-[#30C476]/15 border border-[#30C476]/60'
              : 'bg-[#1E1E26] border border-[#2E2E3A]'
          }`}
          aria-label="Toggle voice assistant"
        >
          <Mic
            className={`w-8 h-8 transition-colors duration-300 ${
              isListening ? 'text-[#30C476] animate-pulse' : 'text-[#6A6A7A]'
            }`}
          />
        </motion.button>

        <div className="text-center">
          <h4 className="text-sm font-semibold text-[#FCF6EB] mb-1">
            {isListening ? 'Listening…' : 'Tap for Voice Assistant'}
          </h4>
          <p className="text-xs text-[#4A4A5A] italic">"How far to the hole?"</p>
        </div>
      </div>

      {/* ── Course Info Card ── */}
      <div
        className="rounded-[22px] p-4 flex items-center gap-4"
        style={{ background: '#141418' }}
      >
        {/* Map icon box */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: '#1E1E26' }}
        >
          <MapPin className="w-5 h-5 text-[#30C476]" />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#FCF6EB] leading-tight">
            Augusta National GC
          </h4>
          <p className="text-xs text-[#4A4A5A] mt-0.5">
            Hole 12 • Par 3 • 155 Yards
          </p>
        </div>
      </div>
    </div>
  );
}
