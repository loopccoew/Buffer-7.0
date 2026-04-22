"""
visualization.py - Graph Visualization Module
==============================================
Renders network graphs with:
  - Color-coded risk levels
  - Highlighted attack paths
  - Node labels showing vulnerability scores
  - Algorithm comparison plots
Uses matplotlib + NetworkX drawing utilities.
"""

import matplotlib
matplotlib.use('Agg')   # Non-interactive backend for Streamlit compatibility
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import networkx as nx
import numpy as np
from typing import Optional


# Color scheme for risk levels
RISK_COLORS = {
    'CRITICAL': '#FF2D2D',
    'HIGH':     '#FF8C00',
    'MEDIUM':   '#FFD700',
    'LOW':      '#32CD32',
    'DEFAULT':  '#4A90D9',
    'COMPROMISED': '#8B4513',
    'PATH':     '#FF4500'
}


def get_node_colors(G: nx.DiGraph, risk_scores: Optional[dict] = None,
                    highlighted_path: Optional[list] = None) -> list:
    """
    Determine node colors based on risk score and path highlighting.

    Color priority:
    1. Compromised nodes -> dark red
    2. Nodes on attack path -> orange-red
    3. Risk score gradient (normalized 0-100 from ai_module)
    4. Default blue
    """
    colors = []
    path_set = set(highlighted_path) if highlighted_path else set()

    for node in G.nodes():
        if G.nodes[node].get('compromised', False):
            colors.append(RISK_COLORS['COMPROMISED'])
        elif node in path_set:
            colors.append(RISK_COLORS['PATH'])
        elif risk_scores and node in risk_scores:
            score = risk_scores[node]
            if score >= 75:
                colors.append(RISK_COLORS['CRITICAL'])
            elif score >= 50:
                colors.append(RISK_COLORS['HIGH'])
            elif score >= 25:
                colors.append(RISK_COLORS['MEDIUM'])
            else:
                colors.append(RISK_COLORS['LOW'])
        else:
            colors.append(RISK_COLORS['DEFAULT'])

    return colors


