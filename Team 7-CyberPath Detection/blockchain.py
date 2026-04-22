"""
blockchain.py - Custom Blockchain for Tamper-Proof Attack Logging
==================================================================
Implements a lightweight blockchain in pure Python for logging attack events.

Each block contains:
  - index: Block number in chain
  - timestamp: When the event occurred
  - attack_path: Sequence of compromised nodes
  - risk_level: Severity of the attack event
  - previous_hash: Hash of preceding block (chain integrity)
  - hash: SHA-256 hash of this block's contents

Chain integrity: Any tampering with a block invalidates all subsequent blocks
because each block's hash is computed from its content + previous block's hash.
"""

import hashlib
import json
import time
from datetime import datetime
from typing import Optional


class Block:
    """
    A single block in the attack log blockchain.
    
    Immutable once created: changing any field breaks the hash chain.
    """

    def __init__(self, index: int, attack_path: list,
                 risk_level: str, algorithm: str,
                 source_node: int, target_node: int,
                 path_cost: Optional[float],
                 previous_hash: str = "0"):
        self.index = index
        self.timestamp = datetime.utcnow().isoformat() + "Z"
        self.attack_path = attack_path          # List of node IDs
        self.risk_level = risk_level            # CRITICAL / HIGH / MEDIUM / LOW
        self.algorithm = algorithm              # BFS / DFS / Dijkstra / A*
        self.source_node = source_node
        self.target_node = target_node
        self.path_cost = path_cost
        self.previous_hash = previous_hash
        self.nonce = 0                          # For simple proof-of-work
        self.hash = self._compute_hash()

    def _compute_hash(self) -> str:
        """
        Compute SHA-256 hash of block contents.
        
        The hash covers ALL fields, so changing anything invalidates the block.
        Using json.dumps with sort_keys ensures deterministic serialization.
        """
        block_data = {
            'index': self.index,
            'timestamp': self.timestamp,
            'attack_path': self.attack_path,
            'risk_level': self.risk_level,
            'algorithm': self.algorithm,
            'source_node': self.source_node,
            'target_node': self.target_node,
            'path_cost': self.path_cost,
            'previous_hash': self.previous_hash,
            'nonce': self.nonce
        }
        block_string = json.dumps(block_data, sort_keys=True)
        return hashlib.sha256(block_string.encode()).hexdigest()

    def to_dict(self) -> dict:
        """Serialize block to dictionary for display."""
        return {
            'index': self.index,
            'timestamp': self.timestamp,
            'attack_path': self.attack_path,
            'risk_level': self.risk_level,
            'algorithm': self.algorithm,
            'source_node': self.source_node,
            'target_node': self.target_node,
            'path_cost': self.path_cost,
            'previous_hash': self.previous_hash[:16] + '...',   # Truncated for display
            'hash': self.hash[:16] + '...',
            'full_hash': self.hash
        }

    def __repr__(self):
        return (f"Block[{self.index}] {self.algorithm} "
                f"{self.source_node}→{self.target_node} "
                f"({self.risk_level}) hash={self.hash[:8]}...")


