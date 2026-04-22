package com.shaderoute.controller;

import com.shaderoute.model.PlannerRoad;
import com.shaderoute.service.PlannerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * REST controller for tree plantation planning and road prioritization.
 * Provides endpoints for analyzing roads needing forestation.
 */
@RestController
@RequestMapping("/planner")
public class PlannerController {

    private final PlannerService plannerService;

    public PlannerController(PlannerService plannerService) {
        this.plannerService = plannerService;
    }

    /**
     * GET /api/planner/tree-priority
     * Returns all roads ranked by tree plantation priority (highest to lowest).
     */
    @GetMapping("/tree-priority")
    public ResponseEntity<Map<String, Object>> getTreePriority() {
        List<PlannerRoad> prioritizedRoads = plannerService.getPrioritizedRoads();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalRoads", prioritizedRoads.size());
        response.put("roads", prioritizedRoads);
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/planner/top-priority?limit=10
     * Returns the top N roads by tree plantation urgency.
     */
    @GetMapping("/top-priority")
    public ResponseEntity<Map<String, Object>> getTopPriority(
            @RequestParam(name = "limit", defaultValue = "10") int limit) {

        if (limit <= 0) {
            return ResponseEntity.badRequest().body(
                createErrorResponse("Limit must be greater than 0.")
            );
        }

        List<PlannerRoad> topRoads = plannerService.getTopPriorityRoads(limit);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("requestedLimit", limit);
        response.put("returnedCount", topRoads.size());
        response.put("roads", topRoads);
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/planner/statistics
     * Returns aggregated statistics about tree plantation needs.
     */
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getPlannerStatistics() {
        Map<String, Object> stats = plannerService.getPlannerStatistics();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("statistics", stats);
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
