package com.shaderoute.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.shaderoute.model.Edge;
import com.shaderoute.model.Node;
import com.shaderoute.model.PathResult;

/**
 * Service for computing optimal routes using different algorithms.
 * Implements three routing strategies:
 * 1. FASTEST - Dijkstra using distance as weight
 * 2. COOLEST - Weighted multi-factor optimization (heat, shade, pollution, trees, distance)
 * 3. BALANCED - Normalized combined score balancing all comfort factors
 */
@Service
public class RouteService {

    private final GraphService graphService;

    // Weighting constants for COOLEST route algorithm
    private static final double ALPHA = 0.3;      // Distance weight
    private static final double BETA = 0.4;       // Heat weight (higher = worse)
    private static final double GAMMA = 0.15;     // Pollution weight (higher = worse)
    private static final double DELTA = 0.08;     // Shade bonus (higher = better)
    private static final double EPSILON = 0.07;   // Tree density bonus (higher = better)

    // Walking speed for time estimation
    private static final double WALKING_SPEED_M_PER_MIN = 80;

    // Real-time weather integration
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private static final String WEATHER_API_KEY = "60bd9b852f79b7cf128c39b2e4f186d9"; // Your API key
    private static final String WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather?lat=18.4655&lon=73.8457&appid=" + WEATHER_API_KEY + "&units=metric";

    public RouteService(GraphService graphService) {
        this.graphService = graphService;
    }

    /**
     * Computes the fastest route using Dijkstra's algorithm.
     * Weight = distance only.
     */
    public PathResult findFastestRoute(Integer startId, Integer endId, Boolean useRealTime) {
        return dijkstraRoute(startId, endId, "FASTEST", (edge, rt) -> edge.getDistance(), useRealTime);
    }

    /**
     * Computes the coolest/most comfortable route.
     * Multi-factor weighted algorithm considering heat, shade, pollution, and trees.
     */
    public PathResult findCoolestRoute(Integer startId, Integer endId, Boolean useRealTime) {
        return dijkstraRoute(startId, endId, "COOLEST", this::calculateCoolestWeight, useRealTime);
    }

    /**
     * Computes a balanced route considering all factors equally normalized.
     */
    public PathResult findBalancedRoute(Integer startId, Integer endId, Boolean useRealTime) {
        return dijkstraRoute(startId, endId, "BALANCED", this::calculateBalancedWeight, useRealTime);
    }

    /**
     * Dijkstra's algorithm for finding shortest path.
     * Uses a weight function to evaluate edge costs.
     */
    private PathResult dijkstraRoute(Integer startId, Integer endId, String routeType, 
                                     EdgeWeightFunction weightFunction, Boolean useRealTime) {
        Map<Integer, List<Edge>> graph = graphService.getAdjacencyList();
        Map<Integer, Node> nodes = graphService.getAllNodes();

        // Initialize distances and previous nodes
        Map<Integer, Double> distances = new HashMap<>();
        Map<Integer, Integer> previous = new HashMap<>();
        PriorityQueue<NodeDistance> pq = new PriorityQueue<>();

        for (Integer nodeId : nodes.keySet()) {
            distances.put(nodeId, Double.MAX_VALUE);
        }

        distances.put(startId, 0.0);
        pq.offer(new NodeDistance(startId, 0.0));

        // Dijkstra's main loop
        while (!pq.isEmpty()) {
            NodeDistance current = pq.poll();
            Integer currentNode = current.nodeId;
            Double currentDist = current.distance;

            // If we reached the destination
            if (currentNode.equals(endId)) {
                break;
            }

            // Skip if we've already found a better path
            if (currentDist > distances.get(currentNode)) {
                continue;
            }

            // Check all neighbors
            List<Edge> neighbors = graph.getOrDefault(currentNode, new ArrayList<>());
            for (Edge edge : neighbors) {
                Integer neighborId = edge.getToNodeId();
                Double weight = weightFunction.getWeight(edge, useRealTime);
                Double newDistance = distances.get(currentNode) + weight;

                if (newDistance < distances.get(neighborId)) {
                    distances.put(neighborId, newDistance);
                    previous.put(neighborId, currentNode);
                    pq.offer(new NodeDistance(neighborId, newDistance));
                }
            }
        }

        // Check if path exists
        if (!previous.containsKey(endId) && !startId.equals(endId)) {
            return null; // No path found
        }

        // Reconstruct path
        List<Integer> pathNodeIds = new ArrayList<>();
        List<String> pathNodeNames = new ArrayList<>();
        Integer current = endId;

        while (current != null) {
            pathNodeIds.add(0, current);
            pathNodeNames.add(0, graphService.getNodeName(current));
            current = previous.get(current);
        }

        // Calculate metrics from the path
        return calculatePathMetrics(pathNodeIds, routeType, distances.get(endId), useRealTime);
    }

