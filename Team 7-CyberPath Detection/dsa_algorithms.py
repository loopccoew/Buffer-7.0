"""
dsa_algorithms.py - Core DSA Algorithm Implementations
=======================================================
PRIMARY FOCUS: Graph algorithms for cyber attack path prediction.

Algorithms implemented:
  1. BFS  - Level-by-level attack spread simulation
  2. DFS  - Exhaustive attack path exploration
  3. Dijkstra - Minimum cost attack path (classic shortest path)
  4. A*   - Heuristic-guided optimal path search

Each function is self-contained, well-commented, and demonstrates
clear DSA thinking with explicit data structure choices.
"""

import heapq
import networkx as nx
from collections import deque
from typing import Optional


# ===========================================================================
# 1. BFS - Breadth-First Search (Attack Spread Simulation)
# ===========================================================================

def bfs_attack_spread(G: nx.DiGraph, source: int) -> dict:
    """
    Simulate how an attacker spreads through the network level-by-level.
    
    WHY BFS?
    - Models real attack propagation: attackers first exhaust shallow targets
      before going deeper (like a worm spreading ring-by-ring).
    - BFS guarantees we see nodes in order of "hop distance" from source.
    
    DATA STRUCTURE: Queue (deque for O(1) popleft)
    TIME COMPLEXITY: O(V + E)
    SPACE COMPLEXITY: O(V)
    
    Args:
        G: Directed graph
        source: Starting node (attacker's entry point)
    
    Returns:
        dict with keys:
            - 'levels': {level_num: [nodes_at_that_level]}
            - 'visited_order': [nodes in BFS visit order]
            - 'parent': {node: parent_node} for path reconstruction
            - 'distances': {node: hop_count_from_source}
    """
    if source not in G:
        return {'levels': {}, 'visited_order': [], 'parent': {}, 'distances': {}}

    # BFS uses a QUEUE - First In, First Out
    queue = deque([source])
    visited = {source}
    parent = {source: None}
    distances = {source: 0}
    levels = {0: [source]}
    visited_order = [source]

    while queue:
        current = queue.popleft()          # O(1) dequeue from front
        current_level = distances[current]

        for neighbor in G.successors(current):   # Explore all neighbors
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)            # Enqueue for later processing
                parent[neighbor] = current
                distances[neighbor] = current_level + 1

                # Group nodes by level (hop distance)
                level = distances[neighbor]
                if level not in levels:
                    levels[level] = []
                levels[level].append(neighbor)
                visited_order.append(neighbor)

    return {
        'levels': levels,
        'visited_order': visited_order,
        'parent': parent,
        'distances': distances
    }


def bfs_path(G: nx.DiGraph, source: int, target: int) -> list:
    """
    Find the shortest path (fewest hops) from source to target using BFS.
    BFS guarantees shortest path in unweighted/equal-weight graphs.
    """
    result = bfs_attack_spread(G, source)
    if target not in result['parent']:
        return []  # Target unreachable

    # Reconstruct path by tracing parents backwards
    path = []
    node = target
    while node is not None:
        path.append(node)
        node = result['parent'][node]
    path.reverse()
    return path if path[0] == source else []


# ===========================================================================
# 2. DFS - Depth-First Search (Exhaustive Path Exploration)
# ===========================================================================

