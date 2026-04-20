import { Node } from '../types';

export const defaultNodes: Node[] = [
  { id: 'F1', name: 'Mumbai Factory', type: 'factory', x: 150, y: 300 },
  { id: 'F2', name: 'Chennai Factory', type: 'factory', x: 400, y: 500 },
  { id: 'W1', name: 'Delhi Warehouse', type: 'warehouse', x: 300, y: 100 },
  { id: 'W2', name: 'Kolkata Warehouse', type: 'warehouse', x: 650, y: 200 },
  { id: 'D1', name: 'Pune Dist. Center', type: 'distribution', x: 200, y: 450 },
  { id: 'D2', name: 'Hyderabad Dist. Center', type: 'distribution', x: 450, y: 350 },
  { id: 'R1', name: 'Jaipur Retailer', type: 'retailer', x: 250, y: 200 },
  { id: 'R2', name: 'Bengaluru Retailer', type: 'retailer', x: 380, y: 600 },
  { id: 'R3', name: 'Ahmedabad Retailer', type: 'retailer', x: 100, y: 180 },
  { id: 'R4', name: 'Surat Retailer', type: 'retailer', x: 120, y: 380 },
];

export const generateMediumNodes = (): Node[] => [
  ...defaultNodes,
  { id: 'F3', name: 'Noida Factory', type: 'factory', x: 350, y: 80 },
  { id: 'W3', name: 'Nagpur Warehouse', type: 'warehouse', x: 320, y: 300 },
  { id: 'D3', name: 'Indore Dist.', type: 'distribution', x: 200, y: 280 },
  { id: 'R5', name: 'Bhopal Retailer', type: 'retailer', x: 250, y: 310 },
  { id: 'R6', name: 'Lucknow Retailer', type: 'retailer', x: 450, y: 150 },
];

export const generateLargeNodes = (): Node[] => {
  const nodes = [...generateMediumNodes()];
  const types: Array<'factory'|'warehouse'|'distribution'|'retailer'> = ['factory', 'warehouse', 'distribution', 'retailer'];
  
  // adding 10 more random nodes
  for(let i=0; i<10; i++) {
    nodes.push({
       id: `X${i}`,
       name: `Node ${i+15}`,
       type: types[Math.floor(Math.random() * types.length)],
       x: 50 + Math.random() * 650,
       y: 50 + Math.random() * 500,
    });
  }
  return nodes;
};
