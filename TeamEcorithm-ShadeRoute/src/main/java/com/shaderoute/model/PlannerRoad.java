package com.shaderoute.model;

/**
 * Represents a road segment evaluated for tree plantation priority.
 */
public class PlannerRoad {
    private Integer fromNodeId;
    private Integer toNodeId;
    private String fromNodeName;
    private String toNodeName;
    private Double heat;
    private Double treeDensity;
    private Integer importance;
    private Double priorityScore;

    public PlannerRoad(Integer fromNodeId, Integer toNodeId, String fromNodeName,
                       String toNodeName, Double heat, Double treeDensity,
                       Integer importance, Double priorityScore) {
        this.fromNodeId = fromNodeId;
        this.toNodeId = toNodeId;
        this.fromNodeName = fromNodeName;
        this.toNodeName = toNodeName;
        this.heat = heat;
        this.treeDensity = treeDensity;
        this.importance = importance;
        this.priorityScore = priorityScore;
    }

    // Getters
    public Integer getFromNodeId() {
        return fromNodeId;
    }

    public Integer getToNodeId() {
        return toNodeId;
    }

    public String getFromNodeName() {
        return fromNodeName;
    }

    public String getToNodeName() {
        return toNodeName;
    }

    public Double getHeat() {
        return heat;
    }

    public Double getTreeDensity() {
        return treeDensity;
    }

    public Integer getImportance() {
        return importance;
    }

    public Double getPriorityScore() {
        return priorityScore;
    }

    @Override
    public String toString() {
        return "PlannerRoad{" +
                fromNodeName + " -> " + toNodeName +
                ", heat=" + heat +
                ", trees=" + treeDensity +
                ", priority=" + String.format("%.2f", priorityScore) +
                '}';
    }
}
