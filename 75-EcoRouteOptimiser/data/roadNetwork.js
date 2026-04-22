
// data/roadNetwork.js
import { WeightedGraph } from '../algorithms/graph.js';

/**
 * Create sample road network for logistics optimization
 * WITH VARIED EMISSIONS that are INDEPENDENT of distance
 */
export function createRoadNetwork() {
    const graph = new WeightedGraph();
    
    // Add warehouses (supply points)
    graph.addNode('Warehouse_A', {
        type: 'warehouse',
        x: 100,
        y: 100,
        label: 'Main Warehouse',
        capacity: 5000
    });
    
    graph.addNode('Warehouse_B', {
        type: 'warehouse',
        x: 300,
        y: 50,
        label: 'North Warehouse',
        capacity: 3000
    });
    
    graph.addNode('Warehouse_C', {
        type: 'warehouse',
        x: 450,
        y: 250,
        label: 'East Warehouse',
        capacity: 4000
    });
    
    // Add stores (demand points)
    graph.addNode('Store_1', {
        type: 'store',
        x: 200,
        y: 300,
        label: 'Downtown Store',
        demand: 1000
    });
    
    graph.addNode('Store_2', {
        type: 'store',
        x: 400,
        y: 150,
        label: 'Suburb Store',
        demand: 800
    });
    
    graph.addNode('Store_3', {
        type: 'store',
        x: 500,
        y: 350,
        label: 'Mall Store',
        demand: 1500
    });
    
    graph.addNode('Store_4', {
        type: 'store',
        x: 150,
        y: 450,
        label: 'Plaza Store',
        demand: 600
    });
    
    // Add junctions (intersection points)
    graph.addNode('Junction_1', {
        type: 'junction',
        x: 250,
        y: 150,
        label: 'Central Junction'
    });
    
    graph.addNode('Junction_2', {
        type: 'junction',
        x: 350,
        y: 300,
        label: 'East Junction'
    });
    
    graph.addNode('Junction_3', {
        type: 'junction',
        x: 300,
        y: 400,
        label: 'South Junction'
    });
    
    graph.addNode('Junction_4', {
        type: 'junction',
        x: 150,
        y: 250,
        label: 'West Junction'
    });
    
    graph.addNode('Junction_5', {
        type: 'junction',
        x: 420,
        y: 100,
        label: 'North-East Junction'
    });
    
    // =============================================
    // KEY CHANGE: Explicitly set DIFFERENT emissions for same distance
    // =============================================
    
    // Highway connections (LOW emissions but LONGER distance in some cases)
    graph.addEdge('Warehouse_A', 'Junction_1', {
        distance: 180,
        emissions: 90,  // Low emissions due to highway
        roadType: 'highway',
        speedLimit: 80
    });
    
    graph.addEdge('Warehouse_B', 'Junction_1', {
        distance: 120,
        emissions: 60,
        roadType: 'highway',
        speedLimit: 80
    });
    
    graph.addEdge('Junction_1', 'Warehouse_C', {
        distance: 250,
        emissions: 125,
        roadType: 'highway',
        speedLimit: 80
    });
    
    graph.addEdge('Warehouse_C', 'Junction_5', {
        distance: 80,
        emissions: 40,
        roadType: 'highway',
        speedLimit: 80
    });
    
    // Main roads (MODERATE emissions)
    graph.addEdge('Junction_1', 'Store_2', {
        distance: 150,
        emissions: 225,  // Higher emissions per km due to traffic lights
        roadType: 'main_road',
        speedLimit: 60
    });
    
    graph.addEdge('Warehouse_C', 'Store_3', {
        distance: 120,
        emissions: 180,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    graph.addEdge('Junction_1', 'Junction_2', {
        distance: 180,
        emissions: 270,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    graph.addEdge('Junction_5', 'Store_2', {
        distance: 90,
        emissions: 135,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    graph.addEdge('Junction_4', 'Junction_1', {
        distance: 130,
        emissions: 195,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    // City roads (HIGH emissions due to congestion - creates the difference!)
    graph.addEdge('Junction_2', 'Store_1', {
        distance: 100,
        emissions: 350,  // Very high emissions due to city traffic!
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Warehouse_A', 'Store_1', {
        distance: 220,
        emissions: 770,  // Extremely high - direct but polluted route
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Junction_2', 'Junction_3', {
        distance: 130,
        emissions: 455,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Junction_3', 'Store_4', {
        distance: 160,
        emissions: 560,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Store_1', 'Store_4', {
        distance: 170,
        emissions: 595,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Warehouse_A', 'Junction_4', {
        distance: 90,
        emissions: 315,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Junction_4', 'Store_1', {
        distance: 80,
        emissions: 280,
        roadType: 'city',
        speedLimit: 40
    });
    
    // Rural roads (LOW-MODERATE emissions)
    graph.addEdge('Warehouse_B', 'Store_2', {
        distance: 200,
        emissions: 160,  // Low emissions despite longer distance
        roadType: 'rural',
        speedLimit: 50
    });
    
    graph.addEdge('Junction_3', 'Store_3', {
        distance: 140,
        emissions: 112,
        roadType: 'rural',
        speedLimit: 50
    });
    
    graph.addEdge('Warehouse_B', 'Junction_5', {
        distance: 110,
        emissions: 88,
        roadType: 'rural',
        speedLimit: 50
    });
    
    // Steep terrain (HIGH emissions)
    graph.addEdge('Warehouse_C', 'Junction_2', {
        distance: 160,
        emissions: 480,  // 3x emissions multiplier for steep terrain
        roadType: 'steep',
        speedLimit: 30
    });
    
    graph.addEdge('Junction_3', 'Warehouse_C', {
        distance: 200,
        emissions: 600,
        roadType: 'steep',
        speedLimit: 30
    });
    
    // Additional connections to create alternative routes
    graph.addEdge('Warehouse_B', 'Junction_4', {
        distance: 160,
        emissions: 128,  // Rural road - low emissions
        roadType: 'rural',
        speedLimit: 50
    });
    
    graph.addEdge('Junction_4', 'Junction_3', {
        distance: 140,
        emissions: 420,  // City road - high emissions
        roadType: 'city',
        speedLimit: 40
    });
    
    return graph;
}

/**
 * Vehicle emission factors
 */
export const vehicleFactors = {
    diesel: 1.8,    // High emissions
    hybrid: 0.9,     // Medium emissions
    electric: 0.3    // Low emissions (only generation emissions)
};






















/** 
// data/roadNetwork.js
import { WeightedGraph } from '../algorithms/graph.js';


// * Create sample road network for logistics optimization

export function createRoadNetwork() {
    const graph = new WeightedGraph();
    
    // Add warehouses (supply points)
    graph.addNode('Warehouse_A', {
        type: 'warehouse',
        x: 100,
        y: 100,
        label: 'Main Warehouse',
        capacity: 5000
    });
    
    graph.addNode('Warehouse_B', {
        type: 'warehouse',
        x: 300,
        y: 50,
        label: 'North Warehouse',
        capacity: 3000
    });
    
    graph.addNode('Warehouse_C', {
        type: 'warehouse',
        x: 450,
        y: 250,
        label: 'East Warehouse',
        capacity: 4000
    });
    
    // Add stores (demand points)
    graph.addNode('Store_1', {
        type: 'store',
        x: 200,
        y: 300,
        label: 'Downtown Store',
        demand: 1000
    });
    
    graph.addNode('Store_2', {
        type: 'store',
        x: 400,
        y: 150,
        label: 'Suburb Store',
        demand: 800
    });
    
    graph.addNode('Store_3', {
        type: 'store',
        x: 500,
        y: 350,
        label: 'Mall Store',
        demand: 1500
    });
    
    graph.addNode('Store_4', {
        type: 'store',
        x: 150,
        y: 450,
        label: 'Plaza Store',
        demand: 600
    });
    
    // Add junctions (intersection points)
    graph.addNode('Junction_1', {
        type: 'junction',
        x: 250,
        y: 150,
        label: 'Central Junction'
    });
    
    graph.addNode('Junction_2', {
        type: 'junction',
        x: 350,
        y: 300,
        label: 'East Junction'
    });
    
    graph.addNode('Junction_3', {
        type: 'junction',
        x: 300,
        y: 400,
        label: 'South Junction'
    });
    
    // Add roads with different characteristics
    // Format: (from, to, {distance, roadType, speedLimit})
    
    // Highway connections (efficient, low emissions per km)
    graph.addEdge('Warehouse_A', 'Junction_1', {
        distance: 180,
        roadType: 'highway',
        speedLimit: 80
    });
    
    graph.addEdge('Warehouse_B', 'Junction_1', {
        distance: 120,
        roadType: 'highway',
        speedLimit: 80
    });
    
    graph.addEdge('Junction_1', 'Warehouse_C', {
        distance: 250,
        roadType: 'highway',
        speedLimit: 80
    });
    
    // Main roads (standard efficiency)
    graph.addEdge('Junction_1', 'Store_2', {
        distance: 150,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    graph.addEdge('Warehouse_C', 'Store_3', {
        distance: 120,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    graph.addEdge('Junction_1', 'Junction_2', {
        distance: 180,
        roadType: 'main_road',
        speedLimit: 60
    });
    
    // City roads (more emissions due to traffic)
    graph.addEdge('Junction_2', 'Store_1', {
        distance: 100,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Warehouse_A', 'Store_1', {
        distance: 220,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Junction_2', 'Junction_3', {
        distance: 130,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Junction_3', 'Store_4', {
        distance: 160,
        roadType: 'city',
        speedLimit: 40
    });
    
    graph.addEdge('Store_1', 'Store_4', {
        distance: 170,
        roadType: 'city',
        speedLimit: 40
    });
    
    // Rural roads (moderate emissions)
    graph.addEdge('Warehouse_B', 'Store_2', {
        distance: 200,
        roadType: 'rural',
        speedLimit: 50
    });
    
    graph.addEdge('Junction_3', 'Store_3', {
        distance: 140,
        roadType: 'rural',
        speedLimit: 50
    });
    
    // Steep terrain (high emissions)
    graph.addEdge('Warehouse_C', 'Junction_2', {
        distance: 160,
        roadType: 'steep',
        speedLimit: 30
    });
    
    return graph;
}


//* Vehicle emission factors

export const vehicleFactors = {
    diesel: 1.8,    // High emissions
    hybrid: 0.9,     // Medium emissions
    electric: 0.3    // Low emissions (only generation emissions)
};
*/