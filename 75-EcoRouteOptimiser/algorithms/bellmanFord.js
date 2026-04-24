// algorithms/bellmanFord.js

/**
 * Bellman-Ford Algorithm Implementation
 * Time Complexity: O(V * E)
 * Space Complexity: O(V)
 * Can handle negative edge weights
 */
export function bellmanFord(graph, startNode, weightType = 'distance', vehicleFactor = 1.0) {
    const distances = new Map();
    const previous = new Map();
    
    // Step 1: Initialize distances
    graph.getAllNodes().forEach(node => {
        distances.set(node, Infinity);
        previous.set(node, null);
    });
    
    distances.set(startNode, 0);
    
    const nodes = graph.getAllNodes();
    const V = nodes.length;
    
    // Step 2: Relax edges |V| - 1 times
    for (let i = 0; i < V - 1; i++) {
        let updated = false;
        
        for (const node of nodes) {
            const neighbors = graph.getNeighbors(node);
            
            for (const neighbor of neighbors) {
                const neighborNode = neighbor.to;
                const edgeWeight = graph.getEdgeWeight(neighbor, weightType, vehicleFactor);
                
                if (distances.get(node) !== Infinity) {
                    const newDistance = distances.get(node) + edgeWeight;
                    
                    if (newDistance < distances.get(neighborNode)) {
                        distances.set(neighborNode, newDistance);
                        previous.set(neighborNode, node);
                        updated = true;
                    }
                }
            }
        }
        
        // Early termination if no updates
        if (!updated) break;
    }
    
    // Step 3: Check for negative weight cycles
    for (const node of nodes) {
        const neighbors = graph.getNeighbors(node);
        
        for (const neighbor of neighbors) {
            const neighborNode = neighbor.to;
            const edgeWeight = graph.getEdgeWeight(neighbor, weightType, vehicleFactor);
            
            if (distances.get(node) !== Infinity &&
                distances.get(node) + edgeWeight < distances.get(neighborNode)) {
                console.warn('Graph contains negative weight cycle!');
                return { distances, previous, hasNegativeCycle: true };
            }
        }
    }
    
    return { distances, previous, hasNegativeCycle: false };
}