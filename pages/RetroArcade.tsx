
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Button } from '../components/Button';
import { ArrowLeft, Menu, RefreshCw, CircleHelp, X } from 'lucide-react';

interface RetroArcadeProps {
  user: User;
  onBack: () => void;
  setRobotState: (state: any) => void;
}

// --- CONSTANTS ---
const TILE_SIZE = 32; 
const SCALE = 2.5; // Bigger zoom for better visibility
const ACTUAL_TILE_SIZE = TILE_SIZE * SCALE;
const MAP_W = 12;
const MAP_H = 10;

// --- SPRITES (Matrix Art) ---
// 0=Transparent, 1=Red, 2=Skin, 3=Blue, 4=Black/Dark, 5=Brown, 6=White, 7=Orange, 8=Yellow
const SPRITE_RED = [
  [0,0,0,1,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,1,0,0],
  [0,0,1,1,1,1,1,1,1,0,0], // Hat
  [0,0,0,1,1,1,1,1,0,0,0], 
  [0,0,4,4,2,2,2,4,0,0,0], // Hair/Face
  [0,0,4,4,2,2,2,4,0,0,0],
  [0,0,0,2,2,2,2,2,0,0,0],
  [0,0,3,3,3,3,3,3,3,0,0], // Jacket
  [0,0,3,3,6,6,6,3,3,0,0],
  [0,3,3,3,3,4,3,3,3,3,0],
  [0,3,3,3,3,4,3,3,3,3,0],
  [0,0,0,3,3,0,3,3,0,0,0], // Legs
  [0,0,0,3,3,0,3,3,0,0,0],
  [0,0,4,4,0,0,0,4,4,0,0]  // Shoes
];

const SPRITE_RIVAL = [
  [0,0,0,7,7,7,7,7,0,0,0],
  [0,0,7,7,7,7,7,7,7,0,0],
  [0,7,7,7,7,7,7,7,7,7,0],
  [0,0,0,4,4,4,4,4,0,0,0],
  [0,0,0,2,2,2,2,2,0,0,0],
  [0,0,4,4,4,4,4,4,4,0,0], // Dark Shirt
  [0,4,4,4,4,4,4,4,4,4,0],
  [0,4,4,4,4,4,4,4,4,4,0],
  [0,4,4,4,4,4,4,4,4,4,0],
  [0,0,0,5,5,0,5,5,0,0,0], // Pants
  [0,0,0,5,5,0,5,5,0,0,0],
  [0,0,5,5,0,0,0,5,5,0,0]
];

// --- MAP DATA (Nugget Bridge Style) ---
// 0=Water, 1=Bridge, 2=Grass, 3=Fence, 4=Rock, 9=Coast
const LEVEL_MAP = [
  [2, 2, 4, 2, 2, 2, 2, 2, 4, 2, 2, 2], // Top Trees/Grass
  [2, 2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2], // Fence Line
  [9, 9, 9, 9, 9, 1, 9, 9, 9, 9, 9, 9], // Coastline
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], // Water + Bridge
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], 
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], 
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], 
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], 
  [9, 9, 9, 9, 9, 1, 9, 9, 9, 9, 9, 9], // Bottom Coast
  [2, 2, 4, 2, 2, 2, 2, 2, 4, 2, 2, 2], // Bottom Land
];

// --- HELPER COMPONENT: SPRITE RENDERER ---
const Sprite: React.FC<{ matrix: number[][] }> = ({ matrix }) => {
  const getPixelColor = (p: number) => {
    switch(p) {
      case 1: return '#ef4444'; // Red
      case 2: return '#fdba74'; // Skin
      case 3: return '#1e40af'; // Blue
      case 4: return '#1f2937'; // Black/Dark
      case 5: return '#78350f'; // Brown
      case 6: return '#ffffff'; // White
      case 7: return '#f97316'; // Orange
      case 8: return '#facc15'; // Yellow
      default: return 'transparent';
    }
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: `repeat(${matrix[0].length}, 1fr)`, 
      width: `${matrix[0].length * SCALE}px` 
    }}>
      {matrix.flat().map((p, i) => (
        <div 
          key={i} 
          style={{ 
            width: SCALE, 
            height: SCALE, 
            backgroundColor: getPixelColor(p) 
          }} 
        />
      ))}
    </div>
  );
};

