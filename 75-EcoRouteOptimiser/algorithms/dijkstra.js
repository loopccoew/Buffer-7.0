// algorithms/dijkstra.js
import { MinPriorityQueue } from './graph.js';

/**
 * Dijkstra's Algorithm Implementation
 * Time Complexity: O((V + E) log V) with binary heap
 * Space Complexity: O(V)
 */
export function dijkstra(graph, startNode, weightType = 'distance', vehicleFactor = 1.0) {
    // Initialize distances with Infinity
    const distances = new Map();
    const previous = new Map();
    const visited = new Set();
    
    // Initialize priority queue
    const pq = new MinPriorityQueue();
    
    // Set distance to start node as 0
    graph.getAllNodes().forEach(node => {
        distances.set(node, Infinity);
        previous.set(node, null);
    });
    
    distances.set(startNode, 0);
    pq.insert(startNode, 0);
    
    while (!pq.isEmpty()) {
        const current = pq.extractMin();
        const currentNode = current.nodeId;
        
        // Skip if already visited
        if (visited.has(currentNode)) continue;
        visited.add(currentNode);
        
        // If we've reached an unreachable node, break
        if (distances.get(currentNode) === Infinity) break;
        
        // Explore neighbors
        const neighbors = graph.getNeighbors(currentNode);
        
        for (const neighbor of neighbors) {
            const neighborNode = neighbor.to;
            
            if (visited.has(neighborNode)) continue;
            
            // Get edge weight based on type (distance or emissions)
            const edgeWeight = graph.getEdgeWeight(neighbor, weightType, vehicleFactor);
            const newDistance = distances.get(currentNode) + edgeWeight;
            
            // If we found a shorter path, update
            if (newDistance < distances.get(neighborNode)) {
                distances.set(neighborNode, newDistance);
                previous.set(neighborNode, currentNode);
                pq.insert(neighborNode, newDistance);
            }
        }
    }
    
    return { distances, previous };
}

/**
 * Reconstruct path from start to end
 */
export function reconstructPath(previous, endNode) {
    const path = [];
    let current = endNode;
    
    while (current !== null) {
        path.unshift(current);
        current = previous.get(current);
    }
    
    return path;
}