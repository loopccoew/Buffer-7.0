package com.shaderoute.service;

import com.shaderoute.model.Edge;
import com.shaderoute.model.PlannerRoad;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for analyzing roads and determining tree plantation priorities.
 * Uses a priority score formula to identify roads that need forestation most urgently.
 */
@Service
public class PlannerService {

    private final GraphService graphService;

    // Priority scoring weights
    private static final double HEAT_WEIGHT = 0.5;           // 50% weight on heat exposure
    private static final double TREE_DEFICIT_WEIGHT = 0.4;   // 40% weight on tree deficit
    private static final double IMPORTANCE_WEIGHT = 0.1;     // 10% weight on road importance

    public PlannerService(GraphService graphService) {
        this.graphService = graphService;
    }

    /**
     * Ranks all roads by tree plantation priority.
     * Higher score = higher urgency for tree plantation.
     * 
     * Priority Score = (heat * 0.5) + ((100 - treeDensity) * 0.4) + (importance * 20 * 0.1)
     */
    public List<PlannerRoad> getPrioritizedRoads() {
        List<PlannerRoad> prioritizedRoads = new ArrayList<>();
        
        // Get all unique edges (one direction each)
        for (Edge edge : graphService.getUniqueEdges()) {
            PlannerRoad road = createPlannerRoad(edge);
            prioritizedRoads.add(road);
        }

        // Sort by priority score (descending - highest priority first)
        prioritizedRoads.sort((r1, r2) -> Double.compare(r2.getPriorityScore(), r1.getPriorityScore()));

        return prioritizedRoads;
    }

    /**
     * Converts an Edge to a PlannerRoad with calculated priority score.
     */
    private PlannerRoad createPlannerRoad(Edge edge) {
        Double priorityScore = calculatePriorityScore(
            edge.getHeat(),
            edge.getTreeDensity(),
            edge.getImportance()
        );

        return new PlannerRoad(
            edge.getFromNodeId(),
            edge.getToNodeId(),
            graphService.getNodeName(edge.getFromNodeId()),
            graphService.getNodeName(edge.getToNodeId()),
            edge.getHeat(),
            edge.getTreeDensity(),
            edge.getImportance(),
            priorityScore
        );
    }

    /**
     * Calculates priority score for a road segment.
     * 
     * Formula:
     * Score = (heat * 0.5) + ((100 - treeDensity) * 0.4) + (importance * 0.1)
     * 
     * - Heat: Direct factor (higher heat = higher priority)
     * - Tree Deficit: (100 - treeDensity) represents lack of trees (higher deficit = higher priority)
     * - Importance: Scaled from 1-5 to 0-5 contribution
     */
    private Double calculatePriorityScore(Double heat, Double treeDensity, Integer importance) {
        Double heatScore = HEAT_WEIGHT * heat;                          // 0-50
        Double treeDeficitScore = TREE_DEFICIT_WEIGHT * (100 - treeDensity);  // 0-40
        Double importanceScore = IMPORTANCE_WEIGHT * (importance * 20);  // 0-10 (1-5 * 20)

        return heatScore + treeDeficitScore + importanceScore;
    }

    /**
     * Gets the top N roads that need tree plantation most urgently.
     */
    public List<PlannerRoad> getTopPriorityRoads(int limit) {
        return getPrioritizedRoads()
            .stream()
            .limit(limit)
            .collect(Collectors.toList());
    }

    /**
     * Gets statistics about tree plantation needs.
     */
    public Map<String, Object> getPlannerStatistics() {
        List<PlannerRoad> roads = getPrioritizedRoads();
        
        Map<String, Object> stats = new LinkedHashMap<>();
        
        if (roads.isEmpty()) {
            return stats;
        }

        // Calculate averages
        Double avgPriority = roads.stream()
            .mapToDouble(PlannerRoad::getPriorityScore)
            .average()
            .orElse(0);

        // Get top 5
        List<PlannerRoad> top5 = roads.stream().limit(5).collect(Collectors.toList());

        // Categorize by priority
        long criticalCount = roads.stream().filter(r -> r.getPriorityScore() > 75).count();
        long highCount = roads.stream().filter(r -> r.getPriorityScore() > 50 && r.getPriorityScore() <= 75).count();
        long mediumCount = roads.stream().filter(r -> r.getPriorityScore() > 25 && r.getPriorityScore() <= 50).count();
        long lowCount = roads.stream().filter(r -> r.getPriorityScore() <= 25).count();

        stats.put("totalRoads", roads.size());
        stats.put("averagePriorityScore", String.format("%.2f", avgPriority));
        stats.put("criticalCount", criticalCount);
        stats.put("highCount", highCount);
        stats.put("mediumCount", mediumCount);
        stats.put("lowCount", lowCount);
        stats.put("topUrgentRoads", top5);

        return stats;
    }
}
