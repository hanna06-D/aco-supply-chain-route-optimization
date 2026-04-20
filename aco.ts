import { Node, Edge, ACOConfig, IterationResult, GlobalBest } from '../types';
import { getEdgeId, calculateInitialPheromone } from './utils';

export class AntColonyOptimizer {
  nodes: Node[];
  edges: Edge[];
  config: ACOConfig;
  
  pheromoneMatrix: Map<string, number>;
  edgeMap: Map<string, Edge>; // quick lookup
  
  globalBest: GlobalBest;
  currentIteration: number = 0;

  constructor(nodes: Node[], edges: Edge[], config: ACOConfig) {
    this.nodes = nodes;
    this.edges = JSON.parse(JSON.stringify(edges)); // deep copy so we don't mutate raw state
    this.config = config;
    
    this.pheromoneMatrix = new Map();
    this.edgeMap = new Map();
    this.globalBest = { cost: Infinity, route: [] };
    
    this.initialize();
  }

  initialize() {
    const initPheromone = calculateInitialPheromone(this.nodes, this.edges);
    
    for (const e of this.edges) {
      const id = getEdgeId(e.sourceId, e.targetId);
      this.edgeMap.set(id, e);
      // Default to initial estimation, or fallback if 0
      this.pheromoneMatrix.set(id, initPheromone > 0 && isFinite(initPheromone) ? initPheromone : 1.0);
    }
    this.currentIteration = 0;
    this.globalBest = { cost: Infinity, route: [] };
  }

  runIteration(): IterationResult {
    // 1. Ant Tours
    const antTours: { route: string[], cost: number }[] = [];
    
    for (let i = 0; i < this.config.numAnts; i++) {
        const tour = this.buildAntTour();
        antTours.push(tour);
        
        if (tour.cost < this.globalBest.cost) {
            this.globalBest = { cost: tour.cost, route: [...tour.route] };
        }
    }

    // 2. Evaporate Pheromones
    for (const [id, pheromone] of this.pheromoneMatrix.entries()) {
        this.pheromoneMatrix.set(id, pheromone * (1 - this.config.evaporationRate));
    }

    // 3. Deposit Pheromones
    for (const tour of antTours) {
        const depositAmount = this.config.pheromoneConstant / tour.cost;
        
        for (let j = 0; j < tour.route.length - 1; j++) {
            const edgeId = getEdgeId(tour.route[j], tour.route[j+1]);
            const currentPhe = this.pheromoneMatrix.get(edgeId) || 0;
            this.pheromoneMatrix.set(edgeId, currentPhe + depositAmount);
        }
    }

    // Return the result of THIS iteration
    this.currentIteration++;
    
    return {
        iteration: this.currentIteration,
        bestCost: this.globalBest.cost,
        bestRoute: this.globalBest.route
    };
  }

  buildAntTour(): { route: string[], cost: number } {
    let currentId = this.config.startNodeId;
    if (!currentId || !this.nodes.find(n => n.id === currentId)) {
       // Random start node if configured start is invalid
       currentId = this.nodes[Math.floor(Math.random() * this.nodes.length)].id;
    }
    
    const unvisited = new Set(this.nodes.map(n => n.id));
    const route: string[] = [];
    let tourCost = 0;
    
    unvisited.delete(currentId);
    route.push(currentId);
    
    const startNode = currentId;

    while (unvisited.size > 0) {
        const nextId = this.selectNextNode(currentId, unvisited);
        const edgeId = getEdgeId(currentId, nextId);
        const edge = this.edgeMap.get(edgeId);
        
        if (edge) tourCost += edge.distance;
        
        route.push(nextId);
        unvisited.delete(nextId);
        currentId = nextId;
    }

    // Return to start
    route.push(startNode);
    const returnEdgeId = getEdgeId(currentId, startNode);
    const returnEdge = this.edgeMap.get(returnEdgeId);
    if (returnEdge) tourCost += returnEdge.distance;

    return { route, cost: tourCost };
  }

  selectNextNode(currentId: string, unvisited: Set<string>): string {
    const probabilities: { id: string, prob: number }[] = [];
    let probSum = 0;

    for (const targetId of unvisited) {
        const edgeId = getEdgeId(currentId, targetId);
        const edge = this.edgeMap.get(edgeId);
        
        if (edge) {
            const tau = this.pheromoneMatrix.get(edgeId) || 0.0001; // pheromone
            const eta = 1 / (edge.distance + 0.0001); // heuristic
            
            const prob = Math.pow(tau, this.config.alpha) * Math.pow(eta, this.config.beta);
            probabilities.push({ id: targetId, prob });
            probSum += prob;
        }
    }

    if (probSum === 0) {
        // Fallback: pick any unvisited if sum is 0 (shouldn't happen on fully connected graph)
        return Array.from(unvisited)[0];
    }

    // Roulette wheel selection
    let rand = Math.random() * probSum;
    for (const p of probabilities) {
        rand -= p.prob;
        if (rand <= 0) return p.id;
    }

    return probabilities[probabilities.length - 1].id;
  }
}