export const RetroArcade: React.FC<RetroArcadeProps> = ({ user, onBack, setRobotState }) => {
  const [playerPos, setPlayerPos] = useState({ x: 5, y: 8 });
  const [npcPos] = useState({ x: 5, y: 3 });
  const [isMoving, setIsMoving] = useState(false);
  const [direction, setDirection] = useState<'left'|'right'|'up'|'down'>('up');
  const [showDialog, setShowDialog] = useState(true);
  const [dialogStep, setDialogStep] = useState(0);
  const [weather, setWeather] = useState<'rain'|'mist'>('rain');
  const [showControlsHelp, setShowControlsHelp] = useState(false); // New state for help overlay

  // Initialization
  useEffect(() => {
    setRobotState({ emotion: 'idle', message: '', isVisible: false });
    // Weather Cycle
    const timer = setInterval(() => {
        setWeather(prev => prev === 'rain' ? 'mist' : 'rain');
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const dialogSequence = [
    { name: "RIVAL", text: "Hey! Keep your eyes on the code!" },
    { name: "RIVAL", text: "The path is broken. We need a loop to fix it." },
    { name: "RIVAL", text: "If you fall in the water, it's game over!" },
    { name: "SYSTEM", text: "Mission: Cross the bridge safely." }
  ];

  const handleMove = (dx: number, dy: number, dir: 'left'|'right'|'up'|'down') => {
    if (showDialog || showControlsHelp) return; // Prevent move if help is open
    setDirection(dir);
    
    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    // Boundaries
    if (newX < 0 || newX >= MAP_W || newY < 0 || newY >= MAP_H) return;

    // Collision
    const tile = LEVEL_MAP[newY][newX];
    if (tile === 0) return; // Water
    if (tile === 4) return; // Rock
    if (tile === 3) return; // Fence
    if (newX === npcPos.x && newY === npcPos.y) return; // NPC

    setIsMoving(true);
    setPlayerPos({ x: newX, y: newY });
    setTimeout(() => setIsMoving(false), 150);
  };

  const handleInteract = () => {
    if (showControlsHelp) return; // Prevent interact if help is open

    if (showDialog) {
      if (dialogStep < dialogSequence.length - 1) {
        setDialogStep(prev => prev + 1);
      } else {
        setShowDialog(false);
      }
      return;
    }
    // Check adjacency
    const dist = Math.abs(playerPos.x - npcPos.x) + Math.abs(playerPos.y - npcPos.y);
    if (dist <= 1) {
      setShowDialog(true);
      setDialogStep(0);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      switch(e.key) {
        case 'ArrowUp': case 'w': handleMove(0, -1, 'up'); break;
        case 'ArrowDown': case 's': handleMove(0, 1, 'down'); break;
        case 'ArrowLeft': case 'a': handleMove(-1, 0, 'left'); break;
        case 'ArrowRight': case 'd': handleMove(1, 0, 'right'); break;
        case ' ': case 'Enter': handleInteract(); break;
        case 'Escape': onBack(); break;
        case 'q': case 'Q': setShowControlsHelp(prev => !prev); break; // Toggle Help
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [playerPos, showDialog, dialogStep, showControlsHelp]);

  // --- RENDERERS ---
  const getTileClass = (t: number) => {
    switch(t) {
      case 0: return 'bg-[#3b82f6] relative overflow-hidden'; // Deep Water
      case 1: return 'bg-[#eab308] border-x-4 border-[#854d0e] relative'; // Bridge
      case 2: return 'bg-[#22c55e] relative'; // Grass
      case 3: return 'bg-[#22c55e] relative'; // Fence Base
      case 4: return 'bg-[#22c55e] relative'; // Rock Base
      case 9: return 'bg-[#86efac] border-b-4 border-[#22c55e]'; // Coast
      default: return 'bg-black';
    }
  };

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center font-retro overflow-hidden z-[100]">
      
      {/* CONTROLS OVERLAY */}
      {showControlsHelp && (
        <div className="absolute inset-0 z-[150] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center text-white animate-fade-in" onClick={() => setShowControlsHelp(false)}>
           <div className="bg-slate-900 border-4 border-white p-8 rounded-xl max-w-md w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowControlsHelp(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                 <X size={24} />
              </button>
              <h2 className="text-2xl font-bold text-yellow-400 mb-6 text-center uppercase tracking-widest border-b-2 border-slate-700 pb-4">Game Controls</h2>
              
              <div className="space-y-4 font-mono text-sm md:text-base">
                 <div className="flex justify-between items-center">
                    <span className="text-slate-400">Movement</span>
                    <div className="flex gap-2 items-center">
                       <span className="bg-slate-800 px-2 py-1 rounded border border-slate-600 font-bold">WASD</span>
                       <span className="text-slate-600 text-xs">OR</span>
                       <span className="bg-slate-800 px-2 py-1 rounded border border-slate-600 font-bold">ARROWS</span>
                    </div>
                 </div>
                 
                 <div className="flex justify-between items-center">
                    <span className="text-slate-400">Interact / Confirm</span>
                    <div className="flex gap-2 items-center">
                       <span className="bg-slate-800 px-2 py-1 rounded border border-slate-600 font-bold">SPACE</span>
                       <span className="text-slate-600 text-xs">OR</span>
                       <span className="bg-slate-800 px-2 py-1 rounded border border-slate-600 font-bold">ENTER</span>
                    </div>
                 </div>

                 <div className="flex justify-between items-center">
                    <span className="text-slate-400">Back / Cancel</span>
                    <span className="bg-slate-800 px-2 py-1 rounded border border-slate-600 font-bold">ESC</span>
                 </div>

                 <div className="flex justify-between items-center">
                    <span className="text-slate-400">Toggle Help</span>
                    <span className="bg-slate-800 px-2 py-1 rounded border border-slate-600 font-bold">Q</span>
                 </div>
              </div>

              <div className="mt-8 text-center text-xs text-slate-500 uppercase tracking-widest animate-pulse">
                 Press Q or Click to Close
              </div>
           </div>
        </div>
      )}

      {/* GAME CONTAINER - EMULATOR STYLE */}
      <div className="relative w-full h-full bg-black overflow-hidden">
         
         {/* WORLD LAYER */}
         <div className="absolute inset-0 flex items-center justify-center bg-[#22c55e]">
            <div className="relative shadow-2xl" style={{ width: MAP_W * ACTUAL_TILE_SIZE, height: MAP_H * ACTUAL_TILE_SIZE }}>
               
               {/* 1. MAP TILES */}
               {LEVEL_MAP.map((row, y) => (
                 <div key={y} className="flex" style={{ height: ACTUAL_TILE_SIZE }}>
                   {row.map((tile, x) => (
                     <div key={`${x}-${y}`} className={`${getTileClass(tile)}`} style={{ width: ACTUAL_TILE_SIZE, height: ACTUAL_TILE_SIZE }}>
                        {/* Tile Decor */}
                        {tile === 0 && (
                            // Water Reflection Effect
                            <div className="absolute inset-0 opacity-50 bg-[linear-gradient(45deg,transparent_40%,rgba(255,255,255,0.4)_45%,transparent_50%)] bg-[length:200%_200%] animate-pulse"></div>
                        )}
                        {tile === 1 && (
                            // Bridge Planks
                            <div className="w-full h-full opacity-40 bg-[repeating-linear-gradient(0deg,transparent,transparent_8px,#000_9px)]"></div>
                        )}
                        {tile === 2 && (
                            // Grass Tufts
                            <div className="absolute bottom-1 right-1 w-2 h-2 bg-[#166534] opacity-40 rounded-full"></div>
                        )}
                        {tile === 3 && <div className="absolute inset-2 border-4 border-white/50 bg-[#78350f] rounded shadow-lg"></div>}
                        {tile === 4 && <div className="absolute inset-1 bg-slate-600 rounded-full border-b-8 border-slate-800 shadow-xl"></div>}
                     </div>
                   ))}
                 </div>
               ))}

               {/* 2. CHARACTERS */}
               {/* Rival */}
               <div className="absolute z-10" style={{ left: npcPos.x * ACTUAL_TILE_SIZE, top: npcPos.y * ACTUAL_TILE_SIZE - 12 }}>
                  <Sprite matrix={SPRITE_RIVAL} />
                  <div className="w-full h-3 bg-black/40 blur-sm rounded-full mt-[-4px]"></div>
               </div>

               {/* Player */}
               <div className={`absolute z-20 transition-all duration-150 ${isMoving ? 'animate-bounce' : ''}`} 
                    style={{ left: playerPos.x * ACTUAL_TILE_SIZE, top: playerPos.y * ACTUAL_TILE_SIZE - 12 }}>
                  <Sprite matrix={SPRITE_RED} />
                  <div className="w-full h-3 bg-black/40 blur-sm rounded-full mt-[-4px]"></div>
               </div>

               {/* 3. WEATHER FX */}
               {weather === 'rain' && (
                 <div className="absolute inset-0 pointer-events-none z-30 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-30 mix-blend-overlay animate-slide-rain"></div>
               )}
               {weather === 'mist' && (
                 <div className="absolute inset-0 pointer-events-none z-30 bg-white/30 mix-blend-screen animate-pulse">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/clouds.png')] opacity-60 animate-pan"></div>
                 </div>
               )}
               
               {/* 4. VIGNETTE OVERLAY */}
               <div className="absolute inset-0 pointer-events-none z-40 bg-[radial-gradient(circle,transparent_50%,rgba(0,0,0,0.6)_100%)]"></div>

            </div>
         </div>

         {/* UI: DIALOGUE BOX (Gen 3 Authentic) */}
         {showDialog && (
            <div className="absolute bottom-4 left-4 right-4 z-50 flex justify-center">
               <div className="bg-white/90 border-[4px] border-[#374151] rounded-lg p-1 shadow-2xl w-full max-w-2xl backdrop-blur-sm">
                  <div className="bg-transparent border-2 border-[#d1d5db] p-4 min-h-[100px] relative">
                     <span className="text-[#dc2626] font-bold text-sm block mb-2 uppercase tracking-wider drop-shadow-sm">{dialogSequence[dialogStep].name}</span>
                     <p className="text-slate-900 text-sm font-bold leading-relaxed tracking-wide drop-shadow-sm">{dialogSequence[dialogStep].text}</p>
                     <div className="absolute bottom-3 right-3 text-[#ef4444] animate-bounce text-lg">▼</div>
                  </div>
               </div>
            </div>
         )}

         {/* MENU BUTTONS */}
         <div className="absolute top-4 right-4 z-50 flex gap-2">
            <button onClick={() => setShowControlsHelp(true)} className="bg-slate-800/80 p-3 rounded-full text-white border-2 border-white/20 hover:bg-slate-700 hover:scale-110 transition-all shadow-lg">
               <CircleHelp size={24} />
            </button>
            <button onClick={onBack} className="bg-slate-800/80 p-3 rounded-full text-white border-2 border-white/20 hover:bg-slate-700 hover:scale-110 transition-all shadow-lg">
               <Menu size={24} />
            </button>
         </div>

      </div>

      {/* --- TOUCH CONTROLS (ALWAYS VISIBLE OVERLAY) --- */}
      {!showControlsHelp && (
        <>
          <div className="fixed bottom-8 left-8 z-[110] opacity-60 hover:opacity-100 transition-opacity">
             <div className="w-48 h-48 relative">
                <div className="absolute top-0 left-16 w-16 h-16 bg-slate-200/20 border-2 border-white/40 rounded-t-xl active:bg-white/60 backdrop-blur-md shadow-lg" onClick={() => handleMove(0, -1, 'up')}></div>
                <div className="absolute bottom-0 left-16 w-16 h-16 bg-slate-200/20 border-2 border-white/40 rounded-b-xl active:bg-white/60 backdrop-blur-md shadow-lg" onClick={() => handleMove(0, 1, 'down')}></div>
                <div className="absolute top-16 left-0 w-16 h-16 bg-slate-200/20 border-2 border-white/40 rounded-l-xl active:bg-white/60 backdrop-blur-md shadow-lg" onClick={() => handleMove(-1, 0, 'left')}></div>
                <div className="absolute top-16 right-0 w-16 h-16 bg-slate-200/20 border-2 border-white/40 rounded-r-xl active:bg-white/60 backdrop-blur-md shadow-lg" onClick={() => handleMove(1, 0, 'right')}></div>
                <div className="absolute top-16 left-16 w-16 h-16 bg-black/10 rounded-full"></div>
             </div>
          </div>

          <div className="fixed bottom-12 right-12 z-[110] flex gap-8 opacity-60 hover:opacity-100 transition-opacity">
             <div className="flex flex-col items-center gap-1 mt-12">
                <button 
                    className="w-20 h-20 bg-red-500/80 rounded-full border-4 border-red-700/50 shadow-xl active:scale-95 active:bg-red-400 backdrop-blur-md flex items-center justify-center text-white font-bold text-2xl"
                    onClick={handleInteract} // B (Cancel/Back)
                >B</button>
             </div>
             <div className="flex flex-col items-center gap-1">
                <button 
                    className="w-20 h-20 bg-blue-500/80 rounded-full border-4 border-blue-700/50 shadow-xl active:scale-95 active:bg-blue-400 backdrop-blur-md flex items-center justify-center text-white font-bold text-2xl"
                    onClick={handleInteract} // A (Confirm)
                >A</button>
             </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slide-rain {
          0% { background-position: 0 0; }
          100% { background-position: -20px 20px; }
        }
        .animate-slide-rain {
          animation: slide-rain 0.3s linear infinite;
        }
        @keyframes pan {
          0% { background-position: 0 0; }
          100% { background-position: 100px 0; }
        }
        .animate-pan {
          animation: pan 30s linear infinite;
        }
      `}</style>
    </div>
  );
};
