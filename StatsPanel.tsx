import { GlobalBest, Node } from '../types';
import { ConvergenceChart } from './ConvergenceChart';
import { Map, TrendingDown, Timer, Hash } from 'lucide-react';

interface Props {
  bestSolution: GlobalBest | null;
  history: { iteration: number; cost: number }[];
  currentIteration: number;
  maxIterations: number;
  timeElapsedMs: number;
  nodeMap: Map<string, Node>;
}

export function StatsPanel({ bestSolution, history, currentIteration, maxIterations, timeElapsedMs, nodeMap }: Props) {
  const formatTime = (ms: number) => {
    return (ms / 1000).toFixed(2) + 's';
  };

  const initialCost = history.length > 0 ? history[0].cost : 0;
  const currentCost = bestSolution?.cost || 0;
  const improvement = initialCost > 0 ? ((initialCost - currentCost) / initialCost) * 100 : 0;

  return (
    <aside className="w-full lg:w-[320px] shrink-0 h-full border-l border-white/10 bg-[#050D1A]/90 backdrop-blur z-10 flex flex-col p-5 overflow-y-auto custom-scrollbar">
      <h2 className="text-xl font-bold font-sans tracking-wide text-white mb-6 flex items-center gap-2">
        <Hash className="w-5 h-5 text-amber" /> Live Analytics
      </h2>

      <div className="space-y-4 font-mono text-sm">
        {/* Iteration Counter */}
        <div className="bg-white/5 p-4 rounded-lg border border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 left-0 h-1 bg-amber/50" style={{ width: `${(currentIteration / maxIterations) * 100}%` }} />
          <div className="flex justify-between items-center text-white/70 mb-1">
            <span>Iteration</span>
            <span className="text-xs">{Math.round((currentIteration / maxIterations) * 100)}%</span>
          </div>
          <div className="text-2xl text-white">
            {currentIteration} <span className="text-sm text-white/40">/ {maxIterations}</span>
          </div>
        </div>

        {/* Best Cost */}
        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
          <div className="flex justify-between items-center text-white/70 mb-1">
            <span className="flex items-center gap-1"><Map className="w-4 h-4" /> Best Cost</span>
          </div>
          <div className="text-2xl text-amber font-bold glow">
            {currentCost === Infinity ? '---' : currentCost.toFixed(2)}
          </div>
        </div>

        {/* Improvement & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 p-3 rounded-lg border border-white/10">
            <div className="text-white/50 text-xs mb-1 flex items-center gap-1"><TrendingDown className="w-3 h-3"/> Improved</div>
            <div className="text-green-400 text-lg">{improvement.toFixed(1)}%</div>
          </div>
          <div className="bg-white/5 p-3 rounded-lg border border-white/10">
            <div className="text-white/50 text-xs mb-1 flex items-center gap-1"><Timer className="w-3 h-3"/> Time</div>
            <div className="text-white text-lg">{formatTime(timeElapsedMs)}</div>
          </div>
        </div>

        {/* Chart */}
        <div className="pt-2">
          <ConvergenceChart data={history} />
        </div>

        {/* Route Details */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <h3 className="text-white/70 font-semibold mb-2">Optimal Route Discovered</h3>
          {bestSolution && bestSolution.route.length > 0 ? (
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-2">
              {bestSolution.route.map((nodeId, idx) => {
                const node = nodeMap.get(nodeId);
                return (
                  <div key={idx} className="flex flex-col">
                    <div className="flex items-center gap-2 bg-white/5 px-2 py-1.5 rounded border border-white/5">
                      <span className="w-5 text-center text-white/30 text-xs">{idx + 1}.</span>
                      <span className="truncate text-white text-xs">{node?.name || nodeId}</span>
                    </div>
                    {idx < bestSolution.route.length - 1 && (
                      <div className="w-px h-3 bg-white/10 ml-4 my-0.5"></div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-white/30 italic text-xs">Awaiting full tour...</div>
          )}
        </div>
      </div>
    </aside>
  );
}
