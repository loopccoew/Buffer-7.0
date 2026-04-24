// script.js - Main Application Entry Point
import { WeightedGraph } from './algorithms/graph.js';
import { dijkstra, reconstructPath } from './algorithms/dijkstra.js';
import { aStar } from './algorithms/astar.js';
import { bellmanFord } from './algorithms/bellmanFord.js';
import { createRoadNetwork, vehicleFactors } from './data/roadNetwork.js';
import { GraphVisualizer } from './utils/visualization.js';

class RouteOptimizerApp {
    constructor() {
        this.graph = null;
        this.visualizer = null;
        this.currentShortestPath = [];
        this.currentGreenestPath = [];
        this.waypointCount = 0;
        this.availableStores = [];
        
        this.init();
    }
    
    init() {
        // Create road network
        this.graph = createRoadNetwork();
        
        // Initialize visualizer
        this.visualizer = new GraphVisualizer('networkGraph');
        this.visualizer.initialize(this.graph);
        this.visualizer.updateStats();
        
        // Collect all stores for waypoint selection
        this.graph.getAllNodes().forEach(nodeId => {
            const metadata = this.graph.getNodeMetadata(nodeId);
            if (metadata.type === 'store' || metadata.type === 'junction') {
                this.availableStores.push({ id: nodeId, label: metadata.label });
            }
        });
        
        // Populate dropdowns
        this.populateNodeSelects();
        
        // Bind events
        this.bindEvents();
        
        // Initialize explanation panel
        this.initExplanationPanel();
    }
    
    populateNodeSelects() {
        const startSelect = document.getElementById('startNode');
        const endSelect = document.getElementById('endNode');
        
        // Clear existing options
        startSelect.innerHTML = '';
        endSelect.innerHTML = '';
        
        const warehouses = [];
        const stores = [];
        
        this.graph.getAllNodes().forEach(nodeId => {
            const metadata = this.graph.getNodeMetadata(nodeId);
            if (metadata.type === 'warehouse') {
                warehouses.push({ id: nodeId, label: metadata.label });
            } else if (metadata.type === 'store') {
                stores.push({ id: nodeId, label: metadata.label });
            }
        });
        
        // Populate start node select (warehouses only)
        warehouses.forEach(w => {
            const option = document.createElement('option');
            option.value = w.id;
            option.textContent = w.label;
            startSelect.appendChild(option);
        });
        
        // Populate end node select (stores only)
        stores.forEach(s => {
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = s.label;
            endSelect.appendChild(option);
        });
    }
    
