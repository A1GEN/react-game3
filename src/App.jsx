import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gamepad2, RefreshCw, Hexagon, Cpu, 
  Zap, Shield, Target, Rocket, 
  Brain, Boxes, Activity, Terminal, Volume2, VolumeX, Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';

const allIcons = [
  { icon: Hexagon, color: 'text-blue-400', label: 'HEX-NODE' },
  { icon: Cpu, color: 'text-rose-400', label: 'CORE-UNIT' },
  { icon: Zap, color: 'text-yellow-400', label: 'POWER-LINK' },
  { icon: Shield, color: 'text-emerald-400', label: 'SEC-PROTO' },
  { icon: Target, color: 'text-purple-400', label: 'AIM-SYNC' },
  { icon: Rocket, color: 'text-orange-400', label: 'BOOST-MOD' },
  { icon: Brain, color: 'text-pink-400', label: 'NEURAL-AI' },
  { icon: Boxes, color: 'text-cyan-400', label: 'DATA-BLOCK' },
  { icon: Activity, color: 'text-lime-400', label: 'PULSE-BIT' },
  { icon: Terminal, color: 'text-amber-400', label: 'CMD-ROOT' },
];

const levels = {
  easy: { rows: 2, cols: 4, time: 30 },
  normal: { rows: 4, cols: 4, time: 60 },
  hard: { rows: 6, cols: 4, time: 90 }
};

