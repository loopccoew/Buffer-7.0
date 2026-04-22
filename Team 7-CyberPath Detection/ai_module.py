"""
ai_module.py - Risk Analysis & Graph Theory Module
====================================================
Computes node risk using graph-theoretic measures:
  - Degree centrality
  - Betweenness centrality
  - Composite risk scores
  - Critical node identification
  - Dynamic risk updates after compromise
"""

import networkx as nx
from typing import Optional


def compute_centrality(G: nx.DiGraph) -> dict:
    """
    Compute degree and betweenness centrality for all nodes.
    
    DEGREE CENTRALITY: Fraction of nodes a node is directly connected to.
    - High degree = more attack entry/exit points = higher risk.
    - Formula: degree(v) / (n-1)
    
    BETWEENNESS CENTRALITY: Fraction of shortest paths that pass through a node.
    - High betweenness = critical bottleneck in network = if compromised,
      attacker gains access to many paths.
    - Formula: sum of sigma(s,t|v) / sigma(s,t) for all s,t pairs
    
    TIME COMPLEXITY: Betweenness = O(VE) for unweighted, O(VE + V^2 log V) weighted
    
    Returns:
        dict with 'in_degree', 'out_degree', 'betweenness', 'combined'
    """
    n = len(G.nodes())
    if n <= 1:
        return {
            'in_degree': {}, 'out_degree': {},
            'betweenness': {}, 'combined': {}
        }

    # In-degree centrality (how many nodes can reach this node)
    in_deg = nx.in_degree_centrality(G)

    # Out-degree centrality (how many nodes this can reach)
    out_deg = nx.out_degree_centrality(G)

    # Betweenness centrality (bottleneck importance)
    # normalized=True gives values in [0, 1]
    betweenness = nx.betweenness_centrality(G, normalized=True, weight='weight')

    # Combined centrality = average of in-degree, out-degree, betweenness
    combined = {}
    for node in G.nodes():
        combined[node] = (in_deg.get(node, 0) +
                          out_deg.get(node, 0) +
                          betweenness.get(node, 0)) / 3.0

    return {
        'in_degree': in_deg,
        'out_degree': out_deg,
        'betweenness': betweenness,
        'combined': combined
    }


def compute_risk_scores(G: nx.DiGraph) -> dict:
    """
    Compute composite risk score for each node.
    
    RISK FORMULA:
        Risk(v) = vulnerability(v) × (degree(v) + 1) × (centrality(v) + 0.1)
    
    Rationale:
        - vulnerability: intrinsic weakness of the node
        - degree: more connections = more attack surface
        - centrality: critical nodes have outsized impact when compromised
        - +1 and +0.1 prevent zero-multiplication edge cases
    
    Returns:
        dict with 'raw_scores', 'normalized_scores', 'ranked_nodes'
    """
    centrality = compute_centrality(G)
    combined_centrality = centrality['combined']

    raw_scores = {}
    for node in G.nodes():
        vuln = G.nodes[node].get('vulnerability', 5)
        degree = G.degree(node)   # Total in + out degree
        cent = combined_centrality.get(node, 0)

        # Core risk formula
        raw_scores[node] = vuln * (degree + 1) * (cent + 0.1)

    # Normalize to [0, 100] scale for readability
    max_score = max(raw_scores.values()) if raw_scores else 1
    normalized = {
        node: round((score / max_score) * 100, 2)
        for node, score in raw_scores.items()
    }

    # Rank nodes from highest to lowest risk
    ranked = sorted(normalized.items(), key=lambda x: x[1], reverse=True)

    return {
        'raw_scores': raw_scores,
        'normalized_scores': normalized,
        'ranked_nodes': ranked,   # [(node_id, score), ...]
        'centrality_data': centrality
    }


def identify_critical_nodes(G: nx.DiGraph, top_n: int = 5) -> dict:
    """
    Identify the most critical nodes that should be secured.
    
    Critical nodes are those where compromise would have maximum impact:
    1. High risk score (vulnerability × degree × centrality)
    2. High betweenness (lie on many attack paths)
    3. High vulnerability
    
    Args:
        G: Graph
        top_n: Number of critical nodes to return
    
    Returns:
        dict with 'critical_nodes', 'recommendations'
    """
    risk_data = compute_risk_scores(G)
    centrality = risk_data['centrality_data']
    ranked = risk_data['ranked_nodes']

    critical = []
    for node_id, risk_score in ranked[:top_n]:
        node_data = G.nodes[node_id]
        critical.append({
            'node_id': node_id,
            'label': node_data.get('label', str(node_id)),
            'risk_score': risk_score,
            'vulnerability': node_data.get('vulnerability', 5),
            'betweenness': round(centrality['betweenness'].get(node_id, 0), 4),
            'degree': G.degree(node_id),
            'compromised': node_data.get('compromised', False)
        })

    # Generate recommendations
    recommendations = []
    for node in critical:
        rec = f"Secure '{node['label']}' (Risk: {node['risk_score']:.1f}/100)"
        if node['betweenness'] > 0.1:
            rec += f" — Critical bottleneck on {node['betweenness']:.0%} of paths"
        if node['vulnerability'] >= 8:
            rec += f" — CRITICAL vulnerability score: {node['vulnerability']}/10"
        recommendations.append(rec)

    return {
        'critical_nodes': critical,
        'recommendations': recommendations,
        'risk_data': risk_data
    }