def draw_network_graph(G: nx.DiGraph,
                       title: str = "Cyber Attack Network",
                       highlighted_path: Optional[list] = None,
                       risk_scores: Optional[dict] = None,
                       show_weights: bool = True,
                       figsize: tuple = (14, 9)) -> plt.Figure:
    """
    Draw the network graph with risk visualization.
    
    Args:
        G: Directed graph
        title: Plot title
        highlighted_path: List of node IDs to highlight as attack path
        risk_scores: {node_id: normalized_score 0-100} for color coding
        show_weights: Whether to show edge weight labels
        figsize: Figure dimensions
    
    Returns:
        matplotlib Figure object
    """
    fig, ax = plt.subplots(figsize=figsize, facecolor='#0D1117')
    ax.set_facecolor('#0D1117')

    # Use spring layout for natural clustering, fixed seed for reproducibility
    pos = nx.spring_layout(G, k=2.5, seed=42, iterations=50)

    # Node styling
    node_colors = get_node_colors(G, risk_scores, highlighted_path)
    node_sizes = []
    for node in G.nodes():
        vuln = G.nodes[node].get('vulnerability', 5)
        size = 800 + vuln * 120   # Bigger = more vulnerable
        node_sizes.append(size)

    # Draw edges (non-path edges first)
    path_set = set()
    path_edges = []
    if highlighted_path:
        valid_path = [n for n in highlighted_path if n in G.nodes()]
        path_set = set(zip(valid_path[:-1], valid_path[1:]))
        path_edges = [e for e in list(path_set) if G.has_edge(*e)]

    non_path_edges = [(u, v) for u, v in G.edges() if (u, v) not in path_set]

    # Draw non-highlighted edges
    nx.draw_networkx_edges(
        G, pos,
        edgelist=non_path_edges,
        edge_color='#3A3F5C',
        arrows=True,
        arrowsize=15,
        arrowstyle='-|>',
        width=1.2,
        ax=ax,
        connectionstyle='arc3,rad=0.1'
    )

    # Draw highlighted attack path edges
    if path_edges:
        nx.draw_networkx_edges(
            G, pos,
            edgelist=path_edges,
            edge_color='#FF4500',
            arrows=True,
            arrowsize=25,
            arrowstyle='-|>',
            width=3.5,
            ax=ax,
            connectionstyle='arc3,rad=0.1'
        )

    # Draw nodes
    nx.draw_networkx_nodes(
        G, pos,
        node_color=node_colors,
        node_size=node_sizes,
        alpha=0.9,
        ax=ax
    )

    # Node labels (short names)
    labels = {}
    for node in G.nodes():
        label = G.nodes[node].get('label', str(node))
        vuln = G.nodes[node].get('vulnerability', 5)
        # Abbreviate long labels
        short = label[:10] + '..' if len(label) > 12 else label
        labels[node] = f"{short}\n(v={vuln})"

    nx.draw_networkx_labels(
        G, pos, labels,
        font_size=7,
        font_color='white',
        font_weight='bold',
        ax=ax
    )

    # Edge weight labels
    if show_weights:
        edge_labels = {(u, v): G[u][v].get('weight', 1) for u, v in G.edges()}
        nx.draw_networkx_edge_labels(
            G, pos, edge_labels,
            font_size=7,
            font_color='#AAAAAA',
            bbox=dict(alpha=0),
            ax=ax
        )

    # Legend
    legend_elements = [
        mpatches.Patch(color=RISK_COLORS['PATH'],        label='Attack Path'),
        mpatches.Patch(color=RISK_COLORS['COMPROMISED'], label='Compromised'),
        mpatches.Patch(color=RISK_COLORS['CRITICAL'],    label='Critical Risk'),
        mpatches.Patch(color=RISK_COLORS['HIGH'],        label='High Risk'),
        mpatches.Patch(color=RISK_COLORS['MEDIUM'],      label='Medium Risk'),
        mpatches.Patch(color=RISK_COLORS['LOW'],         label='Low Risk'),
    ]
    ax.legend(
        handles=legend_elements,
        loc='upper left',
        facecolor='#1E2130',
        edgecolor='#3A3F5C',
        labelcolor='white',
        fontsize=9
    )

    ax.set_title(title, color='white', fontsize=14, fontweight='bold', pad=15)
    ax.axis('off')
    plt.tight_layout()
    return fig


def draw_bfs_levels(G: nx.DiGraph, bfs_result: dict,
                    source: int) -> plt.Figure:
    """
    Visualize BFS level-by-level spread as a layered diagram.
    Shows how attack propagates outward from source in waves.
    """
    fig, ax = plt.subplots(figsize=(14, 7), facecolor='#0D1117')
    ax.set_facecolor('#0D1117')

    levels = bfs_result.get('levels', {})
    if not levels:
        ax.text(0.5, 0.5, 'No BFS data', color='white', ha='center',
                transform=ax.transAxes)
        return fig

    # Assign positions: x = level, y = distributed vertically
    pos = {}
    level_colors = {}

    # Color gradient from green (source) to red (deep levels)
    max_level = max(levels.keys()) if levels else 1
    cmap = plt.cm.RdYlGn_r

    for level, nodes in levels.items():
        n = len(nodes)
        for i, node in enumerate(nodes):
            y = (i - n / 2) * 1.5
            pos[node] = (level * 3, y)
            color_val = level / max(max_level, 1)
            level_colors[node] = cmap(color_val)

    # Draw edges
    nx.draw_networkx_edges(
        G, pos,
        edge_color='#3A3F5C',
        arrows=True,
        arrowsize=15,
        ax=ax,
        width=1.0
    )

    # Draw nodes with level colors
    for node in G.nodes():
        if node in pos:
            nx.draw_networkx_nodes(
                G, pos,
                nodelist=[node],
                node_color=[level_colors.get(node, '#4A90D9')],
                node_size=700,
                ax=ax
            )

    # Labels
    labels = {n: G.nodes[n].get('label', str(n))[:8] for n in G.nodes() if n in pos}
    nx.draw_networkx_labels(G, pos, labels, font_size=7,
                            font_color='white', ax=ax)

    # Level annotations
    for level in levels.keys():
        ax.text(level * 3, -(max(len(v) for v in levels.values())) - 1.5,
                f"Level {level}", ha='center', va='center',
                color='#AAAAAA', fontsize=9)

    ax.set_title(f"BFS Attack Spread from Node {source} (Level-by-Level)",
                 color='white', fontsize=13, fontweight='bold')
    ax.axis('off')
    plt.tight_layout()
    return fig