def dfs_all_paths(G: nx.DiGraph, source: int, target: int,
                  max_paths: int = 20) -> list:
    """
    Find ALL possible attack paths from source to target using DFS.
    
    WHY DFS?
    - Models a persistent attacker who tries every possible route.
    - Exhaustive search reveals hidden lateral movement paths.
    - DFS goes deep before backtracking - like an attacker following
      one thread completely before trying another.
    
    DATA STRUCTURE: Stack (call stack via recursion, or explicit stack)
    TIME COMPLEXITY: O(V! in worst case) - exponential for dense graphs
    SPACE COMPLEXITY: O(V) per path
    
    Args:
        G: Directed graph
        source: Attacker start node
        target: Target node
        max_paths: Limit to prevent combinatorial explosion
    
    Returns:
        List of paths, each path is a list of node IDs
    """
    all_paths = []
    
    # Iterative DFS using explicit stack
    # Stack item: (current_node, path_so_far, visited_set)
    # Using a set for visited to get O(1) lookup
    stack = [(source, [source], {source})]

    while stack and len(all_paths) < max_paths:
        current, path, visited = stack.pop()   # O(1) pop from top of stack

        if current == target:
            all_paths.append(list(path))        # Found a complete path
            continue

        # Push neighbors onto stack (reversed for consistent ordering)
        for neighbor in reversed(list(G.successors(current))):
            if neighbor not in visited:
                # Append to path and mark visited for THIS branch only
                new_visited = visited | {neighbor}   # New set per branch (backtracking)
                stack.append((neighbor, path + [neighbor], new_visited))

    return all_paths


def dfs_exploration(G: nx.DiGraph, source: int) -> dict:
    """
    Full DFS traversal from source node, recording discovery and finish times.
    Useful for identifying strongly connected components and back edges.
    
    Returns:
        dict with 'visited_order', 'discovery_time', 'finish_time'
    """
    visited = set()
    discovery_time = {}
    finish_time = {}
    visited_order = []
    timer = [0]   # Using list so inner function can mutate

    def dfs_visit(node):
        visited.add(node)
        timer[0] += 1
        discovery_time[node] = timer[0]
        visited_order.append(node)

        for neighbor in G.successors(node):
            if neighbor not in visited:
                dfs_visit(neighbor)

        timer[0] += 1
        finish_time[node] = timer[0]

    # Handle disconnected components
    for node in G.nodes():
        if node not in visited and node == source:
            dfs_visit(node)

    return {
        'visited_order': visited_order,
        'discovery_time': discovery_time,
        'finish_time': finish_time
    }


# ===========================================================================
# 3. Dijkstra - Minimum Cost Attack Path
# ===========================================================================

def dijkstra_shortest_path(G: nx.DiGraph, source: int,
                            target: int) -> dict:
    """
    Find the minimum cost attack path using Dijkstra's algorithm.
    
    WHY DIJKSTRA?
    - Models a smart attacker who chooses the path of least resistance.
    - Edge weights = attack cost (vulnerability, firewall strength, etc.)
    - Attacker minimizes total effort to reach target.
    
    DATA STRUCTURE: Min-Heap (Priority Queue) for O(log V) extraction
    TIME COMPLEXITY: O((V + E) log V) with binary heap
    SPACE COMPLEXITY: O(V)
    
    CORRECTNESS: Works for non-negative edge weights only.
    Each node is finalized (shortest distance confirmed) when popped from heap.
    
    Args:
        G: Directed graph with 'weight' edge attribute
        source: Attacker start
        target: Attacker goal
    
    Returns:
        dict with 'path', 'cost', 'all_distances', 'all_parents'
    """
    if source not in G or target not in G:
        return {'path': [], 'cost': float('inf'),
                'all_distances': {}, 'all_parents': {}}

    # Priority queue: (cost, node)
    # Python heapq is a min-heap - always gives smallest cost first
    heap = [(0, source)]
    
    dist = {node: float('inf') for node in G.nodes()}
    dist[source] = 0
    parent = {source: None}
    finalized = set()   # Nodes whose shortest path is confirmed

    while heap:
        current_cost, current_node = heapq.heappop(heap)   # O(log V)

        if current_node in finalized:
            continue    # Already found shortest path to this node
        finalized.add(current_node)

        if current_node == target:
            break       # Early termination: target reached

        for neighbor in G.successors(current_node):
            edge_weight = G[current_node][neighbor].get('weight', 1)
            new_cost = current_cost + edge_weight

            # Relaxation step: update if shorter path found
            if new_cost < dist[neighbor]:
                dist[neighbor] = new_cost
                parent[neighbor] = current_node
                heapq.heappush(heap, (new_cost, neighbor))   # O(log V)

    # Reconstruct path
    path = _reconstruct_path(parent, source, target)

    return {
        'path': path,
        'cost': dist[target] if dist[target] != float('inf') else None,
        'all_distances': dist,
        'all_parents': parent
    }


