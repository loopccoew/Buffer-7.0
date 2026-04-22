package com.shaderoute.service;

import com.shaderoute.data.GraphDataLoader;
import com.shaderoute.model.Edge;
import com.shaderoute.model.Node;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Service for managing the pedestrian network graph.
 * Provides access to nodes, edges, and graph structure.
 * Uses an adjacency list representation for efficient pathfinding.
 */
@Service
public class GraphService {

    private final GraphDataLoader dataLoader;
    
    // Core data structures
    private Map<Integer, Node> nodes;
    private Map<Integer, List<Edge>> adjacencyList;
    private List<Edge> allEdges;

    public GraphService(GraphDataLoader dataLoader) {
        this.dataLoader = dataLoader;
        initializeGraph();
    }

    /**
     * Initializes the graph with seed data.
     * Creates adjacency list and loads all nodes and edges.
     */
    private void initializeGraph() {
        // Load nodes
        this.nodes = dataLoader.loadNodes();
        
        // Load edges and build adjacency list
        this.allEdges = new ArrayList<>();
        this.adjacencyList = new HashMap<>();
        
        // Initialize adjacency list for all nodes
        for (Integer nodeId : nodes.keySet()) {
            adjacencyList.put(nodeId, new ArrayList<>());
        }
        
        // Add all edges (bidirectional)
        List<Edge> seedEdges = dataLoader.loadEdges();
        for (Edge edge : seedEdges) {
            allEdges.add(edge);
            
            // Add to adjacency list (both directions for undirected graph)
            adjacencyList.get(edge.getFromNodeId()).add(edge);
            
            // Create reverse edge
            Edge reverseEdge = new Edge(
                edge.getToNodeId(), 
                edge.getFromNodeId(), 
                edge.getDistance(), 
                edge.getHeat(), 
                edge.getPollution(), 
                edge.getShade(), 
                edge.getTreeDensity(), 
                edge.getImportance()
            );
            allEdges.add(reverseEdge);
            adjacencyList.get(edge.getToNodeId()).add(reverseEdge);
        }
    }

    /**
     * Gets the adjacency list for graph traversal.
     * Returns Map<NodeId, List<EdgeFromThatNode>>
     */
    public Map<Integer, List<Edge>> getAdjacencyList() {
        return adjacencyList;
    }

    /**
     * Gets all nodes in the graph.
     */
    public Map<Integer, Node> getAllNodes() {
        return nodes;
    }

    /**
     * Gets all edges (including both directions).
     */
    public List<Edge> getAllEdges() {
        return allEdges;
    }

    /**
     * Gets a specific node by ID.
     */
    public Node getNode(Integer nodeId) {
        return nodes.get(nodeId);
    }

    /**
     * Gets all edges connected to a specific node.
     */
    public List<Edge> getEdgesFromNode(Integer nodeId) {
        return adjacencyList.getOrDefault(nodeId, new ArrayList<>());
    }

    /**
     * Checks if a node exists in the graph.
     */
    public boolean nodeExists(Integer nodeId) {
        return nodes.containsKey(nodeId);
    }

    /**
     * Gets the number of nodes in the graph.
     */
    public int getNodeCount() {
        return nodes.size();
    }

    /**
     * Gets the number of edges (one direction counted).
     */
    public int getEdgeCount() {
        return allEdges.size() / 2;
    }

    /**
     * Validates if start and end nodes exist.
     */
    public boolean isValidRoute(Integer startId, Integer endId) {
        return nodeExists(startId) && nodeExists(endId);
    }

    /**
     * Gets node name by ID.
     */
    public String getNodeName(Integer nodeId) {
        Node node = nodes.get(nodeId);
        return node != null ? node.getName() : "Unknown";
    }

    /**
     * Gets all unique edges in original direction (excluding reverse edges for UI display).
     * Used for heatmap and planner endpoints.
     */
    public List<Edge> getUniqueEdges() {
        List<Edge> unique = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        
        for (Edge edge : allEdges) {
            // Create a canonical representation (smaller ID first)
            String key = Math.min(edge.getFromNodeId(), edge.getToNodeId()) + "-" + 
                        Math.max(edge.getFromNodeId(), edge.getToNodeId());
            
            if (!seen.contains(key)) {
                unique.add(edge);
                seen.add(key);
            }
        }
        
        return unique;
    }
}
