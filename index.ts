export type NodeType = 'factory' | 'warehouse' | 'distribution' | 'retailer';

export interface Node {
  id: string;
  name: string;
  type: NodeType;
  x: number;
  y: number;
}

export interface Edge {
  sourceId: string;
  targetId: string;
  distance: number;
  pheromone: number;
}

export interface Graph {
  nodes: Node[];
  edges: Edge[];
}

export interface ACOConfig {
  alpha: number;
  beta: number;
  evaporationRate: number;
  pheromoneConstant: number;
  numAnts: number;
  numIterations: number;
  startNodeId: string | null;
}

export interface IterationResult {
  iteration: number;
  bestCost: number;
  bestRoute: string[];
}

export interface GlobalBest {
  cost: number;
  route: string[];
}