# ===========================================================================
# 4. A* - Heuristic-Guided Optimal Path Search
# ===========================================================================

def heuristic(G: nx.DiGraph, node: int, target: int) -> float:
    """
    A* Heuristic function: h(n) = vulnerability_score + estimated_distance_to_target
    
    WHY THIS HEURISTIC?
    - Vulnerability score: High-vulnerability nodes are "closer" to compromise.
      An attacker prefers paths through vulnerable nodes.
    - Estimated distance: We use hop count as a proxy for distance to target.
      This makes the heuristic admissible (never overestimates).
    
    ADMISSIBILITY: Since we subtract vulnerability (making path seem shorter),
    we might slightly overestimate in edge cases. We use a scaled version
    to keep it admissible.
    
    Args:
        G: Graph
        node: Current node
        target: Target node
    
    Returns:
        float: Estimated cost from node to target
    """
    try:
        # Hop distance using unweighted BFS (admissible lower bound)
        hop_distance = nx.shortest_path_length(G, node, target)
    except (nx.NetworkXNoPath, nx.NodeNotFound):
        hop_distance = float('inf')

    # Vulnerability reduces perceived cost (attacker "attracted" to vulnerable nodes)
    vuln = G.nodes[node].get('vulnerability', 5)
    target_vuln = G.nodes[target].get('vulnerability', 5)

    # h(n) = hop_distance - normalized_vulnerability_advantage
    # Subtracting vulnerability makes high-vuln nodes more attractive
    h = hop_distance - (vuln / 20.0)
    return max(0, h)   # Ensure non-negative


def astar_attack_path(G: nx.DiGraph, source: int, target: int) -> dict:
    """
    Find optimal attack path using A* algorithm with cyber-security heuristic.
    
    WHY A* OVER DIJKSTRA?
    - A* uses domain knowledge (vulnerability scores) to guide search.
    - Explores fewer nodes than Dijkstra by prioritizing promising directions.
    - In cyber: attacker "knows" which nodes are more vulnerable and heads there.
    
    DATA STRUCTURE: Min-Heap on f(n) = g(n) + h(n)
      g(n) = actual cost from source to n (like Dijkstra)
      h(n) = estimated cost from n to target (heuristic)
      f(n) = total estimated path cost through n
    
    TIME COMPLEXITY: O(E log V) in practice, O(b^d) worst case
    SPACE COMPLEXITY: O(V)
    
    vs DIJKSTRA: A* explores direction toward target; Dijkstra expands in all directions.
    
    Args:
        G: Directed graph
        source: Attack entry point
        target: Attack goal
    
    Returns:
        dict with 'path', 'cost', 'nodes_explored', 'f_scores'
    """
    if source not in G or target not in G:
        return {'path': [], 'cost': None, 'nodes_explored': 0, 'f_scores': {}}

    # f_score = g_score + h_score (priority in heap)
    g_score = {node: float('inf') for node in G.nodes()}
    g_score[source] = 0

    h_source = heuristic(G, source, target)
    f_score = {source: h_source}

    # Min-heap: (f_score, node)
    open_heap = [(h_source, source)]
    parent = {source: None}
    closed = set()   # Already processed nodes
    nodes_explored = 0

    while open_heap:
        current_f, current = heapq.heappop(open_heap)

        if current in closed:
            continue
        closed.add(current)
        nodes_explored += 1

        if current == target:
            # Goal reached - reconstruct optimal path
            path = _reconstruct_path(parent, source, target)
            return {
                'path': path,
                'cost': g_score[target],
                'nodes_explored': nodes_explored,
                'f_scores': f_score
            }

        for neighbor in G.successors(current):
            if neighbor in closed:
                continue

            edge_weight = G[current][neighbor].get('weight', 1)
            tentative_g = g_score[current] + edge_weight   # Actual cost

            if tentative_g < g_score[neighbor]:
                # Better path found to this neighbor
                parent[neighbor] = current
                g_score[neighbor] = tentative_g
                h = heuristic(G, neighbor, target)
                f = tentative_g + h                          # f = g + h
                f_score[neighbor] = f
                heapq.heappush(open_heap, (f, neighbor))    # O(log V)

    return {'path': [], 'cost': None, 'nodes_explored': nodes_explored, 'f_scores': f_score}