    bindEvents() {
        // Calculate button
        document.getElementById('calculateBtn').addEventListener('click', () => {
            this.calculateRoutes();
        });
        
        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetRoutes();
        });
        
        // Add waypoint button
        document.getElementById('addWaypointBtn').addEventListener('click', () => {
            this.addWaypoint();
        });
        
        // Zoom controls
        document.getElementById('zoomIn').addEventListener('click', () => {
            this.visualizer.zoomIn();
        });
        
        document.getElementById('zoomOut').addEventListener('click', () => {
            this.visualizer.zoomOut();
        });
        
        document.getElementById('fitView').addEventListener('click', () => {
            this.visualizer.fitView();
        });
        
        // Toggle edge weights
        document.getElementById('showEdgeWeights').addEventListener('change', (e) => {
            this.visualizer.toggleEdgeWeights(e.target.checked);
        });
        
        // Algorithm selection change
        document.getElementById('algorithm').addEventListener('change', (e) => {
            this.updateAlgorithmInfo(e.target.value);
        });
    }
    
    addWaypoint() {
        this.waypointCount++;
        const container = document.getElementById('waypointsContainer');
        
        const waypointDiv = document.createElement('div');
        waypointDiv.className = 'waypoint-item';
        waypointDiv.id = `waypoint-${this.waypointCount}`;
        
        const numberSpan = document.createElement('span');
        numberSpan.className = 'waypoint-number';
        numberSpan.textContent = this.waypointCount;
        
        const select = document.createElement('select');
        select.className = 'waypoint-select';
        select.setAttribute('data-waypoint-id', this.waypointCount);
        
        // Add default option
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Select stop...';
        select.appendChild(defaultOption);
        
        // Add all available stores and junctions
        this.availableStores.forEach(store => {
            const option = document.createElement('option');
            option.value = store.id;
            option.textContent = store.label;
            select.appendChild(option);
        });
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'btn-remove-waypoint';
        removeBtn.innerHTML = '×';
        removeBtn.onclick = () => {
            container.removeChild(waypointDiv);
            this.reorderWaypoints();
        };
        
        waypointDiv.appendChild(numberSpan);
        waypointDiv.appendChild(select);
        waypointDiv.appendChild(removeBtn);
        
        container.appendChild(waypointDiv);
    }
    
    reorderWaypoints() {
        const waypoints = document.querySelectorAll('.waypoint-item');
        this.waypointCount = waypoints.length;
        
        waypoints.forEach((wp, index) => {
            const numberSpan = wp.querySelector('.waypoint-number');
            numberSpan.textContent = index + 1;
            wp.id = `waypoint-${index + 1}`;
        });
    }
    
    getWaypoints() {
        const waypoints = [];
        const selects = document.querySelectorAll('.waypoint-select');
        
        selects.forEach(select => {
            if (select.value) {
                waypoints.push(select.value);
            }
        });
        
        return waypoints;
    }
    
    calculateRoutes() {
        const startNode = document.getElementById('startNode').value;
        const endNode = document.getElementById('endNode').value;
        const algorithm = document.getElementById('algorithm').value;
        const vehicleType = document.getElementById('vehicleType').value;
        const routeType = document.querySelector('input[name="routeType"]:checked').value;
        const waypoints = this.getWaypoints();
        
        if (!startNode || !endNode) {
            alert('Please select start and end locations');
            return;
        }
        
        const vehicleFactor = vehicleFactors[vehicleType];
        
        // Build complete route including waypoints
        const fullRoute = [startNode, ...waypoints, endNode];
        
        // Performance measurement
        const startTime = performance.now();
        
        let shortestPath = [];
        let greenestPath = [];
        let shortestDistance = 0;
        let shortestEmissions = 0;
        let greenestDistance = 0;
        let greenestEmissions = 0;
        
        // Calculate path segment by segment
        for (let i = 0; i < fullRoute.length - 1; i++) {
            const segmentStart = fullRoute[i];
            const segmentEnd = fullRoute[i + 1];
            
            if (routeType === 'both' || routeType === 'shortest') {
                const distanceResult = this.findPath(
                    algorithm, 
                    segmentStart, 
                    segmentEnd, 
                    'distance', 
                    vehicleFactor
                );
                
                if (i === 0) {
                    shortestPath = distanceResult.path;
                } else {
                    // Avoid duplicating the connection node
                    shortestPath = [...shortestPath, ...distanceResult.path.slice(1)];
                }
                
                shortestDistance += distanceResult.distances.get(segmentEnd) || 0;
                
                // Calculate emissions for this path
                const emissions = this.calculatePathEmissions(distanceResult.path);
                shortestEmissions += emissions;
            }
            
            if (routeType === 'both' || routeType === 'greenest') {
                const emissionsResult = this.findPath(
                    algorithm, 
                    segmentStart, 
                    segmentEnd, 
                    'emissions', 
                    vehicleFactor
                );
                
                if (i === 0) {
                    greenestPath = emissionsResult.path;
                } else {
                    greenestPath = [...greenestPath, ...emissionsResult.path.slice(1)];
                }
                
                greenestEmissions += emissionsResult.distances.get(segmentEnd) || 0;
                
                // Calculate distance for this path
                const distance = this.calculatePathDistance(emissionsResult.path);
                greenestDistance += distance;
            }
        }
        
        const endTime = performance.now();
        const executionTime = (endTime - startTime).toFixed(2);
        
        // Store paths
        this.currentShortestPath = shortestPath;
        this.currentGreenestPath = greenestPath;
        
        // Update visualization based on route type
        this.visualizer.resetEdgeStyles();
        
        if (routeType === 'both') {
            this.visualizer.highlightPath(this.currentShortestPath, '#e74c3c', 4);
            // For greenest path, we'll use a different visualization method
            this.highlightGreenestPath(this.currentGreenestPath);
        } else if (routeType === 'shortest') {
            this.visualizer.highlightPath(this.currentShortestPath, '#e74c3c', 4);
        } else if (routeType === 'greenest') {
            this.visualizer.highlightPath(this.currentGreenestPath, '#2ecc71', 4);
        }
        
        // Update results panel
        this.updateResultsPanelWithWaypoints(
            {
                distance: shortestDistance.toFixed(2),
                emissions: shortestEmissions.toFixed(2),
                path: shortestPath
            },
            {
                distance: greenestDistance.toFixed(2),
                emissions: greenestEmissions.toFixed(2),
                path: greenestPath
            },
            algorithm,
            executionTime,
            routeType,
            waypoints.length
        );
        
        // Show results panel
        document.getElementById('resultsPanel').style.display = 'block';
    }
    
    highlightGreenestPath(path) {
        // Create a custom highlighting for greenest path
        // Since vis.js doesn't support multiple edge colors easily,
        // we'll use dashed green lines for the greenest path
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to = path[i + 1];
            
            // Check if this edge is also in shortest path
            const isShared = this.currentShortestPath.includes(from) && 
                            this.currentShortestPath.includes(to) &&
                            Math.abs(this.currentShortestPath.indexOf(from) - 
                                    this.currentShortestPath.indexOf(to)) === 1;
            
            if (!isShared) {
                this.visualizer.edges.update({
                    from: from,
                    to: to,
                    color: {
                        color: '#2ecc71',
                        highlight: '#27ae60'
                    },
                    width: 4,
                    dashes: [10, 5]  // Dashed pattern for greenest path
                });
            }
        }
    }
    
    findPath(algorithm, start, end, weightType, vehicleFactor) {
        let result;
        
        switch (algorithm) {
            case 'dijkstra':
                const dijkstraResult = dijkstra(this.graph, start, weightType, vehicleFactor);
                result = {
                    path: reconstructPath(dijkstraResult.previous, end),
                    distances: dijkstraResult.distances
                };
                break;
                
            case 'astar':
                const astarResult = aStar(this.graph, start, end, weightType, vehicleFactor);
                result = {
                    path: astarResult.path,
                    distances: new Map([[end, astarResult.cost]])
                };
                break;
                
            case 'bellmanford':
                const bfResult = bellmanFord(this.graph, start, weightType, vehicleFactor);
                result = {
                    path: reconstructPath(bfResult.previous, end),
                    distances: bfResult.distances
                };
                break;
                
            default:
                result = { path: [], distances: new Map() };
        }
        
        return result;
    }
    
    calculatePathEmissions(path) {
        let totalEmissions = 0;
        
        for (let i = 0; i < path.length - 1; i++) {
            const edgeData = this.graph.getEdgeMetadata(path[i], path[i + 1]);
            if (edgeData) {
                totalEmissions += edgeData.emissions;
            }
        }
        
        return totalEmissions;
    }
    
    calculatePathDistance(path) {
        let totalDistance = 0;
        
        for (let i = 0; i < path.length - 1; i++) {
            const edgeData = this.graph.getEdgeMetadata(path[i], path[i + 1]);
            if (edgeData) {
                totalDistance += edgeData.distance;
            }
        }
        
        return totalDistance;
    }
    
    updateResultsPanelWithWaypoints(shortest, greenest, algorithm, executionTime, routeType, waypointCount) {
        const formatPath = (path) => {
            if (!path || path.length === 0) return 'No path found';
            
            // Highlight waypoints in the path display
            return path.map(node => {
                const metadata = this.graph.getNodeMetadata(node);
                if (metadata.type === 'warehouse' || metadata.type === 'store') {
                    return `<strong>${metadata.label}</strong>`;
                }
                return metadata.label;
            }).join(' → ');
        };
        
        if (routeType === 'both' || routeType === 'shortest') {
            document.getElementById('shortestDistance').textContent = `${shortest.distance} km`;
            document.getElementById('shortestEmissions').textContent = `${shortest.emissions} kg CO₂`;
            document.getElementById('shortestPath').innerHTML = formatPath(shortest.path);
        }
        
        if (routeType === 'both' || routeType === 'greenest') {
            document.getElementById('greenestDistance').textContent = `${greenest.distance} km`;
            document.getElementById('greenestEmissions').textContent = `${greenest.emissions} kg CO₂`;
            document.getElementById('greenestPath').innerHTML = formatPath(greenest.path);
        }
        
        // Comparison (only if both routes calculated)
        if (routeType === 'both') {
            const carbonSaved = (parseFloat(shortest.emissions) - parseFloat(greenest.emissions)).toFixed(2);
            const distanceDiff = (parseFloat(greenest.distance) - parseFloat(shortest.distance)).toFixed(2);
            const percentGreener = ((carbonSaved / parseFloat(shortest.emissions)) * 100).toFixed(1);
            
            document.getElementById('carbonSaved').textContent = `${carbonSaved} kg CO₂ (${percentGreener}%)`;
            document.getElementById('distanceTradeoff').textContent = `+${distanceDiff} km`;
            
            // Color code based on trade-off efficiency
            const tradeoffRatio = carbonSaved / distanceDiff;
            const tradeoffElement = document.getElementById('distanceTradeoff');
            if (tradeoffRatio > 10) {
                tradeoffElement.style.color = '#2ecc71';
            } else if (tradeoffRatio > 5) {
                tradeoffElement.style.color = '#f39c12';
            } else {
                tradeoffElement.style.color = '#e74c3c';
            }
        }
        
        // Algorithm info
        const complexities = this.getAlgorithmComplexities(algorithm);
        document.getElementById('timeComplexity').textContent = complexities.time;
        document.getElementById('spaceComplexity').textContent = complexities.space;
        document.getElementById('executionTime').textContent = `${executionTime} ms`;
        
        // Add waypoint info if any
        if (waypointCount > 0) {
            const waypointInfo = document.createElement('div');
            waypointInfo.className = 'waypoint-info';
            waypointInfo.innerHTML = `<small>✓ Optimized route with ${waypointCount} intermediate stop(s)</small>`;
            
            const resultsPanel = document.getElementById('resultsPanel');
            const existingInfo = resultsPanel.querySelector('.waypoint-info');
            if (existingInfo) existingInfo.remove();
            
            resultsPanel.insertBefore(waypointInfo, resultsPanel.firstChild);
        }
    }
    
    getAlgorithmComplexities(algorithm) {
        const complexities = {
            'dijkstra': {
                time: 'O((V + E) log V)',
                space: 'O(V)'
            },
            'astar': {
                time: 'O((V + E) log V)',
                space: 'O(V)'
            },
            'bellmanford': {
                time: 'O(V × E)',
                space: 'O(V)'
            }
        };
        
        return complexities[algorithm] || { time: '-', space: '-' };
    }
    
    updateAlgorithmInfo(algorithm) {
        const complexities = this.getAlgorithmComplexities(algorithm);
        document.getElementById('timeComplexity').textContent = complexities.time;
        document.getElementById('spaceComplexity').textContent = complexities.space;
    }
    
    resetRoutes() {
        this.visualizer.resetEdgeStyles();
        this.currentShortestPath = [];
        this.currentGreenestPath = [];
        
        // Clear waypoints
        document.getElementById('waypointsContainer').innerHTML = '';
        this.waypointCount = 0;
        
        document.getElementById('resultsPanel').style.display = 'none';
    }
    
    initExplanationPanel() {
        const toggleBtn = document.getElementById('toggleExplanation');
        const content = document.getElementById('explanationContent');
        
        toggleBtn.addEventListener('click', () => {
            content.classList.toggle('collapsed');
            toggleBtn.classList.toggle('collapsed');
        });
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RouteOptimizerApp();
});

