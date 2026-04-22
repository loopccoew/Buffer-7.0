"""
ui.py - Interactive Streamlit UI
=================================
Clean, feature-rich UI for the DSA Cyber Attack Path Prediction system.

Run with: streamlit run ui.py

Features:
  - Load sample data or input custom graph
  - Select source/target nodes and algorithm
  - Run simulations with visual results
  - Risk analysis dashboard
  - Blockchain audit log
  - ML predictions toggle
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import streamlit as st
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import networkx as nx

# ─── Page Config (MUST be first Streamlit call) ───────────────────────────────
st.set_page_config(
    page_title="CyberPath DSA Analyzer",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ─── Imports ─────────────────────────────────────────────────────────────────
from graph import build_sample_graph, build_custom_graph, get_node_labels, validate_custom_graph
from dsa_algorithms import (
    bfs_attack_spread, bfs_path,
    dfs_all_paths,
    dijkstra_shortest_path,
    astar_attack_path,
    compare_bfs_dfs, compare_dijkstra_astar,
    get_path_details
)
from ai_module import (
    compute_risk_scores, identify_critical_nodes,
    get_attack_surface, update_risk_after_compromise,
    get_chokepoint_on_path
)
from blockchain import AttackBlockchain, classify_path_risk
from visualization import (
    draw_network_graph, draw_bfs_levels,
    draw_algorithm_comparison, draw_risk_bar_chart
)

# ─── Custom CSS ──────────────────────────────────────────────────────────────
st.markdown("""
<style>
    /* ── Global ── */
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@300;400;600;700&display=swap');

    .stApp {
        background: #0D1117;
        font-family: 'Inter', sans-serif;
    }

    /* ── Streamlit Header Fix ── */
    [data-testid="stHeader"] {
        background-color: #0D1117 !important;
    }
    [data-testid="stHeader"] * {
        color: #8B949E !important;
    }

    /* ── Header ── */
    .hero-header {
        background: linear-gradient(135deg, #0D1117 0%, #161B22 50%, #0D2137 100%);
        border: 1px solid #21262D;
        border-radius: 12px;
        padding: 28px 36px;
        margin-bottom: 24px;
        position: relative;
        overflow: hidden;
    }
    .hero-header::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: radial-gradient(ellipse at 70% 50%, rgba(0,120,255,0.08) 0%, transparent 70%);
    }
    .hero-title {
        font-family: 'JetBrains Mono', monospace;
        font-size: 1.9rem;
        font-weight: 700;
        color: #58A6FF;
        margin: 0;
        letter-spacing: -0.5px;
    }
    .hero-sub {
        color: #8B949E;
        font-size: 0.95rem;
        margin-top: 6px;
        font-weight: 300;
    }
    .hero-badges {
        margin-top: 12px;
    }
    .badge {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
        margin-right: 6px;
        font-family: 'JetBrains Mono', monospace;
    }
    .badge-dsa  { background: rgba(88,166,255,0.15); color: #58A6FF; border: 1px solid rgba(88,166,255,0.3); }
    .badge-ml   { background: rgba(163,113,247,0.15); color: #A371F7; border: 1px solid rgba(163,113,247,0.3); }
    .badge-chain{ background: rgba(46,160,67,0.15); color: #3FB950; border: 1px solid rgba(46,160,67,0.3); }

    /* ── Cards ── */
    .metric-card {
        background: #161B22;
        border: 1px solid #21262D;
        border-radius: 10px;
        padding: 18px 20px;
        margin-bottom: 12px;
    }
    .metric-card h4 {
        color: #8B949E;
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin: 0 0 8px 0;
        font-weight: 600;
    }
    .metric-card .value {
        color: #E6EDF3;
        font-size: 1.6rem;
        font-weight: 700;
        font-family: 'JetBrains Mono', monospace;
    }
    .metric-card .sub {
        color: #8B949E;
        font-size: 0.8rem;
        margin-top: 4px;
    }

    /* ── Section Headers ── */
    .section-header {
        font-family: 'JetBrains Mono', monospace;
        color: #58A6FF;
        font-size: 1rem;
        font-weight: 700;
        border-left: 3px solid #58A6FF;
        padding-left: 12px;
        margin: 20px 0 12px 0;
        letter-spacing: 0.5px;
    }

    /* ── Path Blocks ── */
    .path-block {
        background: #161B22;
        border: 1px solid #21262D;
        border-left: 4px solid #FF4500;
        border-radius: 8px;
        padding: 14px 18px;
        margin: 8px 0;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.88rem;
        color: #E6EDF3;
    }

    /* ── Risk Badges ── */
    .risk-critical { color: #FF2D2D; font-weight: 700; }
    .risk-high     { color: #FF8C00; font-weight: 700; }
    .risk-medium   { color: #FFD700; font-weight: 700; }
    .risk-low      { color: #32CD32; font-weight: 700; }

    /* ── Blockchain Block ── */
    .chain-block {
        background: #0D2137;
        border: 1px solid #1C4A6B;
        border-radius: 8px;
        padding: 12px 16px;
        margin: 6px 0;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.82rem;
        color: #7DD3FC;
    }
    .chain-block .block-hash {
        color: #3FB950;
        font-size: 0.75rem;
    }

    /* ── Critical Security Warning Banner ── */
    .critical-warning {
        background: rgba(139, 0, 0, 0.25);
        border: 2px solid #FF2D2D;
        border-radius: 10px;
        padding: 20px 24px;
        margin: 18px 0;
        font-family: 'JetBrains Mono', monospace;
    }
    .critical-warning .warn-title {
        color: #FF6B6B;
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 1px;
        margin-bottom: 12px;
    }
    .critical-warning .warn-path {
        color: #E6EDF3;
        font-size: 1.0rem;
        line-height: 1.8;
        margin-bottom: 14px;
    }
    .critical-warning .warn-chokepoint {
        color: #C9D1D9;
        font-size: 0.92rem;
        line-height: 1.7;
        border-top: 1px solid rgba(255,45,45,0.3);
        padding-top: 12px;
        margin-top: 4px;
    }
    .critical-warning .warn-chokepoint b {
        color: #FF6B6B;
    }

    /* ── Recommendation ── */
    .rec-item {
        background: #161B22;
        border: 1px solid #30363D;
        border-radius: 8px;
        padding: 10px 14px;
        margin: 6px 0;
        font-size: 0.88rem;
        color: #C9D1D9;
    }

    /* ── Tab Styling ── */
    .stTabs [data-baseweb="tab"] {
        color: #8B949E;
        font-family: 'JetBrains Mono', monospace;
        font-size: 0.85rem;
    }
    .stTabs [aria-selected="true"] {
        color: #58A6FF !important;
    }

    /* Streamlit default overrides */
    .stSelectbox label, .stSlider label, .stRadio label {
        color: #8B949E !important;
    }
    .stButton > button {
        background: #21262D;
        border: 1px solid #30363D;
        color: #E6EDF3;
        border-radius: 8px;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 600;
        padding: 8px 20px;
        transition: all 0.2s;
    }
    .stButton > button:hover {
        background: #30363D;
        border-color: #58A6FF;
        color: #58A6FF;
    }
    div[data-testid="stSidebarContent"] {
        background: #0D1117;
        border-right: 1px solid #21262D;
    }
</style>
""", unsafe_allow_html=True)


# ─── Session State Init ────────────────────────────────────────────────────────
def init_session_state():
    defaults = {
        'graph': None,
        'last_result': None,
        'risk_data': None,
        'compromised_nodes': [],
        'active_section': 'Network Graph',
        'graph_source_state': 'Sample Network'
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


init_session_state()


# ─── Sidebar ──────────────────────────────────────────────────────────────────
with st.sidebar:
    st.markdown('<div class="section-header">Configuration</div>', unsafe_allow_html=True)

    # Graph source
    graph_source = st.radio(
        "Graph Input",
        ["Sample Network", "Custom Input"],
        index=0
    )

    if st.session_state.graph_source_state != graph_source:
        st.session_state.graph_source_state = graph_source
        st.session_state.graph = None
        st.session_state.last_result = None
        st.session_state.risk_data = None
        st.session_state.compromised_nodes = []

    st.divider()

    # Algorithm selection
    st.markdown('<div class="section-header">Algorithm</div>', unsafe_allow_html=True)
    algorithm = st.selectbox(
        "Select Algorithm",
        ["BFS", "DFS", "Dijkstra", "A* (Heuristic)", "Compare All"],
        index=3
    )

    st.divider()

    # Toggles
    st.markdown('<div class="section-header">Features</div>', unsafe_allow_html=True)
    show_weights = st.toggle("Show Edge Weights", value=True)
    show_bfs_levels = st.toggle("BFS Level View", value=False)

    st.divider()
    st.markdown("""
    <div style="color: #8B949E; font-size: 0.78rem; line-height: 1.6;">
    <b style="color: #58A6FF;">DSA Core:</b> BFS · DFS · Dijkstra · A*<br>
    <b style="color: #3FB950;">Logging:</b> SHA-256 Blockchain
    </div>
    """, unsafe_allow_html=True)


# ─── Hero Header ──────────────────────────────────────────────────────────────
st.markdown("""
<div class="hero-header">
    <div class="hero-title">CyberPath · DSA Attack Analyzer</div>
    <div class="hero-sub">Graph Algorithm-driven Cyber Attack Path Prediction with Heuristic Intelligence</div>
    <div class="hero-badges">
        <span class="badge badge-dsa">DSA: BFS · DFS · Dijkstra · A*</span>
        <span class="badge badge-chain">Blockchain: SHA-256</span>
    </div>
</div>
""", unsafe_allow_html=True)


# ─── Graph Setup ──────────────────────────────────────────────────────────────
if graph_source == "Sample Network":
    if st.session_state.graph is None:
        st.session_state.graph = build_sample_graph()
    G = st.session_state.graph
    labels = get_node_labels(G)

else:
    st.markdown('<div class="section-header">Custom Graph Builder</div>', unsafe_allow_html=True)

    # ── Preset node templates the user can pick from ──────────────────────
    NODE_PRESETS = {
        "Internet":          (0,  3),
        "Firewall":          (1,  7),
        "DMZ Server":        (2,  5),
        "Web Server":        (3,  8),
        "App Server":        (4,  6),
        "DB Server":         (5,  9),
        "Mail Server":       (6,  4),
        "Internal LAN":      (7,  7),
        "Admin PC":          (8,  8),
        "Domain Controller": (9, 10),
        "Backup Server":     (10, 6),
        "VPN Gateway":       (11, 5),
        "HR Database":       (12, 9),
        "Finance System":    (13, 7),
        "Monitoring":        (14, 3),
    }
    ALL_NODE_NAMES = list(NODE_PRESETS.keys())
    VULN_OPTIONS   = list(range(1, 11))   # 1 – 10
    COST_OPTIONS   = list(range(1, 21))   # 1 – 20

    # ── Initialise builder state once ────────────────────────────────────
    if 'custom_nodes' not in st.session_state:
        st.session_state.custom_nodes = [
            {"name": "Internet",   "vuln": 3},
            {"name": "Firewall",   "vuln": 7},
            {"name": "Web Server", "vuln": 8},
            {"name": "DB Server",  "vuln": 9},
            {"name": "Admin PC",   "vuln": 6},
        ]
    if 'custom_edges' not in st.session_state:
        st.session_state.custom_edges = [
            {"src": "Internet",   "dst": "Firewall",   "cost": 5},
            {"src": "Firewall",   "dst": "Web Server", "cost": 3},
            {"src": "Web Server", "dst": "DB Server",  "cost": 2},
            {"src": "Web Server", "dst": "Admin PC",   "cost": 4},
            {"src": "Admin PC",   "dst": "DB Server",  "cost": 1},
        ]

    # ════════════════════════════════════════════════════════════════════
    # NODES SECTION
    # ════════════════════════════════════════════════════════════════════
    st.markdown("**Nodes** — select device name and vulnerability score")

    nodes_to_remove = []
    for idx, node in enumerate(st.session_state.custom_nodes):
        nc1, nc2, nc3 = st.columns([3, 2, 1])
        with nc1:
            new_name = st.selectbox(
                f"Device #{idx + 1}",
                ALL_NODE_NAMES,
                index=ALL_NODE_NAMES.index(node["name"]) if node["name"] in ALL_NODE_NAMES else 0,
                key=f"node_name_{idx}"
            )
            st.session_state.custom_nodes[idx]["name"] = new_name
        with nc2:
            new_vuln = st.selectbox(
                f"Vulnerability #{idx + 1}",
                VULN_OPTIONS,
                index=VULN_OPTIONS.index(node["vuln"]) if node["vuln"] in VULN_OPTIONS else 4,
                key=f"node_vuln_{idx}"
            )
            st.session_state.custom_nodes[idx]["vuln"] = new_vuln
        with nc3:
            st.markdown("<br>", unsafe_allow_html=True)
            if st.button("🗑️", key=f"del_node_{idx}", help="Remove this node"):
                nodes_to_remove.append(idx)

    for idx in reversed(nodes_to_remove):
        st.session_state.custom_nodes.pop(idx)

    add_col, _ = st.columns([1, 3])
    with add_col:
        if st.button("+ Add Node"):
            st.session_state.custom_nodes.append({"name": "Firewall", "vuln": 5})
            st.rerun()

    st.markdown("<br>", unsafe_allow_html=True)

    # ════════════════════════════════════════════════════════════════════
    # EDGES SECTION
    # ════════════════════════════════════════════════════════════════════
    st.markdown("**Edges** — select source → destination and attack cost")

    current_node_names = [n["name"] for n in st.session_state.custom_nodes] or ALL_NODE_NAMES
    edges_to_remove = []

    for idx, edge in enumerate(st.session_state.custom_edges):
        ec1, ec2, ec3, ec4 = st.columns([3, 3, 2, 1])
        src_idx = current_node_names.index(edge["src"]) if edge["src"] in current_node_names else 0
        dst_idx = current_node_names.index(edge["dst"]) if edge["dst"] in current_node_names else min(1, len(current_node_names)-1)
        with ec1:
            new_src = st.selectbox(
                f"From #{idx + 1}",
                current_node_names,
                index=src_idx,
                key=f"edge_src_{idx}"
            )
            st.session_state.custom_edges[idx]["src"] = new_src
        with ec2:
            new_dst = st.selectbox(
                f"To #{idx + 1}",
                current_node_names,
                index=dst_idx,
                key=f"edge_dst_{idx}"
            )
            st.session_state.custom_edges[idx]["dst"] = new_dst
        with ec3:
            new_cost = st.selectbox(
                f"Cost #{idx + 1}",
                COST_OPTIONS,
                index=COST_OPTIONS.index(edge["cost"]) if edge["cost"] in COST_OPTIONS else 2,
                key=f"edge_cost_{idx}"
            )
            st.session_state.custom_edges[idx]["cost"] = new_cost
        with ec4:
            st.markdown("<br>", unsafe_allow_html=True)
            if st.button("🗑️", key=f"del_edge_{idx}", help="Remove this edge"):
                edges_to_remove.append(idx)

    for idx in reversed(edges_to_remove):
        st.session_state.custom_edges.pop(idx)

    add_ecol, _ = st.columns([1, 3])
    with add_ecol:
        if st.button("+ Add Edge"):
            names = [n["name"] for n in st.session_state.custom_nodes]
            st.session_state.custom_edges.append({
                "src": names[0] if names else "Internet",
                "dst": names[1] if len(names) > 1 else "Firewall",
                "cost": 3
            })
            st.rerun()

    st.markdown("<br>", unsafe_allow_html=True)

    # ════════════════════════════════════════════════════════════════════
    # BUILD BUTTON
    # ════════════════════════════════════════════════════════════════════
    if st.button("Build Custom Graph"):
        is_valid, errors = validate_custom_graph(
            st.session_state.custom_nodes,
            st.session_state.custom_edges
        )
        if not is_valid:
            for err in errors:
                st.error(f"⚠️ {err}")
        else:
            try:
                # 🔥 FIX: Prevent duplicate node names
                names = [n["name"] for n in st.session_state.custom_nodes]
                if len(names) != len(set(names)):
                    st.error("Duplicate node names detected. Please use unique names.")
                    st.stop()

                # Assign sequential IDs from the dropdown selections
                name_to_id = {n["name"]: i for i, n in enumerate(st.session_state.custom_nodes)}
                nodes_input = [
                    (name_to_id[n["name"]], n["vuln"], n["name"])
                    for n in st.session_state.custom_nodes
                ]
                edges_input = [
                    (name_to_id[e["src"]], name_to_id[e["dst"]], e["cost"])
                    for e in st.session_state.custom_edges
                    if e["src"] in name_to_id and e["dst"] in name_to_id
                ]

                st.session_state.graph = build_custom_graph(nodes_input, edges_input)
                st.session_state.risk_data = None
                st.session_state.compromised_nodes = []
                st.session_state.last_result = None
                st.success(f"Graph built: {st.session_state.graph.number_of_nodes()} nodes, "
                           f"{st.session_state.graph.number_of_edges()} edges")
            except Exception as e:
                st.error(f"Error building graph: {e}")

    if st.session_state.graph is None:
        st.session_state.graph = build_sample_graph()
    G = st.session_state.graph
    labels = get_node_labels(G)

# ─── Source / Target Selection ────────────────────────────────────────────────
node_list = list(G.nodes())
node_options = {labels.get(n, str(n)): n for n in node_list}
node_display = list(node_options.keys())

col1, col2 = st.columns(2)
with col1:
    source_label = st.selectbox("Source (Attacker Entry)", node_display, index=0)
    source = node_options[source_label]
with col2:
    target_label = st.selectbox("Target Node", node_display,
                                 index=min(9, len(node_display) - 1))
    target = node_options[target_label]


# ─── Action Buttons ───────────────────────────────────────────────────────────
btn_cols = st.columns(5)
show_graph  = btn_cols[0].button("Network Graph")
run_sim     = btn_cols[1].button("Run Simulation")
show_risk   = btn_cols[2].button("Risk Analysis")
show_path   = btn_cols[3].button("Attack Paths")
compromise  = btn_cols[4].button("Compromise Node")

if show_graph:
    st.session_state.active_section = "Network Graph"
elif run_sim or show_path:
    st.session_state.active_section = "Algorithm Results"
elif show_risk:
    st.session_state.active_section = "Risk Analysis"
elif compromise:
    st.session_state.active_section = "Compromise Node"

st.divider()

active_tab = st.session_state.active_section

# ─── Helper: run selected algorithm ───────────────────────────────────────────
def run_algorithm(G, source, target, algorithm):
    """Run the selected algorithm and return result dict."""
    if algorithm == "BFS":
        path = bfs_path(G, source, target)
        bfs_data = bfs_attack_spread(G, source)
        return {
            'algo': 'BFS',
            'path': path,
            'cost': len(path) - 1 if path else None,
            'extra': bfs_data,
            'nodes_explored': len(bfs_data['visited_order'])
        }
    elif algorithm == "DFS":
        paths = dfs_all_paths(G, source, target, max_paths=10)
        path = paths[0] if paths else []
        return {
            'algo': 'DFS',
            'path': path,
            'cost': len(path) - 1 if path else None,
            'extra': {'all_paths': paths},
            'nodes_explored': len(set(n for p in paths for n in p))
        }
    elif algorithm == "Dijkstra":
        result = dijkstra_shortest_path(G, source, target)
        return {
            'algo': 'Dijkstra',
            'path': result['path'],
            'cost': result['cost'],
            'extra': result,
            'nodes_explored': sum(1 for d in result['all_distances'].values()
                                  if d != float('inf'))
        }
    elif algorithm == "A* (Heuristic)":
        result = astar_attack_path(G, source, target)
        return {
            'algo': 'A*',
            'path': result['path'],
            'cost': result['cost'],
            'extra': result,
            'nodes_explored': result['nodes_explored']
        }
    else:  # Compare All
        return None


# ─── Main Tabs ────────────────────────────────────────────────────────────────
# Replaced st.tabs with active_tab radio logic above.

# ══════════════════════════════════════════════════════════════════════════════
# TAB 1: Network Graph
# ══════════════════════════════════════════════════════════════════════════════
if active_tab == "Network Graph":
    # Compute risk if not cached
    if st.session_state.risk_data is None:
        st.session_state.risk_data = compute_risk_scores(G)

    risk_scores = st.session_state.risk_data['normalized_scores']

    # Network stats in cards
    surface = get_attack_surface(G)
    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.markdown(f"""
        <div class="metric-card">
            <h4>Network Nodes</h4>
            <div class="value">{surface['total_nodes']}</div>
            <div class="sub">Devices/Systems</div>
        </div>""", unsafe_allow_html=True)
    with c2:
        st.markdown(f"""
        <div class="metric-card">
            <h4>Connections</h4>
            <div class="value">{surface['total_edges']}</div>
            <div class="sub">Attack Vectors</div>
        </div>""", unsafe_allow_html=True)
    with c3:
        st.markdown(f"""
        <div class="metric-card">
            <h4>Avg Vulnerability</h4>
            <div class="value">{surface['avg_vulnerability']}/10</div>
            <div class="sub">Network Exposure</div>
        </div>""", unsafe_allow_html=True)
    with c4:
        density_pct = f"{surface['network_density']:.1%}"
        st.markdown(f"""
        <div class="metric-card">
            <h4>Network Density</h4>
            <div class="value">{density_pct}</div>
            <div class="sub">Interconnectedness</div>
        </div>""", unsafe_allow_html=True)

    # Draw graph
    result = st.session_state.last_result
    highlighted = result['path'] if result else None
    title_suffix = f" — {result['algo']} Path" if result else ""

    fig = draw_network_graph(
        G,
        title=f"Network Topology{title_suffix}",
        highlighted_path=highlighted,
        risk_scores=risk_scores,
        show_weights=show_weights
    )
    st.pyplot(fig, use_container_width=True)
    plt.close(fig)

    # BFS level view
    if show_bfs_levels:
        st.markdown('<div class="section-header">BFS Level Spread</div>', unsafe_allow_html=True)
        bfs_data = bfs_attack_spread(G, source)
        fig_bfs = draw_bfs_levels(G, bfs_data, source)
        st.pyplot(fig_bfs, use_container_width=True)
        plt.close(fig_bfs)


# ══════════════════════════════════════════════════════════════════════════════
# TAB 2: Algorithm Results
# ══════════════════════════════════════════════════════════════════════════════
if active_tab == "Algorithm Results":

    if run_sim or show_path:
        with st.spinner("Running algorithm..."):

            if algorithm == "Compare All":
                st.markdown('<div class="section-header">Algorithm Comparison: BFS vs DFS</div>',
                            unsafe_allow_html=True)
                
                bfs_dfs = compare_bfs_dfs(G, source, target)
                c1, c2 = st.columns(2)
                
                with c1:
                    st.markdown("**BFS (Breadth-First Search)**")
                    st.caption("Data Structure: Queue (FIFO) | O(V+E)")
                    if bfs_dfs['bfs_path']:
                        path_str = " → ".join(labels.get(n, str(n))
                                               for n in bfs_dfs['bfs_path'])
                        st.markdown(f'<div class="path-block">{path_str}</div>',
                                    unsafe_allow_html=True)
                        st.metric("Hops", bfs_dfs['bfs_hops'])
                    else:
                        st.warning("No path found")
                    
                    st.caption(f"Strategy: {bfs_dfs['comparison']['bfs_strategy']}")
                    st.caption(f"Levels explored: {len(bfs_dfs['bfs_levels'])}")

                with c2:
                    st.markdown("**DFS (Depth-First Search)**")
                    st.caption("Data Structure: Stack (LIFO) | O(V+E)")
                    paths = bfs_dfs['dfs_all_paths']
                    st.metric("Total Paths Found", len(paths))
                    for i, p in enumerate(paths[:3], 1):
                        path_str = " → ".join(labels.get(n, str(n)) for n in p)
                        st.markdown(f'<div class="path-block">Path {i}: {path_str}</div>',
                                    unsafe_allow_html=True)
                    st.caption(f"Strategy: {bfs_dfs['comparison']['dfs_strategy']}")

                st.divider()
                st.markdown('<div class="section-header">Algorithm Comparison: Dijkstra vs A*</div>',
                            unsafe_allow_html=True)
                
                comp = compare_dijkstra_astar(G, source, target)
                
                # Visual comparison
                fig_comp = draw_algorithm_comparison(
                    G,
                    {'path': comp['dijkstra']['path'],
                     'cost': comp['dijkstra']['cost'],
                     'nodes_explored': comp['dijkstra_nodes_explored']},
                    {'path': comp['astar']['path'],
                     'cost': comp['astar']['cost'],
                     'nodes_explored': comp['astar']['nodes_explored']}
                )
                st.pyplot(fig_comp, use_container_width=True)
                plt.close(fig_comp)

                c1, c2, c3 = st.columns(3)
                c1.metric("Dijkstra Cost", comp['dijkstra']['cost'])
                c2.metric("A* Cost", comp['astar']['cost'])
                c3.metric("Paths Match?", "✅" if comp['paths_match'] else "⚠️")

                st.info(f"{comp['comparison']['efficiency']}")
                st.caption(f"Heuristic used: {comp['comparison']['heuristic']}")

                # Store last result for graph tab
                st.session_state.last_result = {
                    'algo': 'A*',
                    'path': comp['astar']['path'],
                    'cost': comp['astar']['cost'],
                    'nodes_explored': comp['astar']['nodes_explored']
                }

            else:
                result = run_algorithm(G, source, target, algorithm)
                st.session_state.last_result = result

                # Display result
                st.markdown(f'<div class="section-header">{result["algo"]} Results</div>',
                            unsafe_allow_html=True)

                mc1, mc2, mc3 = st.columns(3)
                mc1.metric("Algorithm", result['algo'])
                mc2.metric("Path Cost", result['cost'] if result['cost'] is not None else "∞")
                mc3.metric("Nodes Explored", result.get('nodes_explored', '—'))

                if result['path']:
                    path_str = " → ".join(labels.get(n, str(n)) for n in result['path'])
                    st.markdown(f'<div class="path-block">{path_str}</div>',
                                unsafe_allow_html=True)

                    # ── Critical Security Warning Banner ─────────────────
                    # Identify the chokepoint via ai_module helper
                    choke = get_chokepoint_on_path(G, result['path'])
                    choke_label = choke['label']
                    choke_vuln  = choke['vulnerability']
                    choke_bet   = choke['betweenness_pct']

                    # Arrow-separated path for the banner
                    banner_path = " → ".join(labels.get(n, str(n)) for n in result['path'])

                    # Risk tier for banner sub-message
                    from blockchain import classify_path_risk as _cpr
                    _risk = _cpr(result['path'], G, result['cost'])
                    _risk_msgs = {
                        'CRITICAL': "This is a CRITICAL severity attack route. Immediate containment required.",
                        'HIGH':     "This is a HIGH severity route. Patch exposed nodes within 24 hours.",
                        'MEDIUM':   "This is a MEDIUM severity route. Schedule remediation this sprint.",
                        'LOW':      "This is a LOW severity route. Address in next maintenance window.",
                    }
                    _risk_msg = _risk_msgs.get(_risk, "")

                    st.markdown(f"""
<div class="critical-warning">
    <div class="warn-title">⚠️ &nbsp;CRITICAL SECURITY WARNING:</div>
    <div class="warn-path">
        Adversary most likely to traverse:<br>
        <span style="color:#FF6B6B; font-weight:700;">{banner_path}</span>
    </div>
    <div class="warn-chokepoint">
        Immediate Patching Required at Chokepoint: <b>[{choke_label}]</b>!<br>
        <span style="color:#8B949E; font-size:0.82rem;">
        Vulnerability: {choke_vuln}/10 &nbsp;·&nbsp;
        Lies on {choke_bet}% of all shortest paths &nbsp;·&nbsp;
        Risk Level: <b style="color:#FF6B6B;">{_risk}</b><br>
        {_risk_msg}
        </span>
    </div>
</div>
""", unsafe_allow_html=True)
                    # ── End Warning Banner ────────────────────────────────

                    # Step-by-step breakdown
                    st.markdown("**Step-by-Step Path Analysis:**")
                    details = get_path_details(G, result['path'])
                    for i, step in enumerate(details):
                        icon = "[S]" if i == 0 else ("[T]" if i == len(details)-1 else "→")
                        cost_str = f" ─[cost:{step.get('edge_cost','?')}]─▶" if 'edge_cost' in step else ""
                        st.markdown(
                            f'<div class="rec-item">{icon} <b>{step["label"]}</b> '
                            f'(vuln: {step["vulnerability"]}/10){cost_str}</div>',
                            unsafe_allow_html=True
                        )
                else:
                    st.error("⚠️ No path found between selected nodes")

                # DFS: show all paths
                if algorithm == "DFS" and result['extra'].get('all_paths'):
                    st.markdown("**All Discovered Attack Paths:**")
                    for i, p in enumerate(result['extra']['all_paths'], 1):
                        path_str = " → ".join(labels.get(n, str(n)) for n in p)
                        st.markdown(f'<div class="path-block">Path {i} ({len(p)-1} hops): {path_str}</div>',
                                    unsafe_allow_html=True)

                # BFS: show levels
                if algorithm == "BFS" and result['extra'].get('levels'):
                    st.markdown("**BFS Spread Levels:**")
                    for level, nodes in result['extra']['levels'].items():
                        node_names = ", ".join(labels.get(n, str(n)) for n in nodes)
                        st.markdown(f'<div class="rec-item">Level {level}: {node_names}</div>',
                                    unsafe_allow_html=True)

    else:
        st.info("Click **Run Simulation** or **Show Attack Path** to see algorithm results")
        st.markdown("""
        <div class="metric-card">
            <h4>About the Algorithms</h4>
            <div style="color: #C9D1D9; font-size: 0.9rem; line-height: 1.8;">
            <b style="color: #58A6FF;">BFS</b> — Queue-based level-by-level spread simulation<br>
            <b style="color: #58A6FF;">DFS</b> — Stack-based exhaustive path exploration<br>
            <b style="color: #A371F7;">Dijkstra</b> — Min-heap optimal cost path finder<br>
            <b style="color: #3FB950;">A*</b> — Heuristic-guided: h(n) = hop_distance - vulnerability_bonus
            </div>
        </div>""", unsafe_allow_html=True)


# ══════════════════════════════════════════════════════════════════════════════
# TAB 3: Risk Analysis
# ══════════════════════════════════════════════════════════════════════════════
if active_tab == "Risk Analysis":

    if show_risk or st.session_state.risk_data:
        with st.spinner("Computing risk scores..."):
            if st.session_state.risk_data is None:
                st.session_state.risk_data = compute_risk_scores(G)
            
            risk_data = st.session_state.risk_data
            critical = identify_critical_nodes(G, top_n=6)
            surface = get_attack_surface(G)

        st.markdown('<div class="section-header">Node Risk Scores</div>',
                    unsafe_allow_html=True)

        # Risk bar chart
        fig_risk = draw_risk_bar_chart(risk_data, G, top_n=10)
        st.pyplot(fig_risk, use_container_width=True)
        plt.close(fig_risk)

        st.markdown('<div class="section-header">Critical Nodes</div>', unsafe_allow_html=True)
        
        # Critical nodes table
        for node_info in critical['critical_nodes']:
            risk_class = (
                "risk-critical" if node_info['risk_score'] >= 75 else
                "risk-high" if node_info['risk_score'] >= 50 else
                "risk-medium" if node_info['risk_score'] >= 25 else
                "risk-low"
            )
            st.markdown(f"""
            <div class="metric-card">
                <h4>{node_info['label']}</h4>
                <span class="{risk_class}">Risk: {node_info['risk_score']:.1f}/100</span>
                &nbsp;|&nbsp; Vulnerability: {node_info['vulnerability']}/10
                &nbsp;|&nbsp; Betweenness: {node_info['betweenness']:.4f}
                &nbsp;|&nbsp; Degree: {node_info['degree']}
                {'&nbsp;|&nbsp; <span style="color:#FF2D2D">⚠️ COMPROMISED</span>' if node_info['compromised'] else ''}
            </div>""", unsafe_allow_html=True)

        st.markdown('<div class="section-header">Recommendations</div>', unsafe_allow_html=True)
        for rec in critical['recommendations']:
            st.markdown(f'<div class="rec-item">{rec}</div>', unsafe_allow_html=True)

        # Centrality details
        with st.expander("Centrality Details"):
            cent_data = risk_data['centrality_data']
            rows = []
            for n in G.nodes():
                rows.append({
                    'Node': labels.get(n, str(n)),
                    'In-Degree Centrality': round(cent_data['in_degree'].get(n, 0), 4),
                    'Out-Degree Centrality': round(cent_data['out_degree'].get(n, 0), 4),
                    'Betweenness Centrality': round(cent_data['betweenness'].get(n, 0), 4),
                    'Risk Score': risk_data['normalized_scores'].get(n, 0)
                })
            import pandas as pd
            df = pd.DataFrame(rows).sort_values('Risk Score', ascending=False)
            st.dataframe(df, use_container_width=True, hide_index=True)

    else:
        st.info("Click **Show Risk Analysis** to compute risk scores")


# ══════════════════════════════════════════════════════════════════════════════
# TAB 4: Compromise Node
# ══════════════════════════════════════════════════════════════════════════════
if active_tab == "Compromise Node":
    st.markdown('<div class="section-header">Compromise a Node</div>', unsafe_allow_html=True)
    comp_node_label = st.selectbox("Select node to compromise", node_display)
    comp_node = node_options[comp_node_label]

    if st.button("Execute Compromise"):
        update = update_risk_after_compromise(G, comp_node)
        st.session_state.compromised_nodes.append(comp_node)
        # Recompute risk
        st.session_state.risk_data = compute_risk_scores(G)
        
        st.error(f"💥 Node **{labels.get(comp_node, comp_node)}** has been compromised!")
        st.markdown("**Affected Neighbors (vulnerability increased):**")
        for affected in update['affected_neighbors']:
            st.markdown(
                f'<div class="rec-item">⚠️ {affected["label"]}: '
                f'vulnerability {affected["old_vulnerability"]} → {affected["new_vulnerability"]}</div>',
                unsafe_allow_html=True
            )
        st.warning("Risk scores recomputed. You can now view the Network Graph to see the compromised node (brown).")





# ─── Footer ───────────────────────────────────────────────────────────────────
st.divider()
st.markdown("""
<div style="text-align:center; color:#8B949E; font-size:0.8rem; padding:12px 0;
            font-family:'JetBrains Mono', monospace;">
    DSA Cyber Attack Path Predictor · 
    BFS · DFS · Dijkstra · A* · Risk Analysis
</div>
""", unsafe_allow_html=True)
