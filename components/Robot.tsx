
import React, { useEffect, useState } from 'react';
import { RobotState } from '../types';
import { Volume2, VolumeX } from 'lucide-react';

interface RobotProps {
  state: RobotState;
  onClick?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  voicePitch: number;
  voiceRate: number;
}

export const Robot: React.FC<RobotProps> = ({ state, onClick, isMuted, onToggleMute, voicePitch, voiceRate }) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [displayedText, setDisplayedText] = useState('');

  // Blinking Logic
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 200);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Typewriter effect for speech
  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const typeInterval = setInterval(() => {
      if (i < state.message.length) {
        setDisplayedText(prev => prev + state.message.charAt(i));
        i++;
      } else {
        clearInterval(typeInterval);
      }
    }, 30);
    return () => clearInterval(typeInterval);
  }, [state.message]);

  // Voice effect (Text-to-Speech)
  useEffect(() => {
    if (!state.message || !('speechSynthesis' in window)) return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();

    if (isMuted) return; // Do not speak if muted

    const speak = () => {
      const utterance = new SpeechSynthesisUtterance(state.message);
      // Configurable settings
      utterance.rate = voiceRate; 
      utterance.pitch = voicePitch; 
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      // Look for English (UK) voices for the accent change
      const preferredVoice = voices.find(v => 
        (v.lang.includes('en-GB') || v.lang.includes('en_GB')) || 
        v.name.includes('UK') ||
        v.name.includes('Great Britain') ||
        v.name.includes('Daniel')
      );
      
      // Fallback to US English or any English if UK is not found
      const fallbackVoice = voices.find(v => v.lang.includes('en-US') || v.name.includes('Google US English'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      } else if (fallbackVoice) {
        utterance.voice = fallbackVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    };

    // Chrome sometimes needs a moment to load voices
    if (window.speechSynthesis.getVoices().length === 0) {
       window.speechSynthesis.onvoiceschanged = speak;
    } else {
       speak();
    }
  }, [state.message, isMuted, voicePitch, voiceRate]);

  if (!state.isVisible) return null;

  const getEyeExpression = () => {
    if (isBlinking) return 'h-0.5 scale-x-110'; // Closed
    switch (state.emotion) {
      case 'happy': return 'h-2.5 md:h-3 rounded-full';
      case 'excited': return 'h-3 w-3 md:h-4 md:w-4 rounded-full bg-yellow-200 shadow-glow';
      case 'confused': return 'h-2 w-3 rounded-sm rotate-12';
      case 'thinking': return 'h-1.5 w-3 translate-y-1';
      default: return 'h-2.5 md:h-3 rounded-full';
    }
  };

  const getColor = () => {
     switch (state.emotion) {
      case 'happy': return 'from-blue-400 to-indigo-500';
      case 'excited': return 'from-pink-400 to-rose-500';
      case 'confused': return 'from-orange-400 to-red-500';
      case 'thinking': return 'from-emerald-400 to-teal-500';
      default: return 'from-blue-400 to-indigo-500';
    }
  }

  const getAnimationClass = () => {
    switch (state.emotion) {
      case 'excited': return 'animate-bounce';
      case 'confused': return 'animate-shake';
      case 'thinking': return 'animate-pulse';
      default: return 'animate-float';
    }
  }

  return (
    // UPDATED CLASS: bottom-24 for mobile (above nav), bottom-8 for desktop
    <div className="fixed bottom-24 lg:bottom-8 right-4 lg:right-8 z-50 flex flex-col items-end pointer-events-none">
      {/* Speech Bubble (HOLOGRAPHIC STYLE UPDATE) */}
      {state.message && (
        <div className="mb-2 mr-2 lg:mr-4 bg-white/90 backdrop-blur-md text-slate-900 p-3 lg:p-4 rounded-2xl rounded-br-sm shadow-[0_8px_30px_rgba(0,0,0,0.12)] max-w-[200px] lg:max-w-xs animate-bounce-in border-2 border-white/50 pointer-events-auto relative group">
           <p className="font-bold text-xs md:text-sm leading-snug">{displayedText}</p>
           {/* Speech Triangle */}
           <div className="absolute -bottom-2 right-0 w-4 h-4 bg-white/90 backdrop-blur-md rotate-45 border-b-2 border-r-2 border-white/50 translate-x-[-10px] translate-y-[-10px]"></div>
        </div>
      )}

      {/* Mute Button (Floating near Robot) */}
      <button 
        onClick={(e) => { e.stopPropagation(); onToggleMute(); }}
        className={`pointer-events-auto absolute -top-10 right-0 p-1.5 rounded-full shadow-lg transition-all border-2 mb-2 z-50 hover:scale-110 active:scale-95 ${isMuted ? 'bg-red-50 text-red-500 border-red-200' : 'bg-white/80 backdrop-blur text-indigo-600 border-indigo-100'}`}
        title={isMuted ? "Unmute Robot" : "Mute Robot"}
      >
        {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
      </button>

      {/* Robot Body */}
      <div 
        onClick={onClick}
        className={`relative w-20 h-20 md:w-28 md:h-28 ${getAnimationClass()} cursor-pointer pointer-events-auto transition-all duration-500 hover:scale-110`}
      >
        {/* Antenna */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-3 md:-translate-y-5 flex flex-col items-center">
            <div className={`w-1.5 h-1.5 md:w-2.5 md:h-2.5 rounded-full ${state.emotion === 'thinking' ? 'animate-ping bg-yellow-400' : 'bg-red-400'}`}></div>
            <div className="w-0.5 h-3 md:w-1 md:h-5 bg-slate-400"></div>
        </div>

        {/* Head */}
        <div className={`w-full h-full bg-gradient-to-br ${getColor()} rounded-[1.2rem] md:rounded-[1.5rem] shadow-2xl border-2 md:border-4 border-white/20 flex items-center justify-center relative overflow-hidden backdrop-blur-md ring-4 ring-black/5`}>
           {/* Screen/Face */}
           <div className="w-3/4 h-3/5 bg-slate-900 rounded-xl md:rounded-2xl flex items-center justify-center gap-1 md:gap-2 shadow-inner border-b-2 border-white/10 relative overflow-hidden">
              {/* Screen Glare */}
              <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-white/10 to-transparent pointer-events-none"></div>
              
              {/* Left Eye */}
              <div className={`w-4 md:w-6 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] transition-all duration-300 ${getEyeExpression()}`}></div>
              {/* Right Eye */}
              <div className={`w-4 md:w-6 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] transition-all duration-300 ${getEyeExpression()}`}></div>
           </div>

           {/* Mouth */}
           <div className="absolute bottom-2 md:bottom-4 w-6 md:w-8 h-1 md:h-1.5 bg-slate-800/50 rounded-full flex justify-center items-center overflow-hidden">
               {state.emotion === 'happy' && <div className="w-4 md:w-6 h-2 md:h-3 border-b border-white rounded-full"></div>}
               {state.emotion === 'excited' && <div className="w-3 md:w-4 h-1.5 md:h-2 bg-white rounded-full animate-pulse"></div>}
               {state.emotion === 'confused' && <div className="w-3 md:w-4 h-0.5 bg-white rotate-12"></div>}
               {state.emotion === 'thinking' && <div className="w-2 md:w-3 h-1 md:h-1.5 bg-white rounded-full animate-ping"></div>}
           </div>
        </div>

        {/* Arms (Decorative) */}
        <div className="absolute top-1/2 -left-1 md:-left-2 w-3 md:w-4 h-6 md:h-8 bg-indigo-400 rounded-full -rotate-12 border-2 border-white/20 shadow-lg"></div>
        <div className="absolute top-1/2 -right-1 md:-right-2 w-3 md:w-4 h-6 md:h-8 bg-indigo-400 rounded-full rotate-12 border-2 border-white/20 shadow-lg"></div>
      </div>
    </div>
  );
};