// class RouteOptimizerApp {
//     constructor() {
//         this.graph = null;
//         this.visualizer = null;
//         this.currentShortestPath = [];
//         this.currentGreenestPath = [];
        
//         this.init();
//     }
    
//     init() {
//         // Create road network
//         this.graph = createRoadNetwork();
        
//         // Initialize visualizer
//         this.visualizer = new GraphVisualizer('networkGraph');
//         this.visualizer.initialize(this.graph);
//         this.visualizer.updateStats();
        
//         // Populate dropdowns
//         this.populateNodeSelects();
        
//         // Bind events
//         this.bindEvents();
        
//         // Initialize explanation panel toggle
//         this.initExplanationPanel();
//     }
    
//     populateNodeSelects() {
//         const startSelect = document.getElementById('startNode');
//         const endSelect = document.getElementById('endNode');
        
//         const warehouses = [];
//         const stores = [];
        
//         this.graph.getAllNodes().forEach(nodeId => {
//             const metadata = this.graph.getNodeMetadata(nodeId);
//             if (metadata.type === 'warehouse') {
//                 warehouses.push({ id: nodeId, label: metadata.label });
//             } else if (metadata.type === 'store') {
//                 stores.push({ id: nodeId, label: metadata.label });
//             }
//         });
        
//         // Populate start node select (warehouses only)
//         warehouses.forEach(w => {
//             const option = document.createElement('option');
//             option.value = w.id;
//             option.textContent = w.label;
//             startSelect.appendChild(option);
//         });
        