# ===========================================================================
# 5. Algorithm Comparison
# ===========================================================================

def compare_bfs_dfs(G: nx.DiGraph, source: int, target: int) -> dict:
    """
    Compare BFS and DFS behavior on the same graph.
    
    Key differences demonstrated:
    - BFS finds shortest hop path; DFS finds first deep path
    - BFS explores level by level; DFS goes deep first
    - BFS uses Queue; DFS uses Stack
    """
    bfs_result = bfs_attack_spread(G, source)
    bfs_p = bfs_path(G, source, target)
    dfs_paths = dfs_all_paths(G, source, target, max_paths=5)

    return {
        'bfs_path': bfs_p,
        'bfs_hops': len(bfs_p) - 1 if bfs_p else None,
        'bfs_levels': bfs_result['levels'],
        'bfs_visit_order': bfs_result['visited_order'],
        'dfs_all_paths': dfs_paths,
        'dfs_path_count': len(dfs_paths),
        'comparison': {
            'bfs_strategy': 'Level-by-level (Queue/FIFO) - fewest hops',
            'dfs_strategy': 'Deep dive (Stack/LIFO) - exhaustive search',
            'bfs_path_quality': 'Shortest hop count',
            'dfs_path_quality': 'First path found (may not be optimal)'
        }
    }


def compare_dijkstra_astar(G: nx.DiGraph, source: int, target: int) -> dict:
    """
    Compare Dijkstra and A* on weighted graph.
    
    Key differences:
    - Dijkstra expands all nodes optimally (no guidance)
    - A* uses heuristic to focus search toward target
    - Both find optimal paths, A* often faster
    """
    dijk = dijkstra_shortest_path(G, source, target)
    astar = astar_attack_path(G, source, target)

    # Count how many nodes Dijkstra explored (all with dist < target cost)
    dijk_explored = sum(
        1 for d in dijk['all_distances'].values()
        if d != float('inf') and d <= (dijk['cost'] or float('inf'))
    )

    return {
        'dijkstra': dijk,
        'astar': astar,
        'dijkstra_nodes_explored': dijk_explored,
        'astar_nodes_explored': astar['nodes_explored'],
        'paths_match': dijk['path'] == astar['path'],
        'costs_match': dijk['cost'] == astar['cost'],
        'comparison': {
            'dijkstra_strategy': 'Uniform cost - explores all cheaper paths first',
            'astar_strategy': 'Guided search - heuristic focuses toward target',
            'efficiency': f"A* explored {astar['nodes_explored']} vs Dijkstra's {dijk_explored} nodes",
            'heuristic': 'h(n) = hop_distance - vulnerability_bonus'
        }
    }


# ===========================================================================
# ===========================================================================
# Helper Functions
# ===========================================================================

def _reconstruct_path(parent: dict, source: int, target: int) -> list:
    """Reconstruct path from parent dictionary (used by Dijkstra and A*)."""
    if target not in parent:
        return []
    path = []
    node = target
    while node is not None:
        path.append(node)
        node = parent.get(node)
    path.reverse()
    return path if path and path[0] == source else []


def get_path_details(G: nx.DiGraph, path: list) -> list:
    """Return detailed info for each step in a path."""
    details = []
    for i in range(len(path)):
        node = path[i]
        node_info = {
            'node': node,
            'label': G.nodes[node].get('label', str(node)),
            'vulnerability': G.nodes[node].get('vulnerability', 5),
            'compromised': G.nodes[node].get('compromised', False),
        }
        if i < len(path) - 1:
            nxt = path[i + 1]
            node_info['edge_cost'] = G[node][nxt].get('weight', 1)
        details.append(node_info)
    return details
