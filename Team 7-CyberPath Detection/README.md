# CyberPath: DSA-Focused Cyber Attack Path Prediction System

## 📌 Problem Statement

Modern enterprise networks are incredibly complex and interconnected. Traditional vulnerability assessments often evaluate devices in isolation, failing to account for the compounding risks of connected systems. When a network is breached, it is difficult for security teams to anticipate how an attacker might navigate (lateral movement) to reach critical assets. 

The **Cyber Attack Path Prediction System** solves this problem by modeling the network topology as a mathematical graph. By applying core Data Structures and Algorithms (DSA), the system simulates realistic attacker movement, calculates the most cost-effective attack paths, identifies critical network chokepoints, and provides actionable intelligence to proactively defend the network.

---

## 🛠️ Data Structures Used

This project heavily relies on fundamental data structures to efficiently model the network and run attack simulations:

- **Graphs (Directed Graphs):** The core data structure used to represent the network topology. Nodes represent network devices (servers, PCs, firewalls), and edges represent the connections and attack vectors between them.
- **Queues (FIFO):** Used primarily in the **Breadth-First Search (BFS)** algorithm to simulate how a cyber attack spreads outward level-by-level from a compromised source node.
- **Stacks (LIFO) / Recursion:** Utilized in the **Depth-First Search (DFS)** algorithm to deeply explore specific attack chains and exhaustively discover multiple potential paths to a target.
- **Priority Queues (Min-Heaps):** Essential for the **Dijkstra's** and **A* (A-Star)** search algorithms. They ensure that the system efficiently explores the most "cost-effective" (lowest resistance/highest vulnerability) attack paths first.
- **Hash Maps (Dictionaries):** Used extensively throughout the system for O(1) time complexity lookups of node attributes, tracking visited states, managing adjacency lists, and storing calculated risk scores.
- **Sets:** Used within traversal algorithms to keep track of explored nodes and prevent infinite loops in cyclic network structures.
- **Cryptographic Hash Chains:** Implemented in the Audit Logging module (Blockchain) to maintain an immutable ledger of identified attack paths and simulated breaches using SHA-256 hashing.

---

## 🚀 Key Features

1. **Algorithmic Pathfinding:** Compare BFS, DFS, Dijkstra, and A* to analyze attack vectors based on hop count, vulnerability cost, and heuristic intelligence.
2. **Interactive UI:** A Streamlit-based dashboard that allows users to construct custom network topologies, select entry points, and visualize attack simulations.
3. **Risk Scoring & Analytics:** Evaluates network density, average vulnerability, and highlights specific high-risk "chokepoint" nodes.
4. **Immutable Audit Logging:** Uses a custom blockchain implementation to securely log all identified paths and simulations.
5. **Dynamic Visualizations:** Generates rich, color-coded network graphs showing risk gradients, path highlighting, and BFS spread layers.

## 💻 How to Run

1. Ensure you have Python 3.8+ installed.
2. Install the required dependencies (e.g., `streamlit`, `networkx`, `matplotlib`).
3. Run the application:
   ```bash
   python -m streamlit run ui.py
   ```
