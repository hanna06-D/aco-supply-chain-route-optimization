import React from 'react';
import { ACOConfig } from '../types';
import { Play, Square, Settings, RefreshCcw, LayoutGrid } from 'lucide-react';

interface Props {
  config: ACOConfig;
  setConfig: React.Dispatch<React.SetStateAction<ACOConfig>>;
  isRunning: boolean;
  onPlay: () => void;
  onStop: () => void;
  onReset: () => void;
  onPresetChange: (preset: 'small' | 'medium' | 'large') => void;
}

export function ControlPanel({ config, setConfig, isRunning, onPlay, onStop, onReset, onPresetChange }: Props) {
  
  const handleChange = (key: keyof ACOConfig, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <aside className="w-full lg:w-[320px] shrink-0 h-full border-r border-white/10 bg-[#050D1A]/90 backdrop-blur z-10 flex flex-col p-5 overflow-y-auto custom-scrollbar">
      <h2 className="text-xl font-bold font-sans tracking-wide text-white mb-6 flex items-center gap-2">
        <Settings className="w-5 h-5 text-amber" /> Configuration
      </h2>

      {/* Main Controls */}
      <div className="flex gap-2 mb-6">
        <button 
          onClick={isRunning ? onStop : onPlay}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold transition-all ${
            isRunning 
            ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
            : 'bg-amber/20 text-amber border border-amber/50 hover:bg-amber/30'
          }`}
        >
          {isRunning ? <><Square className="w-4 h-4" /> Stop</> : <><Play className="w-4 h-4 ml-1" /> Run</>}
        </button>
        <button 
          onClick={onReset}
          disabled={isRunning}
          className="px-4 py-2 bg-white/5 text-white rounded-lg border border-white/10 hover:bg-white/10 disabled:opacity-50 transition-all flex justify-center items-center"
          title="Reset Algorithm"
        >
          <RefreshCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-5 font-mono text-sm">
        {/* Sliders */}
        <SliderControl 
          label="Alpha (α) - Pheromone" 
          val={config.alpha} min={0} max={5} step={0.1}
          onChange={(v) => handleChange('alpha', v)}
          disabled={isRunning}
        />
        <SliderControl 
          label="Beta (β) - Heuristic" 
          val={config.beta} min={0} max={10} step={0.1}
          onChange={(v) => handleChange('beta', v)}
          disabled={isRunning}
        />
        <SliderControl 
          label="Evaporation (ρ)" 
          val={config.evaporationRate} min={0.01} max={0.99} step={0.01}
          onChange={(v) => handleChange('evaporationRate', v)}
          disabled={isRunning}
        />
        <SliderControl 
          label="Ant Population" 
          val={config.numAnts} min={5} max={200} step={1}
          onChange={(v) => handleChange('numAnts', v)}
          disabled={isRunning}
        />
        <SliderControl 
          label="Max Iterations" 
          val={config.numIterations} min={10} max={1000} step={10}
          onChange={(v) => handleChange('numIterations', v)}
          disabled={isRunning}
        />

        <div className="border-t border-white/10 pt-5 mt-2">
          <h3 className="text-white/70 font-semibold mb-3 flex items-center gap-2 tracking-wide font-sans text-lg">
            <LayoutGrid className="w-4 h-4 text-amber" /> Presets
          </h3>
          <div className="flex flex-col gap-2">
            {(['small', 'medium', 'large'] as const).map(p => (
              <button 
                key={p}
                onClick={() => onPresetChange(p)}
                disabled={isRunning}
                className="py-2.5 px-3 bg-white/5 border border-white/10 rounded hover:bg-white/10 text-white/80 text-left capitalize disabled:opacity-50 flex justify-between"
              >
                <span>{p} Network</span>
                <span className="text-xs text-white/30">{p === 'small' ? '10 nodes' : p === 'medium' ? '15 nodes' : '25 nodes'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

function SliderControl({ label, val, min, max, step, onChange, disabled }: {
  label: string; val: number; min: number; max: number; step: number; 
  onChange: (v: number) => void; disabled: boolean;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex justify-between mb-1 text-white/80">
        <label className="text-xs">{label}</label>
        <span className="text-xs font-bold text-amber">{val}</span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={val}
        onChange={e => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full accent-amber bg-white/10 rounded-lg appearance-none h-1.5 cursor-pointer disabled:opacity-50"
      />
    </div>
  );
}
