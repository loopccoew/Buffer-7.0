// algorithms/graph.js
export class WeightedGraph {
    constructor() {
        // Adjacency List: Map<nodeId, Array<Edge>>
        this.adjacencyList = new Map();
        
        // Node Metadata: Map<nodeId, NodeMetadata>
        this.nodeMetadata = new Map();
        
        // Edge Metadata: Map<edgeKey, EdgeMetadata>
        this.edgeMetadata = new Map();
    }

    /**
     * Add a node to the graph
     * Time Complexity: O(1)
     */
    addNode(nodeId, metadata = {}) {
        if (!this.adjacencyList.has(nodeId)) {
            this.adjacencyList.set(nodeId, []);
            this.nodeMetadata.set(nodeId, {
                id: nodeId,
                type: metadata.type || 'junction',
                x: metadata.x || 0,
                y: metadata.y || 0,
                label: metadata.label || nodeId,
                ...metadata
            });
        }
    }

    /**
     * Add a weighted edge between two nodes
     * Time Complexity: O(1)
     */
    addEdge(fromNode, toNode, weightData) {
        if (!this.adjacencyList.has(fromNode) || !this.adjacencyList.has(toNode)) {
            throw new Error('Both nodes must exist in the graph');
        }

        const edgeKey = `${fromNode}-${toNode}`;
        const edgeData = {
            from: fromNode,
            to: toNode,
            distance: weightData.distance,
            roadType: weightData.roadType || 'city',
            speedLimit: weightData.speedLimit || 50,
            emissions: weightData.emissions || this.calculateEmissions(weightData.distance, weightData.roadType),
            ...weightData
        };

        // Add to adjacency list (undirected graph - add both directions)
        this.adjacencyList.get(fromNode).push({
            to: toNode,
            weight: edgeData
        });
        
        this.adjacencyList.get(toNode).push({
            to: fromNode,
            weight: edgeData
        });

        this.edgeMetadata.set(edgeKey, edgeData);
        this.edgeMetadata.set(`${toNode}-${fromNode}`, edgeData);
    }

    /**
     * Calculate emissions based on distance and road type
     * Formula: Emissions = Distance × RoadTypeMultiplier
     */
    calculateEmissions(distance, roadType) {
        const roadMultipliers = {
            'highway': 0.7,    // Efficient, constant speed
            'main_road': 1.0,  // Standard
            'city': 1.5,       // Stop-and-go traffic
            'rural': 0.9,      // Less traffic
            'steep': 2.0       // More fuel consumption
        };
        
        return distance * (roadMultipliers[roadType] || 1.0);
    }

    /**
     * Get neighbors of a node
     * Time Complexity: O(1)
     */
    getNeighbors(nodeId) {
        return this.adjacencyList.get(nodeId) || [];
    }

    /**
     * Get edge weight based on weight type
     */
    getEdgeWeight(edge, weightType, vehicleFactor = 1.0) {
        if (weightType === 'distance') {
            return edge.weight.distance;
        } else if (weightType === 'emissions') {
            return edge.weight.emissions * vehicleFactor;
        }
        return edge.weight.distance;
    }

    /**
     * Get all nodes
     */
    getAllNodes() {
        return Array.from(this.adjacencyList.keys());
    }

    /**
     * Get node metadata
     */
    getNodeMetadata(nodeId) {
        return this.nodeMetadata.get(nodeId);
    }

    /**
     * Get edge metadata
     */
    getEdgeMetadata(fromNode, toNode) {
        return this.edgeMetadata.get(`${fromNode}-${toNode}`);
    }

    /**
     * Get graph statistics
     */
    getStats() {
        const nodes = this.getAllNodes().length;
        const edges = this.edgeMetadata.size / 2; // Divide by 2 for undirected graph
        return { nodes, edges };
    }

    /**
     * Serialize graph to JSON
     */
    toJSON() {
        return {
            nodes: Array.from(this.nodeMetadata.entries()),
            edges: Array.from(this.edgeMetadata.entries())
        };
    }
}

/**
 * Min-Priority Queue Implementation using Binary Heap
 * Time Complexity: O(log n) for insert and extract
 */
export class MinPriorityQueue {
    constructor() {
        this.heap = [];
        this.positionMap = new Map(); // Maps nodeId to index in heap
    }

    /**
     * Insert or update a node's priority
     */
    insert(nodeId, priority) {
        if (this.positionMap.has(nodeId)) {
            this.decreaseKey(nodeId, priority);
        } else {
            this.heap.push({ nodeId, priority });
            this.positionMap.set(nodeId, this.heap.length - 1);
            this.bubbleUp(this.heap.length - 1);
        }
    }

    /**
     * Extract minimum priority node
     */
    extractMin() {
        if (this.heap.length === 0) return null;
        
        const min = this.heap[0];
        const last = this.heap.pop();
        
        if (this.heap.length > 0) {
            this.heap[0] = last;
            this.positionMap.set(last.nodeId, 0);
            this.bubbleDown(0);
        }
        
        this.positionMap.delete(min.nodeId);
        return min;
    }

    /**
     * Decrease key of a node
     */
    decreaseKey(nodeId, newPriority) {
        const index = this.positionMap.get(nodeId);
        if (index !== undefined) {
            const oldPriority = this.heap[index].priority;
            if (newPriority < oldPriority) {
                this.heap[index].priority = newPriority;
                this.bubbleUp(index);
            }
        }
    }

    /**
     * Bubble up to maintain heap property
     */
    bubbleUp(index) {
        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            if (this.heap[parentIndex].priority > this.heap[index].priority) {
                this.swap(parentIndex, index);
                index = parentIndex;
            } else {
                break;
            }
        }
    }

    /**
     * Bubble down to maintain heap property
     */
    bubbleDown(index) {
        while (true) {
            let smallest = index;
            const leftChild = 2 * index + 1;
            const rightChild = 2 * index + 2;
            
            if (leftChild < this.heap.length && 
                this.heap[leftChild].priority < this.heap[smallest].priority) {
                smallest = leftChild;
            }
            
            if (rightChild < this.heap.length && 
                this.heap[rightChild].priority < this.heap[smallest].priority) {
                smallest = rightChild;
            }
            
            if (smallest !== index) {
                this.swap(index, smallest);
                index = smallest;
            } else {
                break;
            }
        }
    }

    /**
     * Swap two elements in heap
     */
    swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
        
        this.positionMap.set(this.heap[i].nodeId, i);
        this.positionMap.set(this.heap[j].nodeId, j);
    }

    /**
     * Check if queue is empty
     */
    isEmpty() {
        return this.heap.length === 0;
    }

    /**
     * Get size of queue
     */
    size() {
        return this.heap.length;
    }
}