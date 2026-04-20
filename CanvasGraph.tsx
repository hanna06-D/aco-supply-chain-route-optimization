import { useEffect, useRef, useState } from 'react';
import { Node, Edge, GlobalBest } from '../types';

interface Props {
  nodes: Node[];
  edges: Edge[];
  pheromoneMatrix: Map<string, number> | null;
  bestRoute: GlobalBest | null;
  dimensions: { width: number; height: number };
}

// Colors for node types
const NODE_COLORS = {
  factory: '#EF4444',
  warehouse: '#3B82F6',
  distribution: '#8B5CF6',
  retailer: '#22C55E'
};

const getEdgeId = (id1: string, id2: string) => [id1, id2].sort().join('-');

export function CanvasGraph({ nodes, edges, pheromoneMatrix, bestRoute, dimensions }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Animation state for ants (visual only)
  const [ants, setAnts] = useState<{ x: number; y: number; progress: number; edgeId: string; speed: number; forward: boolean }[]>([]);

  useEffect(() => {
    // Generate some random ants moving around for visual flair when running
    // This is decoupled from actual algorithm progress to keep 60fps visually
    if (!pheromoneMatrix || pheromoneMatrix.size === 0) {
      setAnts([]);
      return;
    }
    
    // Spawn a few graphical ants on edges
    const newAnts = edges.slice(0, 15).map(e => ({
      x: 0, y: 0, 
      progress: Math.random(), 
      edgeId: getEdgeId(e.sourceId, e.targetId),
      speed: 0.002 + Math.random() * 0.003,
      forward: Math.random() > 0.5
    }));
    setAnts(newAnts);
  }, [edges, pheromoneMatrix]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Find max pheromone to normalize intensity mapping
      let maxPheromone = 0;
      if (pheromoneMatrix) {
        for (const val of pheromoneMatrix.values()) {
          if (val > maxPheromone) maxPheromone = val;
        }
      }

      // Draw all edges
      ctx.lineWidth = 1;
      
      edges.forEach(edge => {
        const source = nodes.find(n => n.id === edge.sourceId);
        const target = nodes.find(n => n.id === edge.targetId);
        
        if (!source || !target) return;

        const id = getEdgeId(source.id, target.id);
        const pheromone = pheromoneMatrix?.get(id) || 0;
        
        // Base edge style
        let strokeStyle = 'rgba(255, 255, 255, 0.05)';
        let lineWidth = 1;

        if (pheromoneMatrix && maxPheromone > 0) {
          // Normalize pheromone to [0, 1] range relative to max
          const intensity = Math.min(1, pheromone / maxPheromone);
          
          if (intensity > 0.05) {
             // Electric Amber: #F5A623 (rgb: 245, 166, 35)
             strokeStyle = `rgba(245, 166, 35, ${intensity * 0.8})`;
             lineWidth = 1 + (intensity * 4);
          }
        }

        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      });

      // Highlight best route
      if (bestRoute && bestRoute.route.length > 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        
        ctx.beginPath();
        for (let i = 0; i < bestRoute.route.length - 1; i++) {
          const n1 = nodes.find(n => n.id === bestRoute.route[i]);
          const n2 = nodes.find(n => n.id === bestRoute.route[i+1]);
          if (n1 && n2) {
             ctx.moveTo(n1.x, n1.y);
             ctx.lineTo(n2.x, n2.y);
          }
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw moving ants 
      if (ants.length > 0 && pheromoneMatrix) {
         ctx.fillStyle = '#F5A623';
         ants.forEach(ant => {
           const edge = edges.find(e => getEdgeId(e.sourceId, e.targetId) === ant.edgeId);
           if (!edge) return;
           
           const src = nodes.find(n => n.id === edge.sourceId);
           const tgt = nodes.find(n => n.id === edge.targetId);
           if (!src || !tgt) return;

           const start = ant.forward ? src : tgt;
           const end = ant.forward ? tgt : src;

           const activeX = start.x + (end.x - start.x) * ant.progress;
           const activeY = start.y + (end.y - start.y) * ant.progress;

           ctx.beginPath();
           ctx.arc(activeX, activeY, 3, 0, Math.PI * 2);
           ctx.fill();

           // update ant logic
           ant.progress += ant.speed;
           if (ant.progress > 1) {
             ant.progress = 0;
             // possibly pick a new random edge when done, biased to pheromone
             const newEdge = edges[Math.floor(Math.random() * edges.length)];
             ant.edgeId = getEdgeId(newEdge.sourceId, newEdge.targetId);
             ant.forward = Math.random() > 0.5;
           }
         });
      }

      // Draw nodes
      nodes.forEach(node => {
        ctx.fillStyle = NODE_COLORS[node.type];
        ctx.strokeStyle = '#050D1A';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, 8, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();

        // Node Label
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '600 11px JetBrains Mono';
        ctx.textAlign = 'center';
        ctx.fillText(node.name, node.x, node.y - 14);
      });

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [nodes, edges, pheromoneMatrix, bestRoute, dimensions, ants]);

  return (
    <div className="absolute inset-0 overflow-auto custom-scrollbar flex items-center justify-center p-4">
      <div 
        className="relative bg-black/20 rounded-lg border border-white/5 shadow-2xl overflow-hidden"
        style={{ width: dimensions.width, height: dimensions.height }}
      >
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#081225] to-[#030811]"
        />
      </div>
      
      {/* Absolute Legend */}
      <div className="absolute bottom-6 left-6 bg-[#050D1A]/80 backdrop-blur-md p-3 rounded-lg border border-white/10 flex flex-col gap-2 shadow-xl z-10 pointer-events-none text-xs font-mono">
        {Object.entries(NODE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="capitalize text-white/80">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