export default function App() {
  const [difficulty, setDifficulty] = useState('normal');
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('neural-memory-stats-v2');
    return saved ? JSON.parse(saved) : { wins: 0, bestMoves: '--' };
  });

  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [solved, setSolved] = useState([]);
  const [disabled, setDisabled] = useState(false);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(levels.normal.time);
  const [isActive, setIsActive] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [logs, setLogs] = useState([{ msg: 'System Online', type: 'sys' }]);
  const [combo, setCombo] = useState(0);
  
  const clickSnd = useRef(new Audio('/sounds/click.wav'));
  const winSnd = useRef(new Audio('/sounds/win.wav'));
  const logEndRef = useRef(null);

  const addLog = (msg, type = 'sys') => {
    const time = new Date().toLocaleTimeString('ru-RU', { hour12: false });
    setLogs(prev => [...prev, { msg: `[${time}] ${msg}`, type }].slice(-4));
  };

  const initGame = (lvl = difficulty) => {
    const config = levels[lvl];
    const numPairs = (config.rows * config.cols) / 2;
    const selectedIcons = allIcons.slice(0, numPairs);
    
    const duplicated = [...selectedIcons, ...selectedIcons]
      .sort(() => Math.random() - 0.5)
      .map((item, index) => ({ ...item, id: index }));
    
    setCards(duplicated);
    setSolved([]);
    setFlipped([]);
    setMoves(0);
    setCombo(0);
    setTimeLeft(config.time);
    setIsActive(true);
    addLog(`Matrix Init: ${lvl.toUpperCase()}`, 'sys');
  };

  // Таймер
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setDisabled(true);
      addLog('SYSTEM FAILURE: Timeout', 'error');
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  useEffect(() => { initGame(); }, []);
  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [logs]);
  useEffect(() => { localStorage.setItem('neural-memory-stats-v2', JSON.stringify(stats)); }, [stats]);

  useEffect(() => {
    if (flipped.length === 2) {
      setDisabled(true);
      const [first, second] = flipped;
      
      if (cards[first].icon === cards[second].icon) {
        const newCombo = combo + 1;
        setCombo(newCombo);
        setSolved(prev => {
          const newSolved = [...prev, first, second];
          const timeBonus = newCombo > 1 ? 5 : 2;
          setTimeLeft(t => t + timeBonus);
          addLog(`MATCH! Combo x${newCombo} (+${timeBonus}s)`, 'match');
          if (newSolved.length === cards.length) handleWin();
          return newSolved;
        });
        resetTurn();
      } else {
        setCombo(0);
        addLog('SYNC ERROR', 'error');
        setTimeout(() => resetTurn(), 800);
      }
      setMoves(m => m + 1);
    }
  }, [flipped]);

  const handleWin = () => {
    setIsActive(false);
    if (isSoundOn) winSnd.current.play().catch(() => {});
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    addLog('NEURAL SYNC COMPLETE', 'match');
    setStats(prev => ({
      wins: prev.wins + 1,
      bestMoves: prev.bestMoves === '--' ? moves + 1 : Math.min(prev.bestMoves, moves + 1)
    }));
  };

  const resetTurn = () => { setFlipped([]); setDisabled(false); };

  const handleClick = (id) => {
    if (!disabled && !flipped.includes(id) && !solved.includes(id) && isActive) {
      if (isSoundOn) {
        clickSnd.current.currentTime = 0;
        clickSnd.current.play().catch(() => {});
      }
      setFlipped([...flipped, id]);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col items-center p-4 font-mono select-none overflow-x-hidden">
      <div className="w-full max-w-md flex flex-col gap-4">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-slate-900/80 p-4 rounded-[2rem] border border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <Activity className="text-cyan-400 animate-pulse" size={18} />
            <span className="text-[10px] font-black tracking-widest uppercase">Node Models v3</span>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${timeLeft < 10 ? 'border-rose-500 text-rose-500 animate-bounce' : 'border-cyan-500/30 text-cyan-400'}`}>
            <Clock size={12} />
            <span className="text-xs font-bold">{timeLeft}s</span>
          </div>
        </div>

        {/* Difficulty Selector */}
        <div className="grid grid-cols-3 gap-2">
          {Object.keys(levels).map(lvl => (
            <button 
              key={lvl}
              onClick={() => { setDifficulty(lvl); initGame(lvl); }}
              className={`py-2 rounded-xl text-[8px] font-bold uppercase tracking-widest border transition-all ${difficulty === lvl ? 'bg-cyan-500 border-cyan-400 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-slate-900/40 border-white/5 text-slate-500'}`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Game Board (Stagger Animation) */}
        <div className={`grid gap-2 bg-slate-900/60 p-3 rounded-[2.5rem] border border-white/5`} style={{ gridTemplateColumns: `repeat(${levels[difficulty].cols}, 1fr)` }}>
          <AnimatePresence mode="popLayout">
            {cards.map((card, index) => {
              const isFlipped = flipped.includes(index) || solved.includes(index);
              const isError = flipped.length === 2 && flipped.includes(index) && !solved.includes(index);
              const Icon = card.icon;
              
              return (
                <motion.div 
                  key={`${difficulty}-${index}`}
                  layout
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1,
                    x: isError ? [0, -2, 2, -2, 2, 0] : 0 // Глитч при ошибке
                  }}
                  transition={{ delay: index * 0.03 }} // Эффект лесенки
                  onClick={() => handleClick(index)} 
                  className="aspect-square relative cursor-pointer"
                >
                  <motion.div
                    className="w-full h-full relative"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.4, type: "spring", stiffness: 260, damping: 20 }}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="absolute inset-0 bg-slate-800/40 rounded-xl border border-white/5 flex items-center justify-center backface-hidden">
                      <div className="w-1 h-1 bg-cyan-500 rounded-full" />
                    </div>
                    <div className={`absolute inset-0 rounded-xl flex items-center justify-center backface-hidden border-2 ${solved.includes(index) ? 'bg-cyan-500/20 border-cyan-400' : 'bg-slate-900 border-white/20'}`} style={{ transform: 'rotateY(180deg)' }}>
                      <Icon className={card.color} size={difficulty === 'hard' ? 20 : 24} />
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Terminal */}
        <div className="bg-black/90 border border-white/10 rounded-[1.5rem] p-4 h-24 flex flex-col shadow-2xl">
          <div className="flex items-center gap-2 mb-2 text-[7px] uppercase font-bold text-slate-600 border-b border-white/5 pb-1">
            <Terminal size={8}/> DATA_STREAM_V3.0 {combo > 1 && <span className="text-cyan-400 ml-auto">COMBO X{combo}</span>}
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden">
            {logs.map((l, i) => (
              <div key={i} className={`text-[8px] leading-tight ${l.type === 'error' ? 'text-rose-500' : l.type === 'match' ? 'text-cyan-400' : 'text-slate-500'}`}>
                {l.msg}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>

        <button onClick={() => initGame()} className="w-full bg-white text-black py-4 rounded-[1.5rem] font-black text-[9px] uppercase tracking-[0.4em] hover:bg-cyan-400 transition-all active:scale-95 flex items-center justify-center gap-3">
          <RefreshCw size={14} /> Re-Initialize
        </button>

      </div>
      <style>{`.backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }`}</style>
    </div>
  );
}