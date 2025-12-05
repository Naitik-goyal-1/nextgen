
import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../components/Button';
import { 
  ArrowLeft, 
  Play, 
  RotateCcw, 
  Trash2, 
  ArrowUp, 
  RotateCw, 
  RotateCcw as RotateCcwIcon, 
  Star, 
  Zap,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { getRobotFeedback } from '../services/geminiService';

interface MiniGameProps {
  onBack: () => void;
  onCompleteLevel: (xp: number) => void;
  userTheme: 'light' | 'dark';
}

type Direction = 0 | 90 | 180 | 270; // 0=Up, 90=Right, 180=Down, 270=Left
type CommandType = 'FORWARD' | 'LEFT' | 'RIGHT' | 'LOOP';

interface Command {
  id: string;
  type: CommandType;
  label: string;
  icon: React.ReactNode;
}

interface Level {
  id: number;
  gridSize: number;
  walls: {x: number, y: number}[];
  start: {x: number, y: number, dir: Direction};
  goal: {x: number, y: number};
  maxBlocks: number;
  tutorial: string;
  xpReward: number;
}

const LEVELS: Level[] = [
  {
    id: 1,
    gridSize: 5,
    walls: [{x: 1, y: 1}, {x: 3, y: 3}, {x: 1, y: 3}],
    start: {x: 0, y: 0, dir: 90},
    goal: {x: 4, y: 0},
    maxBlocks: 5,
    tutorial: "Drag 'Move Forward' blocks to reach the Star!",
    xpReward: 50
  },
  {
    id: 2,
    gridSize: 5,
    walls: [{x: 2, y: 0}, {x: 2, y: 1}, {x: 2, y: 2}, {x: 1, y: 4}],
    start: {x: 0, y: 0, dir: 180},
    goal: {x: 4, y: 4},
    maxBlocks: 10,
    tutorial: "Use 'Turn' blocks to navigate around walls.",
    xpReward: 100
  },
  {
    id: 3,
    gridSize: 6,
    walls: [{x: 1, y: 1}, {x: 2, y: 1}, {x: 3, y: 1}, {x: 4, y: 1}, {x: 1, y: 3}, {x: 2, y: 3}, {x: 3, y: 3}, {x: 4, y: 3}],
    start: {x: 0, y: 2, dir: 90},
    goal: {x: 5, y: 2},
    maxBlocks: 12,
    tutorial: "Zig-zag your way through the maze!",
    xpReward: 150
  }
];

export const MiniGame: React.FC<MiniGameProps> = ({ onBack, onCompleteLevel, userTheme }) => {
  const isDark = userTheme === 'dark';
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [program, setProgram] = useState<Command[]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0, dir: 0 as Direction });
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameStatus, setGameStatus] = useState<'idle' | 'running' | 'success' | 'fail'>('idle');
  const [activeStep, setActiveStep] = useState<number>(-1);
  
  const level = LEVELS[currentLevelIdx];
  const gridCells = Array.from({ length: level.gridSize * level.gridSize });

  // Initialize Level
  useEffect(() => {
    resetLevel();
  }, [currentLevelIdx]);

  const resetLevel = () => {
    setPlayerPos({ ...level.start });
    setIsPlaying(false);
    setGameStatus('idle');
    setActiveStep(-1);
  };

  const addCommand = (type: CommandType) => {
    if (program.length >= level.maxBlocks || isPlaying) return;
    
    let label = '';
    let icon = null;

    switch(type) {
        case 'FORWARD': label = 'Move Forward'; icon = <ArrowUp size={16} />; break;
        case 'LEFT': label = 'Turn Left'; icon = <RotateCcwIcon size={16} />; break;
        case 'RIGHT': label = 'Turn Right'; icon = <RotateCw size={16} />; break;
    }

    setProgram([...program, { id: Math.random().toString(36).substr(2, 9), type, label, icon }]);
  };

  const removeCommand = (index: number) => {
    if (isPlaying) return;
    const newProg = [...program];
    newProg.splice(index, 1);
    setProgram(newProg);
  };

  const runCode = async () => {
    if (program.length === 0) return;
    setIsPlaying(true);
    setGameStatus('running');
    setPlayerPos({ ...level.start }); // Reset position visually first
    
    // Tiny delay to let the UI reset
    await new Promise(r => setTimeout(r, 500));

    let currentX = level.start.x;
    let currentY = level.start.y;
    let currentDir = level.start.dir;

    for (let i = 0; i < program.length; i++) {
      setActiveStep(i);
      const cmd = program[i];

      // Execution Logic
      if (cmd.type === 'LEFT') {
        currentDir = (currentDir - 90 + 360) % 360 as Direction;
      } else if (cmd.type === 'RIGHT') {
        currentDir = (currentDir + 90) % 360 as Direction;
      } else if (cmd.type === 'FORWARD') {
        let nextX = currentX;
        let nextY = currentY;

        if (currentDir === 0) nextY--;
        if (currentDir === 90) nextX++;
        if (currentDir === 180) nextY++;
        if (currentDir === 270) nextX--;

        // Check Bounds
        if (nextX >= 0 && nextX < level.gridSize && nextY >= 0 && nextY < level.gridSize) {
           // Check Walls
           const isWall = level.walls.some(w => w.x === nextX && w.y === nextY);
           if (!isWall) {
             currentX = nextX;
             currentY = nextY;
           } else {
             // Hit wall visual feedback?
           }
        }
      }

      // Update State for Animation
      setPlayerPos({ x: currentX, y: currentY, dir: currentDir });
      
      // Check Win Condition immediately after move
      if (currentX === level.goal.x && currentY === level.goal.y) {
         await new Promise(r => setTimeout(r, 500)); // Allow animation to finish
         setGameStatus('success');
         setIsPlaying(false);
         return;
      }

      // Wait for animation step
      await new Promise(r => setTimeout(r, 800));
    }

    // End of code
    setIsPlaying(false);
    if (currentX === level.goal.x && currentY === level.goal.y) {
       setGameStatus('success');
    } else {
       setGameStatus('fail');
    }
  };

  const handleNextLevel = () => {
     onCompleteLevel(level.xpReward);
     if (currentLevelIdx < LEVELS.length - 1) {
        setCurrentLevelIdx(prev => prev + 1);
        setProgram([]);
     } else {
        // Game Over / Back
        onBack();
     }
  };

  const getRotationClass = (dir: number) => {
     if (dir === 0) return 'rotate-0';
     if (dir === 90) return 'rotate-90';
     if (dir === 180) return 'rotate-180';
     return '-rotate-90';
  }

  // Styles
  const bgClass = isDark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900';
  const panelClass = isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-xl';
  const gridBg = isDark ? 'bg-slate-900' : 'bg-slate-200';
  const cellClass = isDark ? 'border-slate-800 bg-slate-800/50' : 'border-slate-300 bg-white';

  return (
    <div className={`fixed inset-0 z-50 flex flex-col ${bgClass} font-nunito`}>
      {/* Header */}
      <div className={`p-4 border-b flex items-center justify-between ${isDark ? 'border-slate-800' : 'border-slate-200 bg-white'}`}>
         <div className="flex items-center gap-4">
            <Button variant="secondary" size="sm" onClick={onBack}>
               <ArrowLeft size={18} className="mr-2" /> Exit Lab
            </Button>
            <div>
               <h1 className="text-xl font-black flex items-center gap-2">
                 <Zap className="text-yellow-500 fill-current" /> 
                 Logic Lab <span className="text-slate-500 text-sm font-bold">Level {level.id}</span>
               </h1>
            </div>
         </div>
         <div className="flex items-center gap-2 bg-indigo-500/10 px-4 py-2 rounded-full border border-indigo-500/20 text-indigo-500 font-bold text-sm">
             <HelpCircle size={16} /> {level.tutorial}
         </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
         {/* LEFT: Game Area */}
         <div className={`flex-1 relative flex items-center justify-center p-8 overflow-hidden ${gridBg}`}>
             
             {/* The Grid */}
             <div 
               className="relative grid gap-1 p-1 rounded-xl shadow-2xl bg-slate-400/20 backdrop-blur-sm border-4 border-slate-500/30"
               style={{ 
                 gridTemplateColumns: `repeat(${level.gridSize}, minmax(0, 1fr))`,
                 width: 'min(90vw, 600px)',
                 aspectRatio: '1/1'
               }}
             >
                {gridCells.map((_, i) => {
                   const x = i % level.gridSize;
                   const y = Math.floor(i / level.gridSize);
                   const isWall = level.walls.some(w => w.x === x && w.y === y);
                   const isGoal = level.goal.x === x && level.goal.y === y;
                   
                   return (
                     <div key={i} className={`rounded-lg relative ${cellClass} ${isWall ? 'bg-slate-600 !border-slate-500 shadow-inner' : ''}`}>
                        {isGoal && (
                           <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                              <Star size={32} className="text-yellow-400 fill-current drop-shadow-lg" />
                           </div>
                        )}
                        {isWall && (
                           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-50 rounded-lg"></div>
                        )}
                     </div>
                   );
                })}

                {/* Player Character */}
                <div 
                  className={`absolute transition-all duration-700 ease-in-out z-20 flex items-center justify-center`}
                  style={{
                     width: `calc(100% / ${level.gridSize})`,
                     height: `calc(100% / ${level.gridSize})`,
                     left: `calc((100% / ${level.gridSize}) * ${playerPos.x})`,
                     top: `calc((100% / ${level.gridSize}) * ${playerPos.y})`
                  }}
                >
                   <div className={`w-3/4 h-3/4 bg-indigo-500 rounded-xl shadow-lg border-2 border-white/50 flex flex-col items-center justify-center transition-transform duration-700 ${getRotationClass(playerPos.dir)}`}>
                       {/* Robot Face */}
                       <div className="flex gap-1 mb-1">
                          <div className="w-2 h-2 bg-cyan-300 rounded-full animate-blink"></div>
                          <div className="w-2 h-2 bg-cyan-300 rounded-full animate-blink"></div>
                       </div>
                       <div className="w-6 h-1 bg-slate-800 rounded-full"></div>
                   </div>
                </div>

             </div>

             {/* Result Overlay */}
             {gameStatus === 'success' && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
                   <div className="bg-slate-800 p-8 rounded-3xl border-4 border-emerald-500 text-center shadow-2xl max-w-sm mx-4">
                      <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                         <CheckCircle size={40} className="text-white" />
                      </div>
                      <h2 className="text-3xl font-black text-white mb-2">Algorithm Verified!</h2>
                      <p className="text-slate-400 mb-6">You programmed the robot correctly!</p>
                      <Button onClick={handleNextLevel} size="lg" variant="success" className="w-full">
                         {currentLevelIdx < LEVELS.length - 1 ? 'Next Level' : 'Finish Lab'}
                      </Button>
                   </div>
                </div>
             )}

             {gameStatus === 'fail' && (
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-6 py-3 rounded-2xl shadow-xl backdrop-blur-md animate-bounce">
                   <p className="font-bold flex items-center gap-2">
                     <RotateCcw size={18} /> Incorrect path. Try debugging your code!
                   </p>
                </div>
             )}
         </div>

         {/* RIGHT: Coding Area */}
         <div className={`w-full lg:w-96 flex flex-col border-l ${panelClass}`}>
             
             {/* Toolbar */}
             <div className={`p-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                <h3 className="font-bold text-xs uppercase text-slate-500 mb-3 tracking-wider">Command Blocks</h3>
                <div className="grid grid-cols-3 gap-2">
                   <button 
                     onClick={() => addCommand('FORWARD')}
                     className="flex flex-col items-center justify-center p-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl shadow-md transition-transform active:scale-95"
                     title="Move Forward"
                   >
                      <ArrowUp size={20} />
                      <span className="text-[10px] font-bold mt-1">Move</span>
                   </button>
                   <button 
                     onClick={() => addCommand('LEFT')}
                     className="flex flex-col items-center justify-center p-3 bg-pink-500 hover:bg-pink-400 text-white rounded-xl shadow-md transition-transform active:scale-95"
                     title="Turn Left"
                   >
                      <RotateCcwIcon size={20} />
                      <span className="text-[10px] font-bold mt-1">Left</span>
                   </button>
                   <button 
                     onClick={() => addCommand('RIGHT')}
                     className="flex flex-col items-center justify-center p-3 bg-pink-500 hover:bg-pink-400 text-white rounded-xl shadow-md transition-transform active:scale-95"
                     title="Turn Right"
                   >
                      <RotateCw size={20} />
                      <span className="text-[10px] font-bold mt-1">Right</span>
                   </button>
                </div>
             </div>

             {/* Program Sequence */}
             <div className={`flex-1 p-4 overflow-y-auto ${isDark ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
                <div className="flex justify-between items-center mb-2">
                   <h3 className="font-bold text-xs uppercase text-slate-500 tracking-wider">Main Sequence</h3>
                   <span className={`text-xs font-bold ${program.length >= level.maxBlocks ? 'text-red-400' : 'text-slate-400'}`}>
                      {program.length} / {level.maxBlocks} Blocks
                   </span>
                </div>
                
                <div className="space-y-2 min-h-[200px] p-2 rounded-xl border-2 border-dashed border-slate-700/50">
                   {program.length === 0 && (
                      <div className="h-full flex items-center justify-center text-slate-500 text-sm italic py-10 opacity-50">
                         Start adding blocks...
                      </div>
                   )}
                   {program.map((cmd, idx) => (
                      <div 
                        key={cmd.id} 
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                           activeStep === idx 
                             ? 'bg-yellow-500 border-yellow-400 text-slate-900 scale-105 shadow-lg' 
                             : `bg-slate-800 border-slate-700 text-white ${!isDark && 'bg-white border-slate-300 text-slate-900'}`
                        }`}
                      >
                         <div className="bg-white/20 p-1.5 rounded-lg">{cmd.icon}</div>
                         <span className="font-bold text-sm flex-1">{cmd.label}</span>
                         {!isPlaying && (
                           <button onClick={() => removeCommand(idx)} className="text-slate-400 hover:text-red-400">
                              <Trash2 size={16} />
                           </button>
                         )}
                      </div>
                   ))}
                </div>
             </div>

             {/* Controls */}
             <div className={`p-4 border-t ${isDark ? 'border-slate-700' : 'border-slate-200 bg-white'}`}>
                <div className="flex gap-2">
                   <Button 
                     variant="primary" 
                     className="flex-1" 
                     onClick={runCode} 
                     disabled={isPlaying || program.length === 0}
                   >
                      {isPlaying ? 'Running...' : 'Run Program'} <Play size={18} className="ml-2 fill-current" />
                   </Button>
                   <Button 
                     variant="secondary" 
                     onClick={resetLevel} 
                     disabled={isPlaying}
                     title="Reset Level"
                   >
                      <RotateCcw size={18} />
                   </Button>
                </div>
             </div>
         </div>
      </div>
    </div>
  );
};
