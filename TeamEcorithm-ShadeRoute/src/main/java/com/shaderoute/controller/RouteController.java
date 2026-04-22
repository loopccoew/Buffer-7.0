package com.shaderoute.controller;

import com.shaderoute.model.Edge;
import com.shaderoute.model.Node;
import com.shaderoute.model.PathResult;
import com.shaderoute.model.RouteResponse;
import com.shaderoute.service.GraphService;
import com.shaderoute.service.RouteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * REST controller for route-finding and graph data endpoints.
 * Exposes APIs for nodes, edges, and multi-algorithm route computation.
 */
@RestController
@RequestMapping
public class RouteController {

    private final GraphService graphService;
    private final RouteService routeService;

    public RouteController(GraphService graphService, RouteService routeService) {
        this.graphService = graphService;
        this.routeService = routeService;
    }

    /**
     * GET /api/nodes
     * Returns all nodes in the network.
     */
    @GetMapping("/nodes")
    public ResponseEntity<Map<String, Object>> getAllNodes() {
        Map<Integer, Node> nodes = graphService.getAllNodes();
        List<Node> nodeList = new ArrayList<>(nodes.values());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("count", nodeList.size());
        response.put("nodes", nodeList);

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/edges
     * Returns all edges in the network (unique, one direction each).
     */
    @GetMapping("/edges")
    public ResponseEntity<Map<String, Object>> getAllEdges() {
        List<Edge> edges = graphService.getUniqueEdges();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("count", edges.size());
        response.put("edges", edges);

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/routes?start={startId}&end={endId}&useRealTime={boolean}
     * Computes all three route types (fastest, coolest, balanced).
     * If useRealTime=true, incorporates current weather temperature.
     * 
     * Returns:
     * {
     *   "fastest": {...},
     *   "coolest": {...},
     *   "balanced": {...}
     * }
     */
    @GetMapping("/routes")
    public ResponseEntity<?> getRoutes(
            @RequestParam(name = "start") Integer startId,
            @RequestParam(name = "end") Integer endId,
            @RequestParam(name = "useRealTime", defaultValue = "false") Boolean useRealTime) {

        // Validation
        if (startId == null || endId == null) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Missing required parameters: start and end")
            );
        }

        if (!graphService.isValidRoute(startId, endId)) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Invalid node IDs. Start or end node does not exist.")
            );
        }

        if (startId.equals(endId)) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Start and end nodes must be different.")
            );
        }

        // Compute routes
        PathResult fastest = routeService.findFastestRoute(startId, endId, useRealTime);
        PathResult coolest = routeService.findCoolestRoute(startId, endId, useRealTime);
        PathResult balanced = routeService.findBalancedRoute(startId, endId, useRealTime);

        // Check if any path exists
        if (fastest == null || coolest == null || balanced == null) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("No route found between these nodes. Graph may be disconnected.")
            );
        }

        RouteResponse routeResponse = new RouteResponse(fastest, coolest, balanced);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("startId", startId);
        response.put("startName", graphService.getNodeName(startId));
        response.put("endId", endId);
        response.put("endName", graphService.getNodeName(endId));
        response.put("routes", routeResponse);
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/heatmap
     * Returns all roads with heat values for map visualization/coloring.
     */
    @GetMapping("/heatmap")
    public ResponseEntity<Map<String, Object>> getHeatmap() {
        List<Edge> edges = graphService.getUniqueEdges();

        List<Map<String, Object>> heatmapData = new ArrayList<>();
        for (Edge edge : edges) {
            Map<String, Object> data = new LinkedHashMap<>();
            data.put("from", edge.getFromNodeId());
            data.put("fromName", graphService.getNodeName(edge.getFromNodeId()));
            data.put("to", edge.getToNodeId());
            data.put("toName", graphService.getNodeName(edge.getToNodeId()));
            data.put("heat", edge.getHeat());
            data.put("pollution", edge.getPollution());
            data.put("shade", edge.getShade());
            data.put("treeDensity", edge.getTreeDensity());
            data.put("distance", edge.getDistance());
            data.put("importance", edge.getImportance());

            heatmapData.add(data);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("count", heatmapData.size());
        response.put("heatmapData", heatmapData);
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }

    /**
     * Helper method to create error responses.
     */
    private Map<String, Object> createErrorResponse(String message) {
        Map<String, Object> error = new LinkedHashMap<>();
        error.put("error", true);
        error.put("message", message);
        error.put("timestamp", System.currentTimeMillis());
        return error;
    }
}
