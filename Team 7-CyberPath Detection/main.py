"""
main.py - Backend Runner & Demonstration Script
================================================
Run this to see all algorithms in action without the UI.

Usage:
    python main.py

This script demonstrates:
  1. Graph construction
  2. BFS / DFS / Dijkstra / A* on sample network
  3. Risk analysis
  4. Blockchain logging
  5. Algorithm comparisons
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from graph import build_sample_graph, get_node_labels
from dsa_algorithms import (
    bfs_attack_spread, bfs_path,
    dfs_all_paths, dfs_exploration,
    dijkstra_shortest_path, astar_attack_path,
    compare_bfs_dfs, compare_dijkstra_astar,
    get_path_details
)
from ai_module import (
    compute_risk_scores, identify_critical_nodes,
    get_attack_surface
)
from blockchain import AttackBlockchain, classify_path_risk
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt


def print_separator(title: str = "") -> None:
    width = 70
    print("\n" + "=" * width)
    if title:
        print(f"  {title}")
        print("=" * width)


def print_path(path: list, G, title: str = "") -> None:
    if title:
        print(f"\n  {title}")
    if not path:
        print("  ⚠️  No path found")
        return
    labels = get_node_labels(G)
    path_str = " → ".join(labels.get(n, str(n)) for n in path)
    print(f"  Path: {path_str}")
    print(f"  Length: {len(path)} nodes, {len(path) - 1} hops")


def run_demo():
    """Full demonstration of all system components."""

    print("\n" + "🔐 " * 20)
    print("  DSA-Focused Cyber Attack Path Prediction System")
    print("  Demonstrating: BFS | DFS | Dijkstra | A* | Risk Analysis | Blockchain")
    print("🔐 " * 20)

    # ---------------------------------------------------------------
    # Build Graph
    # ---------------------------------------------------------------
    print_separator("1. BUILDING NETWORK GRAPH")
    G = build_sample_graph()
    labels = get_node_labels(G)
    print(f"  Nodes: {G.number_of_nodes()}")
    print(f"  Edges: {G.number_of_edges()}")
    print(f"  Nodes: {list(labels.values())}")

    # Demo: source = Internet (0), target = Domain Controller (9)
    SOURCE, TARGET = 0, 9

    print(f"\n  Attacker Entry: {labels[SOURCE]} (node {SOURCE})")
    print(f"  Attack Target:  {labels[TARGET]} (node {TARGET})")

    # ---------------------------------------------------------------
    # BFS
    # ---------------------------------------------------------------
    print_separator("2. BFS - BREADTH-FIRST SEARCH (Attack Spread)")
    bfs_result = bfs_attack_spread(G, SOURCE)
    print(f"  Data Structure: Queue (deque)")
    print(f"  Visit order: {[labels.get(n, n) for n in bfs_result['visited_order']]}")
    print(f"  Levels reached: {len(bfs_result['levels'])}")
    for level, nodes in bfs_result['levels'].items():
        print(f"    Level {level}: {[labels.get(n, n) for n in nodes]}")

    bfs_p = bfs_path(G, SOURCE, TARGET)
    print_path(bfs_p, G, f"BFS Shortest Path to {labels[TARGET]}")

    # ---------------------------------------------------------------
    # DFS
    # ---------------------------------------------------------------
    print_separator("3. DFS - DEPTH-FIRST SEARCH (All Attack Paths)")
    dfs_paths = dfs_all_paths(G, SOURCE, TARGET, max_paths=8)
    print(f"  Data Structure: Stack (explicit)")
    print(f"  Paths found: {len(dfs_paths)}")
    for i, path in enumerate(dfs_paths[:4], 1):
        path_str = " → ".join(labels.get(n, str(n)) for n in path)
        print(f"    Path {i} ({len(path)-1} hops): {path_str}")
    if len(dfs_paths) > 4:
        print(f"    ... and {len(dfs_paths) - 4} more paths")

    # ---------------------------------------------------------------
    # Dijkstra
    # ---------------------------------------------------------------
    print_separator("4. DIJKSTRA - MINIMUM COST ATTACK PATH")
    dijk = dijkstra_shortest_path(G, SOURCE, TARGET)
    print(f"  Data Structure: Min-Heap (Priority Queue)")
    print(f"  Minimum cost: {dijk['cost']}")
    print_path(dijk['path'], G, "Dijkstra Optimal Path")
    print(f"  Path details:")
    for step in get_path_details(G, dijk['path']):
        cost_str = f" --[cost:{step.get('edge_cost','?')}]-->" if 'edge_cost' in step else " (TARGET)"
        print(f"    {step['label']} (vuln={step['vulnerability']}){cost_str}")

    # ---------------------------------------------------------------
    # A*
    # ---------------------------------------------------------------
    print_separator("5. A* ALGORITHM - HEURISTIC ATTACK PATH")
    astar = astar_attack_path(G, SOURCE, TARGET)
    print(f"  Data Structure: Min-Heap on f(n)=g(n)+h(n)")
    print(f"  Heuristic: h(n) = hop_distance - vulnerability_bonus")
    print(f"  Path cost: {astar['cost']}")
    print(f"  Nodes explored: {astar['nodes_explored']}")
    print_path(astar['path'], G, "A* Optimal Path")

    # ---------------------------------------------------------------
    # Algorithm Comparisons
    # ---------------------------------------------------------------
    print_separator("6. ALGORITHM COMPARISONS")
    bfs_dfs = compare_bfs_dfs(G, SOURCE, TARGET)
    print("  BFS vs DFS:")
    print(f"    BFS: {bfs_dfs['comparison']['bfs_strategy']}")
    print(f"    DFS: {bfs_dfs['comparison']['dfs_strategy']}")
    print(f"    BFS found path of {bfs_dfs['bfs_hops']} hops")
    print(f"    DFS found {bfs_dfs['dfs_path_count']} unique paths")

    dijk_astar = compare_dijkstra_astar(G, SOURCE, TARGET)
    print("\n  Dijkstra vs A*:")
    print(f"    {dijk_astar['comparison']['efficiency']}")
    print(f"    Paths identical: {dijk_astar['paths_match']}")
    print(f"    Costs identical: {dijk_astar['costs_match']}")

    # ---------------------------------------------------------------
    # Risk Analysis
    # ---------------------------------------------------------------
    print_separator("7. RISK ANALYSIS (Graph Theory)")
    risk_data = compute_risk_scores(G)
    critical = identify_critical_nodes(G, top_n=5)

    print("  Top 5 Riskiest Nodes:")
    for node_id, score in risk_data['ranked_nodes'][:5]:
        print(f"    {labels.get(node_id, node_id)}: Risk={score:.1f}/100 "
              f"(vuln={G.nodes[node_id]['vulnerability']})")

    print("\n  Critical Nodes to Secure:")
    for rec in critical['recommendations']:
        print(f"    {rec}")

    surface = get_attack_surface(G)
    print(f"\n  Network Stats:")
    print(f"    Avg Vulnerability: {surface['avg_vulnerability']}/10")
    print(f"    Network Density: {surface['network_density']}")
    print(f"    High-Vuln Nodes: {len(surface['high_vulnerability_nodes'])}")

    # ---------------------------------------------------------------
    # Blockchain Logging
    # ---------------------------------------------------------------
    print_separator("8. BLOCKCHAIN ATTACK LOG")
    blockchain = AttackBlockchain()

    # Log all our attack events
    events = [
        (bfs_p,        "BFS"),
        (dijk['path'], "Dijkstra"),
        (astar['path'], "A*"),
    ]

    for path, algo in events:
        if path:
            risk = classify_path_risk(path, G, None)
            blockchain.add_attack_log(
                attack_path=path,
                risk_level=risk,
                algorithm=algo,
                source_node=SOURCE,
                target_node=TARGET,
                path_cost=None
            )

    valid, issues = blockchain.is_chain_valid()
    stats = blockchain.get_statistics()

    print(f"  Chain Length: {len(blockchain)} blocks (including genesis)")
    print(f"  Chain Valid: {'✅ YES' if valid else '❌ NO'}")
    print(f"  Total Events: {stats['total_events']}")
    print(f"  Algorithm Distribution: {stats['algorithm_usage']}")
    print(f"  Risk Distribution: {stats['risk_distribution']}")

    print("\n  Recent Blocks:")
    for entry in blockchain.get_attack_history()[-3:]:
        path_str = " → ".join(str(n) for n in entry['path'])
        print(f"    Block {entry['block_index']}: [{entry['algorithm']}] "
              f"{path_str} | {entry['risk_level']} | {entry['hash']}")

    # ---------------------------------------------------------------
    # Save Visualization
    # ---------------------------------------------------------------
    print_separator("9. SAVING VISUALIZATIONS")
    try:
        from visualization import draw_network_graph, draw_risk_bar_chart

        fig1 = draw_network_graph(
            G,
            title="Network Graph with Dijkstra Attack Path",
            highlighted_path=dijk['path'],
            risk_scores=risk_data['normalized_scores']
        )
        fig1.savefig('network_graph.png', dpi=120, bbox_inches='tight',
                     facecolor='#0D1117')
        plt.close(fig1)
        print("  ✅ Saved: network_graph.png")

        fig2 = draw_risk_bar_chart(risk_data, G)
        fig2.savefig('risk_chart.png', dpi=120, bbox_inches='tight',
                     facecolor='#0D1117')
        plt.close(fig2)
        print("  ✅ Saved: risk_chart.png")

    except Exception as e:
        print(f"  ⚠️  Visualization error: {e}")

    print_separator()
    print("  ✅ Demo Complete! Run 'streamlit run ui.py' for the interactive UI.")
    print("=" * 70 + "\n")


if __name__ == "__main__":
    run_demo()