//         // Populate end node select (stores only)
//         stores.forEach(s => {
//             const option = document.createElement('option');
//             option.value = s.id;
//             option.textContent = s.label;
//             endSelect.appendChild(option);
//         });
//     }
    
//     bindEvents() {
//         // Calculate button
//         document.getElementById('calculateBtn').addEventListener('click', () => {
//             this.calculateRoutes();
//         });
        
//         // Reset button
//         document.getElementById('resetBtn').addEventListener('click', () => {
//             this.resetRoutes();
//         });
        
//         // Zoom controls
//         document.getElementById('zoomIn').addEventListener('click', () => {
//             this.visualizer.zoomIn();
//         });
        
//         document.getElementById('zoomOut').addEventListener('click', () => {
//             this.visualizer.zoomOut();
//         });
        
//         document.getElementById('fitView').addEventListener('click', () => {
//             this.visualizer.fitView();
//         });
        
//         // Toggle edge weights
//         document.getElementById('showEdgeWeights').addEventListener('change', (e) => {
//             this.visualizer.toggleEdgeWeights(e.target.checked);
//         });
        
//         // Algorithm selection change
//         document.getElementById('algorithm').addEventListener('change', (e) => {
//             this.updateAlgorithmInfo(e.target.value);
//         });
//     }
    
