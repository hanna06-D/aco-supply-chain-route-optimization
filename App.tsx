import { useState, useEffect, useRef, useMemo } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { StatsPanel } from './components/StatsPanel';
import { CanvasGraph } from './components/CanvasGraph';
import { ACOConfig, Node, Edge, GlobalBest } from './types';
import { AntColonyOptimizer } from './algorithm/aco';
import { createEdgesFromNodes } from './algorithm/utils';
import { defaultNodes, generateMediumNodes, generateLargeNodes } from './data/defaultScenario';

const DEFAULT_CONFIG: ACOConfig = {
  alpha: 1.0,
  beta: 2.0,
  evaporationRate: 0.1,
  pheromoneConstant: 100,
  numAnts: 30,
  numIterations: 200,
  startNodeId: null, // picked dynamically
};

function App() {
  const [nodes, setNodes] = useState<Node[]>(defaultNodes);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [config, setConfig] = useState<ACOConfig>(DEFAULT_CONFIG);
  
  const [isRunning, setIsRunning] = useState(false);
  const [iteration, setIteration] = useState(0);
  const [bestSolution, setBestSolution] = useState<GlobalBest | null>(null);
  const [history, setHistory] = useState<{ iteration: number; cost: number }[]>([]);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [pheromoneMatrix, setPheromoneMatrix] = useState<Map<string, number> | null>(null);

  const acoRef = useRef<AntColonyOptimizer | null>(null);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Initialize edges when nodes change
  useEffect(() => {
    setEdges(createEdgesFromNodes(nodes));
    handleReset();
  }, [nodes]);

  const handlePlay = () => {
    if (!acoRef.current) {
      acoRef.current = new AntColonyOptimizer(nodes, edges, config);
      startTimeRef.current = performance.now();
    } else {
      // Resume
      startTimeRef.current = performance.now() - timeElapsed;
    }
    setIsRunning(true);
  };

  const handleStop = () => {
    setIsRunning(false);
    if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
    }
  };

  const handleReset = () => {
    handleStop();
    acoRef.current = null;
    setIteration(0);
    setBestSolution(null);
    setHistory([]);
    setTimeElapsed(0);
    setPheromoneMatrix(null);
  };

  const loadPreset = (preset: 'small' | 'medium' | 'large') => {
    if (preset === 'small') setNodes([...defaultNodes]);
    if (preset === 'medium') setNodes(generateMediumNodes());
    if (preset === 'large') setNodes(generateLargeNodes());
    setConfig(DEFAULT_CONFIG);
  };

  // The ACO execution loop decoupled from React tree using requestAnimationFrame
  useEffect(() => {
    if (!isRunning || !acoRef.current) return;

    let framesToRun = 1;

    const tick = () => {
      const aco = acoRef.current!;
      
      // Run iteration(s)
      for (let i = 0; i < framesToRun; i++) {
         if (aco.currentIteration >= aco.config.numIterations) {
           setIsRunning(false);
           return;
         }
         aco.runIteration();
      }
      
      // Commit updates to React occasionally (every frame, or decimate if slow)
      setIteration(aco.currentIteration);
      setBestSolution(aco.globalBest);
      setPheromoneMatrix(new Map(aco.pheromoneMatrix));
      setTimeElapsed(performance.now() - startTimeRef.current);
      
      // Update history every N iterations for graph performance
      if (aco.currentIteration % 2 === 0 || aco.currentIteration === 1) {
          setHistory(prev => [...prev, { iteration: aco.currentIteration, cost: aco.globalBest.cost }]);
      }

      if (aco.currentIteration < aco.config.numIterations) {
         animationRef.current = requestAnimationFrame(tick);
      } else {
         setIsRunning(false);
      }
    };

    animationRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isRunning]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, Node>();
    nodes.forEach(n => map.set(n.id, n));
    return map;
  }, [nodes]);

  // Compute a bounding box for the canvas safely based on node extents
  const canvasDimensions = useMemo(() => {
     let maxX = 800, maxY = 600; // sensible defaults
     nodes.forEach(n => {
       if (n.x > maxX) maxX = n.x + 100;
       if (n.y > maxY) maxY = n.y + 100;
     });
     return { width: Math.max(800, maxX), height: Math.max(600, maxY) };
  }, [nodes]);

  return (
    <div className="w-screen h-screen flex flex-col bg-grid">
      {/* Header */}
      <header className="h-14 shrink-0 border-b border-white/10 flex items-center justify-between px-6 backdrop-blur-md bg-[#050D1A]/80 z-20 shadow-xl relative">
        <h1 className="text-2xl font-bold font-sans tracking-wider glow flex items-center gap-2">
          <span className="text-amber">AntRoute</span>
          <span className="text-white/40 font-light mx-2">|</span>
          <span className="text-white/70 text-lg font-normal">Supply Chain Optimization</span>
        </h1>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 relative">
        <ControlPanel 
          config={config} 
          setConfig={setConfig} 
          isRunning={isRunning} 
          onPlay={handlePlay} 
          onStop={handleStop}
          onReset={handleReset}
          onPresetChange={loadPreset}
        />

        <section className="flex-1 relative bg-transparent object-contain min-h-0">
          <CanvasGraph 
            nodes={nodes}
            edges={edges}
            pheromoneMatrix={pheromoneMatrix}
            bestRoute={bestSolution}
            dimensions={canvasDimensions}
          />
        </section>

        <StatsPanel 
          bestSolution={bestSolution}
          history={history}
          currentIteration={iteration}
          maxIterations={config.numIterations}
          timeElapsedMs={timeElapsed}
          nodeMap={nodeMap}
        />
      </main>
    </div>
  );
}

export default App;
