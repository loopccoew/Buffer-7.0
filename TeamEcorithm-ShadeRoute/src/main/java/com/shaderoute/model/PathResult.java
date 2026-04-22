package com.shaderoute.model;

import java.util.List;

/**
 * Represents the result of a route calculation.
 * Contains the path, metrics, and scoring information.
 */
public class PathResult {
    private String routeType;           // "FASTEST", "COOLEST", "BALANCED"
    private List<Integer> nodeIds;
    private List<String> nodeNames;
    private Double totalDistance;       // meters
    private Double estimatedMinutes;
    private Double averageHeat;
    private Double averageShade;
    private Double averageTreeDensity;
    private Double score;
    private Integer hopCount;

    public PathResult(String routeType, List<Integer> nodeIds, List<String> nodeNames,
                     Double totalDistance, Double estimatedMinutes,
                     Double averageHeat, Double averageShade,
                     Double averageTreeDensity, Double score, Integer hopCount) {
        this.routeType = routeType;
        this.nodeIds = nodeIds;
        this.nodeNames = nodeNames;
        this.totalDistance = totalDistance;
        this.estimatedMinutes = estimatedMinutes;
        this.averageHeat = averageHeat;
        this.averageShade = averageShade;
        this.averageTreeDensity = averageTreeDensity;
        this.score = score;
        this.hopCount = hopCount;
    }

    // Getters and Setters
    public String getRouteType() {
        return routeType;
    }

    public void setRouteType(String routeType) {
        this.routeType = routeType;
    }

    public List<Integer> getNodeIds() {
        return nodeIds;
    }

    public void setNodeIds(List<Integer> nodeIds) {
        this.nodeIds = nodeIds;
    }

    public List<String> getNodeNames() {
        return nodeNames;
    }

    public void setNodeNames(List<String> nodeNames) {
        this.nodeNames = nodeNames;
    }

    public Double getTotalDistance() {
        return totalDistance;
    }

    public void setTotalDistance(Double totalDistance) {
        this.totalDistance = totalDistance;
    }

    public Double getEstimatedMinutes() {
        return estimatedMinutes;
    }

    public void setEstimatedMinutes(Double estimatedMinutes) {
        this.estimatedMinutes = estimatedMinutes;
    }

    public Double getAverageHeat() {
        return averageHeat;
    }

    public void setAverageHeat(Double averageHeat) {
        this.averageHeat = averageHeat;
    }

    public Double getAverageShade() {
        return averageShade;
    }

    public void setAverageShade(Double averageShade) {
        this.averageShade = averageShade;
    }

    public Double getAverageTreeDensity() {
        return averageTreeDensity;
    }

    public void setAverageTreeDensity(Double averageTreeDensity) {
        this.averageTreeDensity = averageTreeDensity;
    }

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public Integer getHopCount() {
        return hopCount;
    }

    public void setHopCount(Integer hopCount) {
        this.hopCount = hopCount;
    }
}