//     calculateRoutes() {
//         const startNode = document.getElementById('startNode').value;
//         const endNode = document.getElementById('endNode').value;
//         const algorithm = document.getElementById('algorithm').value;
//         const vehicleType = document.getElementById('vehicleType').value;
        
//         if (!startNode || !endNode) {
//             alert('Please select start and end locations');
//             return;
//         }
        
//         const vehicleFactor = vehicleFactors[vehicleType];
        
//         // Performance measurement
//         const startTime = performance.now();
        
//         // Calculate shortest path (distance)
//         const distanceResult = this.findPath(
//             algorithm, 
//             startNode, 
//             endNode, 
//             'distance', 
//             vehicleFactor
//         );
        
//         // Calculate greenest path (emissions)
//         const emissionsResult = this.findPath(
//             algorithm, 
//             startNode, 
//             endNode, 
//             'emissions', 
//             vehicleFactor
//         );
        
//         const endTime = performance.now();
//         const executionTime = (endTime - startTime).toFixed(2);
        
//         // Store paths
//         this.currentShortestPath = distanceResult.path;
//         this.currentGreenestPath = emissionsResult.path;
        
//         // Calculate path metrics
//         const shortestMetrics = this.calculatePathMetrics(this.currentShortestPath);
//         const greenestMetrics = this.calculatePathMetrics(this.currentGreenestPath);
        
//         // Update visualization
//         this.visualizer.highlightPath(this.currentShortestPath, '#e74c3c', 4);
        
//         // Update results panel
//         this.updateResultsPanel(
//             shortestMetrics, 
//             greenestMetrics, 
//             algorithm, 
//             executionTime
//         );
        
//         // Show results panel
//         document.getElementById('resultsPanel').style.display = 'block';
//     }
    
//     findPath(algorithm, start, end, weightType, vehicleFactor) {
//         let result;
        
//         switch (algorithm) {
//             case 'dijkstra':
//                 const dijkstraResult = dijkstra(this.graph, start, weightType, vehicleFactor);
//                 result = {
//                     path: reconstructPath(dijkstraResult.previous, end),
//                     distances: dijkstraResult.distances
//                 };
//                 break;
                
