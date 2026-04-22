package com.shaderoute.model;

/**
 * Response object containing all three route types for a given start/end pair.
 */
public class RouteResponse {
    private PathResult fastest;
    private PathResult coolest;
    private PathResult balanced;

    public RouteResponse(PathResult fastest, PathResult coolest, PathResult balanced) {
        this.fastest = fastest;
        this.coolest = coolest;
        this.balanced = balanced;
    }

    // Getters and Setters
    public PathResult getFastest() {
        return fastest;
    }

    public void setFastest(PathResult fastest) {
        this.fastest = fastest;
    }

    public PathResult getCoolest() {
        return coolest;
    }

    public void setCoolest(PathResult coolest) {
        this.coolest = coolest;
    }

    public PathResult getBalanced() {
        return balanced;
    }

    public void setBalanced(PathResult balanced) {
        this.balanced = balanced;
    }
}
