import { Node, Edge } from '../types';

export const calculateDistance = (n1: Node, n2: Node): number => {
  const dx = n1.x - n2.x;
  const dy = n1.y - n2.y;
  return Math.sqrt(dx * dx + dy * dy);
};

export const getEdgeId = (id1: string, id2: string): string => {
  // Always order lexicographically so edge(A,B) is same as edge(B,A)
  return [id1, id2].sort().join('-');
};

export const createEdgesFromNodes = (nodes: Node[]): Edge[] => {
  const edges: Edge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = calculateDistance(nodes[i], nodes[j]);
      edges.push({
        sourceId: nodes[i].id,
        targetId: nodes[j].id,
        distance: dist,
        pheromone: 1.0, // initial pheromone
      });
    }
  }
  return edges;
};

// Generates an initial pheromone level based on a greedy nearest neighbor tour
export const calculateInitialPheromone = (nodes: Node[], edges: Edge[]): number => {
  const edgeMap = new Map<string, Edge>();
  for (const e of edges) {
    edgeMap.set(getEdgeId(e.sourceId, e.targetId), e);
  }

  // Very simple Nearest Neighbor cost estimation
  let cost = 0;
  const unvisited = new Set(nodes.map(n => n.id));
  const start = nodes[0].id;
  unvisited.delete(start);
  let current = start;

  while(unvisited.size > 0) {
    let nearestNode = '';
    let shortestDist = Infinity;
    
    for (const u of unvisited) {
      const e = edgeMap.get(getEdgeId(current, u));
      if (e && e.distance < shortestDist) {
        shortestDist = e.distance;
        nearestNode = u;
      }
    }

    if (nearestNode) {
      cost += shortestDist;
      unvisited.delete(nearestNode);
      current = nearestNode;
    } else {
      break;
    }
  }
  
  // Return to start
  const lastE = edgeMap.get(getEdgeId(current, start));
  if (lastE) cost += lastE.distance;

  return nodes.length / cost;
};
