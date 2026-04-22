package com.shaderoute.data;

import com.shaderoute.model.Edge;
import com.shaderoute.model.Node;
import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Loads seed data for the pedestrian navigation graph.
 * Provides realistic nodes (locations) and edges (roads) with varied environmental factors.
 */
@Component
public class GraphDataLoader {

    /**
     * Creates and returns all nodes in the network.
     * Minimum 15 nodes as specified.
     */
    public Map<Integer, Node> loadNodes() {
        Map<Integer, Node> nodes = new LinkedHashMap<>();

        nodes.put(1, new Node(1, "Main Gate", 40.7128, -74.0060));
        nodes.put(2, new Node(2, "Library", 40.7134, -74.0061));
        nodes.put(3, new Node(3, "Hostel A", 40.7140, -74.0058));
        nodes.put(4, new Node(4, "Canteen", 40.7125, -74.0065));
        nodes.put(5, new Node(5, "Laboratory Complex", 40.7130, -74.0055));
        nodes.put(6, new Node(6, "Central Park", 40.7145, -74.0070));
        nodes.put(7, new Node(7, "Market Area", 40.7120, -74.0075));
        nodes.put(8, new Node(8, "Bus Stop", 40.7115, -74.0050));
        nodes.put(9, new Node(9, "Admin Block", 40.7135, -74.0085));
        nodes.put(10, new Node(10, "Sports Ground", 40.7150, -74.0045));
        nodes.put(11, new Node(11, "Medical Center", 40.7122, -74.0068));
        nodes.put(12, new Node(12, "Art Studio", 40.7142, -74.0062));
        nodes.put(13, new Node(13, "Tech Hub", 40.7138, -74.0072));
        nodes.put(14, new Node(14, "Auditorium", 40.7155, -74.0060));
        nodes.put(15, new Node(15, "Parking Lot", 40.7110, -74.0055));

        return nodes;
    }

