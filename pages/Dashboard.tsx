
import React, { useState, useEffect } from 'react';
import { User, Lesson, Language } from '../types';
import { Button } from '../components/Button';
import { CheckCircle, Lock, Gift, Trophy, ArrowRight, Code2, Globe, FileJson, LayoutTemplate, Coffee, Database, Layers, Cloud, Loader2, Zap } from 'lucide-react';
import { fetchLessons } from '../services/dataService';
import { IS_CONFIGURED } from '../services/supabase';

interface DashboardProps {
  user: User;
  onStartLesson: (lessonId: string) => void;
  onNavigate: (page: string) => void;
  onSpin: () => void;
  selectedLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  onStartLesson, 
  onNavigate, 
  onSpin,
  selectedLanguage,
  onSelectLanguage
}) => {
  const isDark = user.themePreference === 'dark';
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch lessons on mount
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      const data = await fetchLessons();
      setLessons(data);
      setIsLoading(false);
    };
    load();
  }, []);

  const availableLanguages = Array.from(new Set(lessons.map(l => l.language))) as Language[];

  useEffect(() => {
    if (availableLanguages.length > 0 && !availableLanguages.includes(selectedLanguage)) {
      onSelectLanguage(availableLanguages[0]);
    }
  }, [lessons, availableLanguages, selectedLanguage, onSelectLanguage]);

  const filteredLessons = lessons.filter(l => l.language === selectedLanguage);

  const isLocked = (lesson: Lesson) => {
    const index = filteredLessons.findIndex(l => l.id === lesson.id);
    if (index === 0) return false;
    const prevLessonId = filteredLessons[index - 1].id;
    return !user.completedLessons.includes(prevLessonId);
  };

  const canSpin = () => {
    if (!user.lastSpinDate) return true;
    const last = new Date(user.lastSpinDate).toDateString();
    const today = new Date().toDateString();
    return last !== today;
  };

  const getLanguageIcon = (lang: Language) => {
    switch (lang) {
      case Language.PYTHON: return <Database size={18} />;
      case Language.JS: return <FileJson size={18} />;
      case Language.CPP: return <Code2 size={18} />;
      case Language.C: return <Code2 size={18} />;
      case Language.JAVA: return <Coffee size={18} />;
      case Language.REACT: return <Layers size={18} />;
      case Language.HTML: return <Globe size={18} />;
      case Language.CSS: return <LayoutTemplate size={18} />;
      default: return <Code2 size={18} />;
    }
  };

  const getLanguageColor = (lang: Language) => {
    switch (lang) {
      case Language.PYTHON: return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/50';
      case Language.JS: return 'bg-yellow-400/20 text-yellow-600 border-yellow-400/50';
      case Language.CPP: return 'bg-blue-600/20 text-blue-600 border-blue-600/50';
      case Language.JAVA: return 'bg-orange-600/20 text-orange-600 border-orange-600/50';
      case Language.REACT: return 'bg-cyan-500/20 text-cyan-600 border-cyan-500/50';
      case Language.HTML: return 'bg-orange-500/20 text-orange-600 border-orange-500/50';
      case Language.CSS: return 'bg-blue-400/20 text-blue-600 border-blue-400/50';
      default: return 'bg-indigo-500/20 text-indigo-600 border-indigo-500/50';
    }
  };

  const getDifficultyGlow = (diff: string) => {
    switch (diff) {
        case 'Beginner': return 'hover:shadow-green-500/20 hover:border-green-500/30';
        case 'Intermediate': return 'hover:shadow-yellow-500/20 hover:border-yellow-500/30';
        case 'Advanced': return 'hover:shadow-orange-500/20 hover:border-orange-500/30';
        case 'Master': return 'hover:shadow-red-500/20 hover:border-red-500/30';
        default: return 'hover:shadow-indigo-500/20';
    }
  };

  const cardBaseClass = isDark 
    ? "bg-slate-800 border-slate-900" 
    : "bg-white border-slate-200 shadow-xl shadow-slate-200/50";

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      {/* Welcome Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-[2.5rem] p-8 md:p-12 text-left shadow-2xl relative overflow-hidden group border border-white/10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full translate-y-1/3 -translate-x-1/3 blur-3xl"></div>
          
          <div className="relative z-10">
            <h2 className="text-4xl font-black mb-2 text-white drop-shadow-md">Welcome, {user.name}! 🚀</h2>
            <p className="text-lg text-indigo-100 mb-8 max-w-md">Your coding streak is on fire! The galaxy needs your logic skills to fix the mainframe.</p>
            
            <div className="flex flex-wrap gap-4 text-white">
               <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 min-w-[140px] border border-white/10 transition-transform hover:scale-105">
                  <div className="p-2 bg-indigo-500/50 rounded-lg shadow-inner">⭐</div>
                  <div>
                    <div className="text-2xl font-black text-yellow-300">{user.xp}</div>
                    <div className="text-xs uppercase tracking-wider text-indigo-200">Total XP</div>
                  </div>
               </div>
               <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 min-w-[140px] border border-white/10 transition-transform hover:scale-105">
                  <div className="p-2 bg-purple-500/50 rounded-lg shadow-inner">📜</div>
                  <div>
                    <div className="text-2xl font-black text-purple-200">{user.completedLessons.length}</div>
                    <div className="text-xs uppercase tracking-wider text-indigo-200">Missions</div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="space-y-4 flex flex-col">
           {/* Lucky Spin */}
           <div className="flex-1 bg-gradient-to-br from-pink-500 to-rose-600 rounded-3xl p-4 relative overflow-hidden flex items-center gap-4 text-left shadow-lg border-b-4 border-pink-800 text-white transition-all hover:scale-[1.02] cursor-pointer" onClick={onSpin}>
              <div className="bg-white/20 p-3 rounded-2xl">
                 <Gift size={28} className="animate-bounce" />
              </div>
              <div>
                 <h3 className="font-bold leading-tight">Lucky Spin</h3>
                 {canSpin() ? (
                   <span className="text-xs font-bold bg-white text-pink-600 px-2 py-0.5 rounded-full animate-pulse">Available!</span>
                 ) : (
                   <span className="text-xs opacity-80">Come back later</span>
                 )}
              </div>
           </div>

           {/* Championship Entry */}
           <div className="flex-1 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-3xl p-4 relative overflow-hidden flex items-center gap-4 text-left shadow-lg border-b-4 border-orange-800 cursor-pointer hover:scale-[1.02] transition-all text-white" onClick={() => onNavigate('championship')}>
              <div className="bg-white/20 p-3 rounded-2xl">
                 <Trophy size={28} className="text-yellow-100" />
              </div>
              <div>
                 <h3 className="font-bold leading-tight">Arena</h3>
                 <span className="text-xs opacity-80">Compete for glory</span>
              </div>
           </div>

           {/* Logic Lab Entry */}
           <div className="flex-1 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl p-4 relative overflow-hidden flex items-center gap-4 text-left shadow-lg border-b-4 border-blue-800 cursor-pointer hover:scale-[1.02] transition-all text-white" onClick={() => onNavigate('minigame')}>
              <div className="bg-white/20 p-3 rounded-2xl">
                 <Zap size={28} className="text-cyan-100" />
              </div>
              <div>
                 <h3 className="font-bold leading-tight">Logic Lab</h3>
                 <span className="text-xs opacity-80">Code the Robot</span>
              </div>
           </div>
        </div>
      </div>

      {/* Course Selector & Mission Map */}
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h3 className="text-2xl font-black flex items-center gap-3 text-indigo-400 uppercase tracking-widest">
            <span className="text-3xl">🗺️</span> Mission Map
          </h3>
          
          {/* Track Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {availableLanguages.map(lang => (
              <button
                key={lang}
                onClick={() => onSelectLanguage(lang)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap border-2 ${
                  selectedLanguage === lang 
                    ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-500/30' 
                    : `${isDark ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-white text-slate-500 border-slate-200'} hover:bg-slate-700 hover:text-white`
                }`}
              >
                {getLanguageIcon(lang)} {lang}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-20 bg-slate-800/50 rounded-3xl border border-slate-700">
            <div className="inline-block relative">
               <Loader2 size={48} className="text-indigo-500 animate-spin" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <Cloud size={16} className="text-white" />
               </div>
            </div>
            <h3 className="mt-4 text-xl font-black text-white">Connecting to Cloud Base...</h3>
            <p className="text-slate-400 font-bold mt-2">Syncing 350+ missions to your database.</p>
            {IS_CONFIGURED && <p className="text-xs text-emerald-400 mt-4 uppercase tracking-wider animate-pulse font-bold">First time setup in progress...</p>}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-0">
             {/* Background Path Line (Visual only) */}
             <div className="absolute left-[50%] top-0 bottom-0 w-1 bg-slate-700/30 -z-10 hidden md:block"></div>

            {filteredLessons.length === 0 ? (
               <div className={`col-span-3 text-center py-20 rounded-3xl border border-dashed ${isDark ? 'bg-slate-800/50 border-slate-600' : 'bg-slate-100 border-slate-300'}`}>
                  <p className="text-slate-400 font-bold text-xl">New missions coming soon for {selectedLanguage}!</p>
               </div>
            ) : (
               filteredLessons.map((lesson) => {
                  const locked = isLocked(lesson);
                  const completed = user.completedLessons.includes(lesson.id);
                  const glowClass = getDifficultyGlow(lesson.difficulty);

                  return (
                    <div 
                      key={lesson.id}
                      className={`relative p-8 rounded-[2rem] border-b-8 transition-all duration-300 group ${
                        locked 
                          ? `${isDark ? 'bg-slate-800 border-slate-900' : 'bg-slate-100 border-slate-200'} opacity-60 grayscale cursor-not-allowed` 
                          : completed 
                              ? 'bg-emerald-900/40 border-emerald-700 hover:-translate-y-1'
                              : `${cardBaseClass} hover:-translate-y-2 hover:shadow-2xl ${glowClass} cursor-pointer`
                      }`}
                      onClick={() => !locked && onStartLesson(lesson.id)}
                    >
                      {/* Locked Texture Overlay */}
                      {locked && (
                         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-10 pointer-events-none rounded-[2rem]"></div>
                      )}

                      <div className="flex justify-between items-start mb-6">
                          <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border shadow-sm ${getLanguageColor(lesson.language)}`}>
                            {lesson.language}
                          </span>
                          {completed && <div className="bg-emerald-500 rounded-full p-1 shadow-lg shadow-emerald-500/30"><CheckCircle size={20} className="text-white" /></div>}
                          {locked && <Lock className="text-slate-500" />}
                      </div>

                      <h4 className={`text-2xl font-black mb-3 leading-tight min-h-[4rem] flex items-center transition-colors ${isDark ? 'text-white group-hover:text-indigo-300' : 'text-slate-900 group-hover:text-indigo-600'}`}>{lesson.title}</h4>
                      <div className="flex items-center gap-2 mb-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded-md bg-black/30 backdrop-blur-sm ${
                            lesson.difficulty === 'Beginner' ? 'text-green-400' :
                            lesson.difficulty === 'Intermediate' ? 'text-yellow-400' :
                            lesson.difficulty === 'Advanced' ? 'text-orange-400' :
                            'text-red-400'
                          }`}>{lesson.difficulty}</span>
                      </div>

                      <p className={`text-sm mb-8 leading-relaxed line-clamp-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{lesson.description}</p>
                      
                      <div className="flex justify-between items-end mt-auto relative z-10">
                          <div className="flex flex-col">
                            <span className="text-xs text-slate-400 font-bold uppercase">Reward</span>
                            <div className="text-sm font-bold text-yellow-500 drop-shadow-sm">+{lesson.xpReward} XP</div>
                          </div>
                          <Button 
                            size="sm" 
                            variant={locked ? 'secondary' : completed ? 'success' : 'primary'}
                            disabled={locked}
                            onClick={(e) => { e.stopPropagation(); !locked && onStartLesson(lesson.id); }}
                            className="rounded-xl shadow-md"
                          >
                            {locked ? 'Locked' : completed ? 'Replay' : 'Start'}
                          </Button>
                      </div>
                    </div>
                  );
               })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
