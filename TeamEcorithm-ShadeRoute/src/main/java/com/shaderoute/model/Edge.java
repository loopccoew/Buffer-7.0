package com.shaderoute.model;

/**
 * Represents a road/path segment between two nodes.
 * Contains metrics for different routing criteria.
 */
public class Edge {
    private Integer fromNodeId;
    private Integer toNodeId;
    private Double distance;        // meters
    private Double heat;            // 0-100 scale
    private Double pollution;       // 0-100 scale
    private Double shade;           // 0-100 scale (percentage)
    private Double treeDensity;     // 0-100 scale (trees per 100m)
    private Integer importance;     // 1-5 scale

    public Edge(Integer fromNodeId, Integer toNodeId, Double distance, 
                Double heat, Double pollution, Double shade, 
                Double treeDensity, Integer importance) {
        this.fromNodeId = fromNodeId;
        this.toNodeId = toNodeId;
        this.distance = distance;
        this.heat = heat;
        this.pollution = pollution;
        this.shade = shade;
        this.treeDensity = treeDensity;
        this.importance = importance;
    }

    // Getters and Setters
    public Integer getFromNodeId() {
        return fromNodeId;
    }

    public void setFromNodeId(Integer fromNodeId) {
        this.fromNodeId = fromNodeId;
    }

    public Integer getToNodeId() {
        return toNodeId;
    }

    public void setToNodeId(Integer toNodeId) {
        this.toNodeId = toNodeId;
    }

    public Double getDistance() {
        return distance;
    }

    public void setDistance(Double distance) {
        this.distance = distance;
    }

    public Double getHeat() {
        return heat;
    }

    public void setHeat(Double heat) {
        this.heat = heat;
    }

    public Double getPollution() {
        return pollution;
    }

    public void setPollution(Double pollution) {
        this.pollution = pollution;
    }

    public Double getShade() {
        return shade;
    }

    public void setShade(Double shade) {
        this.shade = shade;
    }

    public Double getTreeDensity() {
        return treeDensity;
    }

    public void setTreeDensity(Double treeDensity) {
        this.treeDensity = treeDensity;
    }

    public Integer getImportance() {
        return importance;
    }

    public void setImportance(Integer importance) {
        this.importance = importance;
    }

    @Override
    public String toString() {
        return "Edge{" +
                "from=" + fromNodeId +
                ", to=" + toNodeId +
                ", distance=" + distance +
                ", heat=" + heat +
                ", shade=" + shade +
                ", trees=" + treeDensity +
                '}';
    }
}