//             case 'astar':
//                 const astarResult = aStar(this.graph, start, end, weightType, vehicleFactor);
//                 result = {
//                     path: astarResult.path,
//                     distances: new Map([[end, astarResult.cost]])
//                 };
//                 break;
                
//             case 'bellmanford':
//                 const bfResult = bellmanFord(this.graph, start, weightType, vehicleFactor);
//                 result = {
//                     path: reconstructPath(bfResult.previous, end),
//                     distances: bfResult.distances
//                 };
//                 break;
                
//             default:
//                 result = { path: [], distances: new Map() };
//         }
        
//         return result;
//     }
    
//     calculatePathMetrics(path) {
//         if (!path || path.length === 0) {
//             return { distance: 0, emissions: 0, pathString: 'No path found' };
//         }
        
//         let totalDistance = 0;
//         let totalEmissions = 0;
        
//         for (let i = 0; i < path.length - 1; i++) {
//             const edgeData = this.graph.getEdgeMetadata(path[i], path[i + 1]);
//             if (edgeData) {
//                 totalDistance += edgeData.distance;
//                 totalEmissions += edgeData.emissions;
//             }
//         }
        
//         return {
//             distance: totalDistance.toFixed(2),
//             emissions: totalEmissions.toFixed(2),
//             pathString: path.join(' → ')
//         };
//     }
    
//     updateResultsPanel(shortest, greenest, algorithm, executionTime) {
//         // Shortest path
//         document.getElementById('shortestDistance').textContent = `${shortest.distance} km`;
//         document.getElementById('shortestEmissions').textContent = `${shortest.emissions} kg CO₂`;
//         document.getElementById('shortestPath').textContent = shortest.pathString;
        
//         // Greenest path
//         document.getElementById('greenestDistance').textContent = `${greenest.distance} km`;
//         document.getElementById('greenestEmissions').textContent = `${greenest.emissions} kg CO₂`;
//         document.getElementById('greenestPath').textContent = greenest.pathString;
        
//         // Comparison
//         const carbonSaved = (shortest.emissions - greenest.emissions).toFixed(2);
//         const distanceDiff = (greenest.distance - shortest.distance).toFixed(2);
        
//         document.getElementById('carbonSaved').textContent = `${carbonSaved} kg CO₂`;
//         document.getElementById('distanceTradeoff').textContent = `+${distanceDiff} km`;
        
//         // Algorithm info
//         const complexities = this.getAlgorithmComplexities(algorithm);
//         document.getElementById('timeComplexity').textContent = complexities.time;
//         document.getElementById('spaceComplexity').textContent = complexities.space;
//         document.getElementById('executionTime').textContent = `${executionTime} ms`;
//     }
    
//     getAlgorithmComplexities(algorithm) {
//         const complexities = {
//             'dijkstra': {
//                 time: 'O((V + E) log V)',
//                 space: 'O(V)'
//             },
//             'astar': {
//                 time: 'O((V + E) log V)',
//                 space: 'O(V)'
//             },
//             'bellmanford': {
//                 time: 'O(V × E)',
//                 space: 'O(V)'
//             }
//         };
        
//         return complexities[algorithm] || { time: '-', space: '-' };
//     }
    
//     updateAlgorithmInfo(algorithm) {
//         const complexities = this.getAlgorithmComplexities(algorithm);
//         document.getElementById('timeComplexity').textContent = complexities.time;
//         document.getElementById('spaceComplexity').textContent = complexities.space;
//     }
    
//     resetRoutes() {
//         this.visualizer.resetEdgeStyles();
//         this.currentShortestPath = [];
//         this.currentGreenestPath = [];
//         document.getElementById('resultsPanel').style.display = 'none';
//     }
    
//     initExplanationPanel() {
//         const toggleBtn = document.getElementById('toggleExplanation');
//         const content = document.getElementById('explanationContent');
        
//         toggleBtn.addEventListener('click', () => {
//             content.classList.toggle('collapsed');
//             toggleBtn.classList.toggle('collapsed');
//         });
//     }
// }

// // Initialize application when DOM is loaded
// document.addEventListener('DOMContentLoaded', () => {
//     new RouteOptimizerApp();
// });