    /**
     * Calculates metrics for a computed path.
     */
    private PathResult calculatePathMetrics(List<Integer> pathNodeIds, String routeType, Double bestDistance, Boolean useRealTime) {
        Map<Integer, List<Edge>> graph = graphService.getAdjacencyList();
        Map<Integer, Node> nodes = graphService.getAllNodes();

        List<String> pathNodeNames = new ArrayList<>();
        Double totalDistance = 0.0;
        Double totalHeat = 0.0;
        Double totalShade = 0.0;
        Double totalTreeDensity = 0.0;
        int edgeCount = 0;

        // Traverse the path and collect metrics
        for (int i = 0; i < pathNodeIds.size(); i++) {
            pathNodeNames.add(graphService.getNodeName(pathNodeIds.get(i)));

            if (i < pathNodeIds.size() - 1) {
                Integer currentNode = pathNodeIds.get(i);
                Integer nextNode = pathNodeIds.get(i + 1);

                // Find the edge between current and next node
                List<Edge> edges = graph.getOrDefault(currentNode, new ArrayList<>());
                for (Edge edge : edges) {
                    if (edge.getToNodeId().equals(nextNode)) {
                        totalDistance += edge.getDistance();
                        double currentTemp = useRealTime ? getCurrentTemperature() : 30.0;
                        totalHeat += edge.getHeat() * (currentTemp / 30.0);
                        totalShade += edge.getShade();
                        totalTreeDensity += edge.getTreeDensity();
                        edgeCount++;
                        break;
                    }
                }
            }
        }

        // Calculate averages
        Double avgHeat = edgeCount > 0 ? totalHeat / edgeCount : 0;
        Double avgShade = edgeCount > 0 ? totalShade / edgeCount : 0;
        Double avgTreeDensity = edgeCount > 0 ? totalTreeDensity / edgeCount : 0;
        Double estimatedMinutes = totalDistance / WALKING_SPEED_M_PER_MIN;
        Double score = bestDistance; // Or could compute a custom score

        return new PathResult(
            routeType,
            pathNodeIds,
            pathNodeNames,
            totalDistance,
            estimatedMinutes,
            avgHeat,
            avgShade,
            avgTreeDensity,
            score,
            edgeCount
        );
    }

    /**
     * Weight function for the "COOLEST" route.
     * Balances distance, heat, pollution against shade and tree density.
     * Lower values indicate better routes.
     */
    private Double calculateCoolestWeight(Edge edge, Boolean useRealTime) {
        double currentTemp = useRealTime ? getCurrentTemperature() : 30.0;
        double adjustedHeat = edge.getHeat() * (currentTemp / 30.0);
        double score = (ALPHA * edge.getDistance() / 1000)        // Normalize distance to km scale
             + (BETA * adjustedHeat / 100)               // 0-1 scale
             + (GAMMA * edge.getPollution() / 100)         // 0-1 scale
             - (DELTA * edge.getShade() / 100)             // Negative = bonus
             - (EPSILON * edge.getTreeDensity() / 100);    // Negative = bonus

        // Ensure all weights remain positive for Dijkstra's algorithm.
        return Math.max(score, 0.01);
    }

    /**
     * Weight function for "BALANCED" route.
     * Normalizes all factors and creates a balanced score.
     */
    private Double calculateBalancedWeight(Edge edge, Boolean useRealTime) {
        double currentTemp = useRealTime ? getCurrentTemperature() : 30.0;
        double adjustedHeat = edge.getHeat() * (currentTemp / 30.0);
        // Normalize all factors to 0-1 scale
        Double distanceNorm = edge.getDistance() / 500;      // Assume 500m is "high"
        Double heatNorm = adjustedHeat / 100;
        Double pollutionNorm = edge.getPollution() / 100;
        Double shadeNorm = 1 - (edge.getShade() / 100);      // Lower shade = worse
        Double treeNorm = 1 - (edge.getTreeDensity() / 100); // Lower trees = worse

        // Equal weighting for balanced approach
        return 0.2 * distanceNorm 
             + 0.2 * heatNorm 
             + 0.15 * pollutionNorm 
             + 0.2 * shadeNorm 
             + 0.25 * treeNorm;
    }

    /**
     * Fetches current temperature from OpenWeatherMap API.
     * Falls back to simulated temperature if API fails.
     */
    public double getCurrentTemperature() {
        try {
            String response = restTemplate.getForObject(WEATHER_URL, String.class);
            JsonNode root = objectMapper.readTree(response);
            return root.path("main").path("temp").asDouble();
        } catch (Exception e) {
            // Fallback to simulated temp with some variation
            return 30.0 + (Math.random() * 10 - 5); // Random variation around 30°C
        }
    }

    /**
     * Functional interface for edge weight calculation.
     */
    @FunctionalInterface
    private interface EdgeWeightFunction {
        Double getWeight(Edge edge, Boolean useRealTime);
    }

    /**
     * Inner class for priority queue operations in Dijkstra.
     */
    private static class NodeDistance implements Comparable<NodeDistance> {
        Integer nodeId;
        Double distance;

        NodeDistance(Integer nodeId, Double distance) {
            this.nodeId = nodeId;
            this.distance = distance;
        }

        @Override
        public int compareTo(NodeDistance other) {
            return Double.compare(this.distance, other.distance);
        }
    }
}