def update_risk_after_compromise(G: nx.DiGraph, compromised_node: int) -> dict:
    """
    Dynamically update risk scores after a node is compromised.
    
    When a node is compromised:
    1. Its neighbors face increased threat (attacker is now adjacent)
    2. Edge weights to neighbors increase (defenders respond)
    3. Risk scores are recomputed
    
    This models the dynamic nature of real cyber attacks where
    each compromise changes the threat landscape.
    
    Returns:
        dict with updated risk data and affected nodes
    """
    from graph import mark_compromised
    
    # Mark node as compromised and increase neighbor weights
    mark_compromised(G, compromised_node)

    # Increase vulnerability of immediate neighbors (pivot threat)
    affected = []
    for neighbor in G.successors(compromised_node):
        old_vuln = G.nodes[neighbor].get('vulnerability', 5)
        new_vuln = min(old_vuln + 2, 10)   # Cap at 10
        G.nodes[neighbor]['vulnerability'] = new_vuln
        affected.append({
            'node': neighbor,
            'label': G.nodes[neighbor].get('label', str(neighbor)),
            'old_vulnerability': old_vuln,
            'new_vulnerability': new_vuln
        })

    # Recompute risk with updated values
    new_risk = compute_risk_scores(G)

    return {
        'compromised_node': compromised_node,
        'affected_neighbors': affected,
        'updated_risk_scores': new_risk['normalized_scores'],
        'new_ranked_nodes': new_risk['ranked_nodes']
    }


def get_attack_surface(G: nx.DiGraph) -> dict:
    """
    Analyze the overall attack surface of the network.
    
    Returns summary statistics useful for security posture assessment.
    """
    vulns = [G.nodes[n].get('vulnerability', 5) for n in G.nodes()]
    risk_data = compute_risk_scores(G)

    avg_vuln = sum(vulns) / len(vulns) if vulns else 0
    high_vuln_nodes = [
        n for n in G.nodes()
        if G.nodes[n].get('vulnerability', 5) >= 7
    ]

    # Find entry points (nodes with no in-edges in the context of external access)
    entry_points = [n for n in G.nodes() if G.in_degree(n) == 0]

    # Find isolated nodes (no connections at all)
    isolated = list(nx.isolates(G.to_undirected()))

    return {
        'total_nodes': G.number_of_nodes(),
        'total_edges': G.number_of_edges(),
        'avg_vulnerability': round(avg_vuln, 2),
        'high_vulnerability_nodes': high_vuln_nodes,
        'entry_points': entry_points,
        'isolated_nodes': isolated,
        'network_density': round(nx.density(G), 4),
        'top_risk_nodes': risk_data['ranked_nodes'][:5]
    }


def get_chokepoint_on_path(G: nx.DiGraph, path: list) -> dict:
    """
    Identify the single most critical chokepoint on a given attack path.

    A chokepoint is the node whose removal would most disrupt attack routing —
    determined by betweenness centrality across the full graph. The source node
    is excluded because defenders cannot simply remove the attacker's entry point.

    Called by the Critical Security Warning Banner in ui.py after every
    successful path find (BFS / DFS / Dijkstra / A* single-algorithm mode).

    Args:
        G:    Directed graph (full network, not just the path subgraph).
        path: Ordered list of node IDs on the attack path (source → target).

    Returns:
        dict with keys:
            - 'node'        : node ID of the chokepoint
            - 'label'       : human-readable name of the chokepoint
            - 'vulnerability': vulnerability score (0-10)
            - 'betweenness_pct': percentage of all shortest paths passing
                                  through this node (0.0 – 100.0)
    """
    if not path:
        return {}

    betweenness = compute_centrality(G)['betweenness']

    # Exclude the source node — the attacker already controls it.
    # If the path has only one node, fall back to that node.
    interior = path[1:] if len(path) > 1 else path

    chokepoint = max(interior, key=lambda n: betweenness.get(n, 0))

    return {
        'node': chokepoint,
        'label': G.nodes[chokepoint].get('label', str(chokepoint)),
        'vulnerability': G.nodes[chokepoint].get('vulnerability', 5),
        'betweenness_pct': round(betweenness.get(chokepoint, 0) * 100, 1),
    }
