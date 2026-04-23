"""
graph.py - Core Graph Representation Module
============================================
Represents network topology as a weighted directed graph.
Nodes = devices/systems, Edges = connections with attack cost/vulnerability weights.
Uses NetworkX for graph operations.
"""

import networkx as nx
import random


def build_sample_graph() -> nx.DiGraph:
    """
    Build a realistic sample network topology for demonstration.
    
    Node attributes:
        - vulnerability (0-10): How easy it is to exploit this node
        - label: Human-readable name
    
    Edge attributes:
        - weight: Attack cost (lower = easier to traverse)
    
    Returns:
        nx.DiGraph: Directed weighted graph
    """
    G = nx.DiGraph()

    # ------------------------------------------------------------------
    # Define nodes: (node_id, vulnerability_score, label)
    # ------------------------------------------------------------------
    nodes = [
        (0,  3, "Internet"),
        (1,  7, "Firewall"),
        (2,  5, "DMZ Server"),
        (3,  8, "Web Server"),
        (4,  6, "App Server"),
        (5,  9, "DB Server"),
        (6,  4, "Mail Server"),
        (7,  7, "Internal LAN"),
        (8,  8, "Admin PC"),
        (9, 10, "Domain Controller"),
        (10, 6, "Backup Server"),
        (11, 5, "VPN Gateway"),
        (12, 9, "HR Database"),
        (13, 7, "Finance System"),
        (14, 3, "Monitoring"),
    ]

    for node_id, vuln, label in nodes:
        G.add_node(node_id, vulnerability=vuln, label=label, compromised=False)

    # ------------------------------------------------------------------
    # Define edges: (src, dst, attack_cost)
    # Lower attack cost = attacker can traverse more easily
    # ------------------------------------------------------------------
    edges = [
        (0,  1,  8),   # Internet -> Firewall (hard to bypass)
        (0,  2,  5),   # Internet -> DMZ
        (1,  2,  4),   # Firewall -> DMZ
        (1,  11, 6),   # Firewall -> VPN
        (2,  3,  3),   # DMZ -> Web Server
        (2,  6,  4),   # DMZ -> Mail Server
        (3,  4,  2),   # Web Server -> App Server
        (3,  7,  5),   # Web Server -> Internal LAN
        (4,  5,  3),   # App Server -> DB Server
        (4,  7,  2),   # App Server -> Internal LAN
        (6,  7,  4),   # Mail Server -> Internal LAN
        (7,  8,  2),   # LAN -> Admin PC
        (7,  9,  4),   # LAN -> Domain Controller
        (7, 10,  3),   # LAN -> Backup Server
        (7, 14,  2),   # LAN -> Monitoring
        (8,  9,  1),   # Admin PC -> DC (high privilege)
        (9, 12,  2),   # DC -> HR DB
        (9, 13,  2),   # DC -> Finance
        (10, 5,  3),   # Backup -> DB
        (11, 7,  3),   # VPN -> Internal LAN
        (12, 13, 4),   # HR DB -> Finance
        (5, 12,  2),   # DB -> HR DB (lateral)
        (14, 9,  3),   # Monitoring -> DC (pivot)
    ]

    for src, dst, cost in edges:
        G.add_edge(src, dst, weight=cost)

    return G


def add_node(G: nx.DiGraph, node_id: int, vulnerability: int, label: str) -> None:
    """Add a new node to the graph."""
    G.add_node(node_id, vulnerability=vulnerability, label=label, compromised=False)


def add_edge(G: nx.DiGraph, src: int, dst: int, weight: int) -> None:
    """Add a directed edge with attack cost weight."""
    G.add_edge(src, dst, weight=weight)


def mark_compromised(G: nx.DiGraph, node_id: int) -> None:
    """
    Mark a node as compromised and increase neighbor edge weights
    (defenders respond by hardening adjacent systems).
    """
    G.nodes[node_id]['compromised'] = True
    # Neighbors get harder to reach as defenders react
    for neighbor in G.successors(node_id):
        current_weight = G[node_id][neighbor].get('weight', 5)
        G[node_id][neighbor]['weight'] = min(current_weight + 2, 20)


def get_node_labels(G: nx.DiGraph) -> dict:
    """Return {node_id: label} mapping for visualization."""
    return {n: G.nodes[n].get('label', str(n)) for n in G.nodes()}


def get_vulnerability_map(G: nx.DiGraph) -> dict:
    """Return {node_id: vulnerability_score} mapping."""
    return {n: G.nodes[n].get('vulnerability', 5) for n in G.nodes()}


def build_custom_graph(nodes_input: list, edges_input: list) -> nx.DiGraph:
    """
    Build a graph from user-provided node and edge data.
    
    Args:
        nodes_input: List of (node_id, vulnerability, label)
        edges_input: List of (src, dst, weight)
    
    Returns:
        nx.DiGraph
    """
    G = nx.DiGraph()
    for node_id, vuln, label in nodes_input:
        G.add_node(node_id, vulnerability=vuln, label=label, compromised=False)
    for src, dst, weight in edges_input:
        G.add_edge(src, dst, weight=weight)
    return G


def validate_custom_graph(nodes_input: list, edges_input: list) -> tuple:
    """
    Validate node and edge lists from the dropdown-based Custom Graph Builder
    before calling build_custom_graph().

    The UI's dropdown builder guarantees names are non-empty strings and
    vulnerability/cost values are integers from fixed option lists, so this
    function focuses on structural problems that dropdowns cannot prevent:
      - Fewer than 2 nodes (no path is possible)
      - Duplicate node names (would collapse into one node silently)
      - Self-loop edges (src == dst)
      - Edges referencing names not present in the node list

    Args:
        nodes_input: list of dicts {'name': str, 'vuln': int}
                     — matches st.session_state.custom_nodes format.
        edges_input: list of dicts {'src': str, 'dst': str, 'cost': int}
                     — matches st.session_state.custom_edges format.

    Returns:
        (is_valid: bool, errors: list[str])
        errors is empty when is_valid is True.
    """
    errors = []
    node_names = [n['name'] for n in nodes_input]

    if len(node_names) < 2:
        errors.append("At least 2 nodes are required to simulate an attack path.")

    # Duplicate node names produce silent ID collisions
    seen = set()
    for name in node_names:
        if name in seen:
            errors.append(f"Duplicate node name: '{name}'. Each device must be unique.")
        seen.add(name)

    name_set = set(node_names)
    for edge in edges_input:
        src, dst = edge['src'], edge['dst']
        if src == dst:
            errors.append(f"Self-loop detected: '{src}' → '{src}'. "
                          "An attacker cannot pivot from a node to itself.")
        if src not in name_set:
            errors.append(f"Edge source '{src}' is not in the node list.")
        if dst not in name_set:
            errors.append(f"Edge destination '{dst}' is not in the node list.")

    return (len(errors) == 0, errors)