    /**
     * Creates and returns all edges (roads) in the network.
     * Edges are bidirectional. Minimum 25 edges as specified.
     * 
     * Parameters:
     * - distance: in meters
     * - heat: 0-100 (thermal exposure)
     * - pollution: 0-100 (air quality degradation)
     * - shade: 0-100 (% of road covered with shade)
     * - treeDensity: 0-100 (trees per 100m)
     * - importance: 1-5 (road criticality for urban planning)
     */
    public List<Edge> loadEdges() {
        List<Edge> edges = new ArrayList<>();

        // Main Gate to surrounding areas
        edges.add(createBidirectionalEdge(1, 2, 150.0, 35.0, 45.0, 55.0, 40.0, 3)); // Gate -> Library (moderate conditions)
        edges.add(createBidirectionalEdge(1, 4, 200.0, 70.0, 60.0, 20.0, 15.0, 4)); // Gate -> Canteen (hot, little shade)
        edges.add(createBidirectionalEdge(1, 8, 250.0, 25.0, 30.0, 75.0, 65.0, 5)); // Gate -> Bus Stop (cool, shaded)
        
        // Library connections
        edges.add(createBidirectionalEdge(2, 3, 100.0, 40.0, 40.0, 50.0, 35.0, 3)); // Library -> Hostel A
        edges.add(createBidirectionalEdge(2, 5, 180.0, 55.0, 50.0, 40.0, 30.0, 3)); // Library -> Lab
        edges.add(createBidirectionalEdge(2, 12, 120.0, 45.0, 35.0, 60.0, 55.0, 2)); // Library -> Art Studio
        
        // Hostel A connections
        edges.add(createBidirectionalEdge(3, 6, 200.0, 30.0, 25.0, 80.0, 70.0, 3)); // Hostel -> Park (very shaded)
        edges.add(createBidirectionalEdge(3, 12, 90.0, 50.0, 45.0, 45.0, 30.0, 2));  // Hostel -> Art Studio
        edges.add(createBidirectionalEdge(3, 14, 150.0, 65.0, 55.0, 15.0, 10.0, 3)); // Hostel -> Auditorium (hot)
        
        // Canteen hub
        edges.add(createBidirectionalEdge(4, 7, 170.0, 80.0, 70.0, 10.0, 5.0, 4));  // Canteen -> Market (very hot, no trees)
        edges.add(createBidirectionalEdge(4, 11, 130.0, 75.0, 65.0, 15.0, 8.0, 3)); // Canteen -> Medical (hot)
        edges.add(createBidirectionalEdge(4, 9, 190.0, 60.0, 55.0, 35.0, 25.0, 4)); // Canteen -> Admin
        
        // Lab connections
        edges.add(createBidirectionalEdge(5, 10, 220.0, 40.0, 35.0, 65.0, 50.0, 4)); // Lab -> Sports Ground
        edges.add(createBidirectionalEdge(5, 13, 110.0, 55.0, 50.0, 40.0, 35.0, 2)); // Lab -> Tech Hub
        
        // Park hub (well-connected)
        edges.add(createBidirectionalEdge(6, 10, 170.0, 20.0, 15.0, 85.0, 80.0, 3)); // Park -> Sports (cool, trees)
        edges.add(createBidirectionalEdge(6, 14, 160.0, 35.0, 30.0, 70.0, 65.0, 3)); // Park -> Auditorium
        edges.add(createBidirectionalEdge(6, 9, 210.0, 50.0, 45.0, 45.0, 40.0, 3)); // Park -> Admin
        
        // Market area
        edges.add(createBidirectionalEdge(7, 11, 120.0, 85.0, 75.0, 5.0, 2.0, 4));  // Market -> Medical (very hot)
        edges.add(createBidirectionalEdge(7, 15, 190.0, 75.0, 70.0, 20.0, 10.0, 3)); // Market -> Parking
        
        // Bus Stop connections
        edges.add(createBidirectionalEdge(8, 15, 140.0, 50.0, 45.0, 40.0, 35.0, 4)); // Bus -> Parking
        edges.add(createBidirectionalEdge(8, 5, 220.0, 30.0, 28.0, 75.0, 60.0, 2));  // Bus -> Lab
        
        // Admin block
        edges.add(createBidirectionalEdge(9, 13, 150.0, 55.0, 50.0, 35.0, 30.0, 3)); // Admin -> Tech Hub
        edges.add(createBidirectionalEdge(9, 2, 200.0, 45.0, 40.0, 55.0, 45.0, 2));  // Admin -> Library
        
        // Sports Ground connections
        edges.add(createBidirectionalEdge(10, 12, 190.0, 25.0, 20.0, 80.0, 75.0, 2)); // Sports -> Art Studio (very cool)
        edges.add(createBidirectionalEdge(10, 14, 130.0, 35.0, 30.0, 70.0, 60.0, 3)); // Sports -> Auditorium
        
        // Medical center
        edges.add(createBidirectionalEdge(11, 13, 160.0, 70.0, 60.0, 25.0, 15.0, 4)); // Medical -> Tech Hub
        
        // Tech hub
        edges.add(createBidirectionalEdge(13, 9, 150.0, 55.0, 50.0, 35.0, 30.0, 3)); // Tech -> Admin
        
        // Additional cross connections for network robustness
        edges.add(createBidirectionalEdge(14, 12, 110.0, 40.0, 35.0, 60.0, 50.0, 2)); // Auditorium -> Art
        edges.add(createBidirectionalEdge(3, 5, 140.0, 45.0, 40.0, 55.0, 45.0, 2));  // Hostel -> Lab
        edges.add(createBidirectionalEdge(11, 4, 130.0, 78.0, 68.0, 18.0, 12.0, 3)); // Medical -> Canteen

        return edges;
    }

    /**
     * Helper method to create a single edge.
     * Used internally for seed data creation.
     */
    private Edge createBidirectionalEdge(Integer from, Integer to, 
                                        Double distance, Double heat, Double pollution,
                                        Double shade, Double treeDensity, Integer importance) {
        // We return only one direction; the graph service will handle bidirectionality
        return new Edge(from, to, distance, heat, pollution, shade, treeDensity, importance);
    }

    /**
     * Returns a mapping of node ID to node name for quick lookups.
     */
    public Map<Integer, Node> getNodeMap() {
        return loadNodes();
    }

    /**
     * Returns all edges as a list.
     */
    public List<Edge> getEdgeList() {
        return loadEdges();
    }
}
