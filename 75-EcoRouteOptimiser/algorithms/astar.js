// algorithms/astar.js
import { MinPriorityQueue } from './graph.js';

/**
 * A* Search Algorithm Implementation
 * Uses heuristic function for optimized pathfinding
 * f(n) = g(n) + h(n)
 */
export function aStar(graph, startNode, endNode, weightType = 'distance', vehicleFactor = 1.0) {
    const openSet = new MinPriorityQueue();
    const cameFrom = new Map();
    const gScore = new Map();
    const fScore = new Map();
    
    // Initialize scores
    graph.getAllNodes().forEach(node => {
        gScore.set(node, Infinity);
        fScore.set(node, Infinity);
    });
    
    gScore.set(startNode, 0);
    fScore.set(startNode, heuristic(graph, startNode, endNode));
    openSet.insert(startNode, fScore.get(startNode));
    
    while (!openSet.isEmpty()) {
        const current = openSet.extractMin();
        const currentNode = current.nodeId;
        
        // Goal reached
        if (currentNode === endNode) {
            return {
                path: reconstructPathAStar(cameFrom, currentNode),
                cost: gScore.get(currentNode)
            };
        }
        
        const neighbors = graph.getNeighbors(currentNode);
        
        for (const neighbor of neighbors) {
            const neighborNode = neighbor.to;
            const edgeWeight = graph.getEdgeWeight(neighbor, weightType, vehicleFactor);
            const tentativeGScore = gScore.get(currentNode) + edgeWeight;
            
            if (tentativeGScore < gScore.get(neighborNode)) {
                cameFrom.set(neighborNode, currentNode);
                gScore.set(neighborNode, tentativeGScore);
                const h = heuristic(graph, neighborNode, endNode);
                fScore.set(neighborNode, tentativeGScore + h);
                openSet.insert(neighborNode, fScore.get(neighborNode));
            }
        }
    }
    
    return { path: [], cost: Infinity };
}

/**
 * Heuristic function: Euclidean distance between nodes
 */
function heuristic(graph, nodeA, nodeB) {
    const metaA = graph.getNodeMetadata(nodeA);
    const metaB = graph.getNodeMetadata(nodeB);
    
    if (metaA && metaB) {
        const dx = metaA.x - metaB.x;
        const dy = metaA.y - metaB.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    return 0;
}

function reconstructPathAStar(cameFrom, current) {
    const path = [current];
    while (cameFrom.has(current)) {
        current = cameFrom.get(current);
        path.unshift(current);
    }
    return path;
}