class AttackBlockchain:
    """
    Blockchain that logs all attack simulation events.
    
    Properties:
    - Immutable: Past logs cannot be altered without detection
    - Auditable: Full chain can be verified at any time
    - Traceable: Complete history of all simulated attacks
    
    Chain validation:
    - Each block's previous_hash must equal the prior block's hash
    - Each block's stored hash must match its computed hash
    """

    def __init__(self):
        self.chain: list[Block] = []
        self._create_genesis_block()

    def _create_genesis_block(self) -> None:
        """
        Genesis block: First block in the chain.
        Has no predecessor, so previous_hash = "0" * 64.
        """
        genesis = Block(
            index=0,
            attack_path=[],
            risk_level="NONE",
            algorithm="GENESIS",
            source_node=-1,
            target_node=-1,
            path_cost=0.0,
            previous_hash="0" * 64
        )
        self.chain.append(genesis)

    def add_attack_log(self, attack_path: list, risk_level: str,
                       algorithm: str, source_node: int,
                       target_node: int, path_cost: Optional[float]) -> Block:
        """
        Add a new attack event to the blockchain.
        
        The new block links to the previous block via previous_hash,
        creating an unbreakable chain of custody.
        
        Args:
            attack_path: Ordered list of nodes in the attack path
            risk_level: Severity classification
            algorithm: Which DSA algorithm found this path
            source_node: Starting node
            target_node: Goal node
            path_cost: Total attack cost
        
        Returns:
            The newly created Block
        """
        previous_block = self.chain[-1]
        new_block = Block(
            index=len(self.chain),
            attack_path=attack_path,
            risk_level=risk_level,
            algorithm=algorithm,
            source_node=source_node,
            target_node=target_node,
            path_cost=path_cost,
            previous_hash=previous_block.hash
        )
        self.chain.append(new_block)
        return new_block

    def is_chain_valid(self) -> tuple:
        """
        Verify integrity of the entire blockchain.
        
        Checks:
        1. Each block's stored hash matches its computed hash
        2. Each block's previous_hash matches the actual previous block's hash
        
        Returns:
            (is_valid: bool, issues: list of str)
        """
        issues = []

        for i in range(1, len(self.chain)):
            current = self.chain[i]
            previous = self.chain[i - 1]

            # Check 1: Block hash is valid
            expected_hash = current._compute_hash()
            if current.hash != expected_hash:
                issues.append(
                    f"Block {i}: Hash mismatch! "
                    f"Expected {expected_hash[:8]}... Got {current.hash[:8]}..."
                )

            # Check 2: Chain link is intact
            if current.previous_hash != previous.hash:
                issues.append(
                    f"Block {i}: Previous hash broken! "
                    f"Expected {previous.hash[:8]}... "
                    f"Got {current.previous_hash[:8]}..."
                )

        return (len(issues) == 0, issues)

    def get_chain_summary(self) -> list:
        """Return displayable summary of all blocks."""
        return [block.to_dict() for block in self.chain]

    def get_attack_history(self) -> list:
        """Return all attack events (excluding genesis block)."""
        return [
            {
                'block_index': block.index,
                'timestamp': block.timestamp,
                'algorithm': block.algorithm,
                'path': block.attack_path,
                'path_cost': block.path_cost,
                'risk_level': block.risk_level,
                'source': block.source_node,
                'target': block.target_node,
                'hash': block.hash[:12] + '...'
            }
            for block in self.chain[1:]   # Skip genesis
        ]

    def get_statistics(self) -> dict:
        """Compute statistics across all logged attacks."""
        events = self.get_attack_history()
        if not events:
            return {'total_events': 0}

        algo_counts = {}
        risk_counts = {}
        for event in events:
            algo = event['algorithm']
            risk = event['risk_level']
            algo_counts[algo] = algo_counts.get(algo, 0) + 1
            risk_counts[risk] = risk_counts.get(risk, 0) + 1

        costs = [e['path_cost'] for e in events if e['path_cost'] is not None]

        return {
            'total_events': len(events),
            'algorithm_usage': algo_counts,
            'risk_distribution': risk_counts,
            'avg_path_cost': round(sum(costs) / len(costs), 2) if costs else None,
            'chain_length': len(self.chain),
            'chain_valid': self.is_chain_valid()[0]
        }

    def __len__(self):
        return len(self.chain)

    def __repr__(self):
        valid, _ = self.is_chain_valid()
        return (f"AttackBlockchain({len(self.chain)} blocks, "
                f"valid={valid})")


def classify_path_risk(path: list, G, cost: Optional[float]) -> str:
    """
    Classify the risk level of an attack path.
    
    Args:
        path: List of node IDs
        G: Graph
        cost: Total path cost
    
    Returns:
        Risk level string
    """
    if not path:
        return 'NONE'

    avg_vuln = sum(G.nodes[n].get('vulnerability', 5) for n in path) / len(path)
    path_length = len(path)

    # Short paths through high-vulnerability nodes = most dangerous
    if avg_vuln >= 8 and path_length <= 4:
        return 'CRITICAL'
    elif avg_vuln >= 7 or path_length <= 3:
        return 'HIGH'
    elif avg_vuln >= 5:
        return 'MEDIUM'
    else:
        return 'LOW'