def draw_algorithm_comparison(G: nx.DiGraph,
                               dijkstra_result: dict,
                               astar_result: dict) -> plt.Figure:
    """
    Side-by-side comparison of Dijkstra vs A* paths and efficiency.
    """
    fig, axes = plt.subplots(1, 2, figsize=(16, 7), facecolor='#0D1117')
    fig.patch.set_facecolor('#0D1117')

    pos = nx.spring_layout(G, k=2.5, seed=42)

    for ax, result, title, color in [
        (axes[0], dijkstra_result, "Dijkstra's Algorithm", '#00BFFF'),
        (axes[1], astar_result, "A* Algorithm", '#FF6347')
    ]:
        ax.set_facecolor('#0D1117')
        path = result.get('path', [])
        path_edges = list(zip(path[:-1], path[1:])) if path else []

        # Draw all edges
        nx.draw_networkx_edges(G, pos, edge_color='#2A2F4C',
                               arrows=True, ax=ax, width=1.0)

        # Draw path edges
        if path_edges:
            nx.draw_networkx_edges(G, pos, edgelist=path_edges,
                                   edge_color=color, arrows=True,
                                   width=3.5, ax=ax)

        # Node colors
        node_colors = [
            color if n in path else '#2A3050'
            for n in G.nodes()
        ]
        nx.draw_networkx_nodes(G, pos, node_color=node_colors,
                               node_size=600, ax=ax, alpha=0.9)

        labels = {n: G.nodes[n].get('label', str(n))[:8] for n in G.nodes()}
        nx.draw_networkx_labels(G, pos, labels, font_size=7,
                                font_color='white', ax=ax)

        cost = result.get('cost', 'N/A')
        explored = result.get('nodes_explored', 'N/A')
        ax.set_title(
            f"{title}\nPath Cost: {cost} | Nodes Explored: {explored}",
            color='white', fontsize=11, fontweight='bold'
        )
        ax.axis('off')

    plt.suptitle("Algorithm Comparison: Dijkstra vs A*",
                 color='white', fontsize=14, fontweight='bold', y=1.02)
    plt.tight_layout()
    return fig


def draw_risk_bar_chart(risk_data: dict, G: nx.DiGraph,
                        top_n: int = 10) -> plt.Figure:
    """
    Bar chart of top N most at-risk nodes.
    """
    fig, ax = plt.subplots(figsize=(12, 6), facecolor='#0D1117')
    ax.set_facecolor('#161B22')

    ranked = risk_data.get('ranked_nodes', [])[:top_n]
    if not ranked:
        return fig

    nodes = [G.nodes[n].get('label', str(n))[:12] for n, _ in ranked]
    scores = [s for _, s in ranked]
    colors = [
        RISK_COLORS['CRITICAL'] if s >= 75 else
        RISK_COLORS['HIGH'] if s >= 50 else
        RISK_COLORS['MEDIUM'] if s >= 25 else
        RISK_COLORS['LOW']
        for s in scores
    ]

    bars = ax.barh(nodes[::-1], scores[::-1], color=colors[::-1],
                   edgecolor='#3A3F5C', linewidth=0.5)

    for bar, score in zip(bars, scores[::-1]):
        ax.text(bar.get_width() + 0.5, bar.get_y() + bar.get_height() / 2,
                f'{score:.1f}', va='center', ha='left',
                color='white', fontsize=9)

    ax.set_xlabel('Risk Score (0-100)', color='#AAAAAA')
    ax.set_title('Top At-Risk Nodes', color='white',
                 fontsize=13, fontweight='bold')
    ax.tick_params(colors='#AAAAAA')
    ax.spines['bottom'].set_color('#3A3F5C')
    ax.spines['left'].set_color('#3A3F5C')
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.set_xlim(0, 115)

    plt.tight_layout()
    return fig
