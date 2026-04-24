// utils/visualization.js

export class GraphVisualizer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.nodes = new vis.DataSet();
        this.edges = new vis.DataSet();
        this.network = null;
        this.graph = null;
    }
    
    /**
     * Initialize the network visualization
     */
    initialize(graph) {
        this.graph = graph;
        this.createNodeDataset();
        this.createEdgeDataset();
        
        const data = {
            nodes: this.nodes,
            edges: this.edges
        };
        
        const options = {
            nodes: {
                shape: 'dot',
                size: 20,
                font: {
                    size: 14,
                    face: 'Inter',
                    color: '#2c3e50'
                },
                borderWidth: 2,
                shadow: true
            },
            edges: {
                width: 2,
                smooth: {
                    type: 'continuous',
                    roundness: 0.5
                },
                font: {
                    size: 11,
                    face: 'Inter',
                    align: 'middle',
                    color: '#7f8c8d'
                },
                arrows: {
                    to: {
                        enabled: true,
                        scaleFactor: 0.5
                    }
                }
            },
            physics: {
                enabled: true,
                stabilization: {
                    iterations: 100
                },
                solver: 'forceAtlas2Based'
            },
            interaction: {
                hover: true,
                tooltipDelay: 100,
                navigationButtons: true,
                keyboard: true
            },
            layout: {
                improvedLayout: true
            }
        };
        
        this.network = new vis.Network(this.container, data, options);
        this.bindEvents();
    }
    
    /**
     * Create node dataset from graph
     */
    createNodeDataset() {
        const nodes = [];
        
        this.graph.getAllNodes().forEach(nodeId => {
            const metadata = this.graph.getNodeMetadata(nodeId);
            
            let color, shape, size;
            
            switch (metadata.type) {
                case 'warehouse':
                    color = '#3498db';
                    shape = 'box';
                    size = 25;
                    break;
                case 'store':
                    color = '#f39c12';
                    shape = 'dot';
                    size = 20;
                    break;
                default:
                    color = '#95a5a6';
                    shape = 'dot';
                    size = 15;
            }
            
            nodes.push({
                id: nodeId,
                label: metadata.label || nodeId,
                x: metadata.x,
                y: metadata.y,
                color: {
                    background: color,
                    border: '#ffffff'
                },
                shape: shape,
                size: size,
                title: this.createNodeTooltip(metadata)
            });
        });
        
        this.nodes.add(nodes);
    }
    
    /**
     * Create edge dataset from graph
     */
    createEdgeDataset(showWeights = true) {
        const edges = [];
        const addedEdges = new Set();
        
        this.graph.getAllNodes().forEach(nodeId => {
            const neighbors = this.graph.getNeighbors(nodeId);
            
            neighbors.forEach(neighbor => {
                const edgeKey = `${nodeId}-${neighbor.to}`;
                const reverseKey = `${neighbor.to}-${nodeId}`;
                
                // Avoid duplicate edges
                if (!addedEdges.has(edgeKey) && !addedEdges.has(reverseKey)) {
                    addedEdges.add(edgeKey);
                    
                    const edgeData = this.graph.getEdgeMetadata(nodeId, neighbor.to);
                    
                    let color, dashes;
                    
                    switch (edgeData.roadType) {
                        case 'highway':
                            color = '#2ecc71';
                            dashes = false;
                            break;
                        case 'main_road':
                            color = '#3498db';
                            dashes = false;
                            break;
                        case 'city':
                            color = '#e74c3c';
                            dashes = true;
                            break;
                        case 'rural':
                            color = '#f39c12';
                            dashes = false;
                            break;
                        case 'steep':
                            color = '#8e44ad';
                            dashes = true;
                            break;
                        default:
                            color = '#95a5a6';
                            dashes = false;
                    }
                    
                    edges.push({
                        from: nodeId,
                        to: neighbor.to,
                        label: showWeights ? `${edgeData.distance}km` : '',
                        color: {
                            color: color,
                            highlight: color,
                            opacity: 0.6
                        },
                        dashes: dashes,
                        width: 2,
                        title: this.createEdgeTooltip(edgeData),
                        smooth: true
                    });
                }
            });
        });
        
        this.edges.clear();
        this.edges.add(edges);
    }
    
    /**
     * Create tooltip for node
     */
    createNodeTooltip(metadata) {
        let tooltip = `<div style="padding: 10px;">`;
        tooltip += `<h4 style="margin: 0 0 8px 0; color: #2c3e50;">${metadata.label}</h4>`;
        tooltip += `<p style="margin: 4px 0;"><strong>Type:</strong> ${metadata.type}</p>`;
        
        if (metadata.capacity) {
            tooltip += `<p style="margin: 4px 0;"><strong>Capacity:</strong> ${metadata.capacity} units</p>`;
        }
        
        if (metadata.demand) {
            tooltip += `<p style="margin: 4px 0;"><strong>Demand:</strong> ${metadata.demand} units</p>`;
        }
        
        tooltip += `</div>`;
        return tooltip;
    }
    
    /**
     * Create tooltip for edge
     */
    createEdgeTooltip(edgeData) {
        let tooltip = `<div style="padding: 10px;">`;
        tooltip += `<h4 style="margin: 0 0 8px 0; color: #2c3e50;">Road Information</h4>`;
        tooltip += `<p style="margin: 4px 0;"><strong>Distance:</strong> ${edgeData.distance} km</p>`;
        tooltip += `<p style="margin: 4px 0;"><strong>Road Type:</strong> ${edgeData.roadType}</p>`;
        tooltip += `<p style="margin: 4px 0;"><strong>Speed Limit:</strong> ${edgeData.speedLimit} km/h</p>`;
        tooltip += `<p style="margin: 4px 0;"><strong>Emissions:</strong> ${edgeData.emissions.toFixed(2)} CO₂</p>`;
        tooltip += `</div>`;
        return tooltip;
    }
    
    /**
     * Highlight a specific path
     */
    highlightPath(path, color, width = 4) {
        // Reset all edges to default
        this.resetEdgeStyles();
        
        // Highlight path edges
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to = path[i + 1];
            
            this.edges.update({
                from: from,
                to: to,
                color: {
                    color: color,
                    highlight: color
                },
                width: width
            });
        }
    }
    
    /**
     * Reset all edge styles to default
     */
    resetEdgeStyles() {
        this.createEdgeDataset(true);
    }
    
    /**
     * Bind network events
     */
    bindEvents() {
        this.network.on('click', (params) => {
            if (params.nodes.length > 0) {
                const nodeId = params.nodes[0];
                console.log('Node clicked:', nodeId, this.graph.getNodeMetadata(nodeId));
            }
            
            if (params.edges.length > 0) {
                const edgeId = params.edges[0];
                console.log('Edge clicked:', edgeId);
            }
        });
    }
    
    /**
     * Zoom controls
     */
    zoomIn() {
        const scale = this.network.getScale();
        this.network.moveTo({
            scale: scale * 1.2
        });
    }
    
    zoomOut() {
        const scale = this.network.getScale();
        this.network.moveTo({
            scale: scale / 1.2
        });
    }
    
    fitView() {
        this.network.fit({
            animation: {
                duration: 1000,
                easingFunction: 'easeInOutQuad'
            }
        });
    }
    
    /**
     * Toggle edge weight labels
     */
    toggleEdgeWeights(show) {
        this.createEdgeDataset(show);
    }
    
    /**
     * Update graph statistics display
     */
    updateStats() {
        const stats = this.graph.getStats();
        document.getElementById('nodeCount').textContent = stats.nodes;
        document.getElementById('edgeCount').textContent = stats.edges;
    }
}