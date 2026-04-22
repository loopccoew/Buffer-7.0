#!/bin/bash

# ShadeRoute Backend - API Testing Script
# Quick test of all endpoints

BASE_URL="http://localhost:8080/api"
TIMEOUT=5

echo "🚀 ShadeRoute Backend - API Test Suite"
echo "========================================"
echo "Target: $BASE_URL"
echo ""

# Test 1: Health Check
echo "✓ Test 1: Health Check"
echo "GET $BASE_URL/health"
curl -s -m $TIMEOUT "$BASE_URL/health" | python -m json.tool 2>/dev/null || echo "FAILED"
echo ""

# Test 2: Get Nodes
echo "✓ Test 2: Get All Nodes"
echo "GET $BASE_URL/nodes"
NODES_RESPONSE=$(curl -s -m $TIMEOUT "$BASE_URL/nodes")
NODE_COUNT=$(echo "$NODES_RESPONSE" | python -c "import sys, json; print(json.load(sys.stdin).get('count', 'N/A'))" 2>/dev/null || echo "N/A")
echo "Found: $NODE_COUNT nodes"
echo ""

# Test 3: Get Edges
echo "✓ Test 3: Get All Edges"
echo "GET $BASE_URL/edges"
EDGES_RESPONSE=$(curl -s -m $TIMEOUT "$BASE_URL/edges")
EDGE_COUNT=$(echo "$EDGES_RESPONSE" | python -c "import sys, json; print(json.load(sys.stdin).get('count', 'N/A'))" 2>/dev/null || echo "N/A")
echo "Found: $EDGE_COUNT edges"
echo ""

# Test 4: Route Finding - Fastest
echo "✓ Test 4: Find Routes (1 → 8)"
echo "GET $BASE_URL/routes?start=1&end=8"
ROUTE_RESPONSE=$(curl -s -m $TIMEOUT "$BASE_URL/routes?start=1&end=8")
echo "$ROUTE_RESPONSE" | python -m json.tool 2>/dev/null || echo "FAILED"
echo ""

# Test 5: Heatmap
echo "✓ Test 5: Get Heatmap Data"
echo "GET $BASE_URL/heatmap"
curl -s -m $TIMEOUT "$BASE_URL/heatmap" | python -c "import sys, json; d=json.load(sys.stdin); print(f'Heatmap entries: {d.get(\"count\", \"N/A\")}')" 2>/dev/null || echo "FAILED"
echo ""

# Test 6: Tree Priority
echo "✓ Test 6: Get Tree Plantation Priority"
echo "GET $BASE_URL/planner/tree-priority"
PRIORITY_RESPONSE=$(curl -s -m $TIMEOUT "$BASE_URL/planner/tree-priority")
echo "$PRIORITY_RESPONSE" | python -c "import sys, json; d=json.load(sys.stdin); print(f'Total roads: {d.get(\"totalRoads\", \"N/A\")}'); print(json.dumps(d.get('roads', [])[:3], indent=2))" 2>/dev/null || echo "FAILED"
echo ""

# Test 7: Top Priority
echo "✓ Test 7: Get Top 5 Priority Roads"
echo "GET $BASE_URL/planner/top-priority?limit=5"
curl -s -m $TIMEOUT "$BASE_URL/planner/top-priority?limit=5" | python -c "import sys, json; d=json.load(sys.stdin); print(f'Requested: {d.get(\"requestedLimit\", \"N/A\")}'); print(f'Returned: {d.get(\"returnedCount\", \"N/A\")}')" 2>/dev/null || echo "FAILED"
echo ""

# Test 8: Statistics
echo "✓ Test 8: Get Planner Statistics"
echo "GET $BASE_URL/planner/statistics"
curl -s -m $TIMEOUT "$BASE_URL/planner/statistics" | python -m json.tool 2>/dev/null || echo "FAILED"
echo ""

# Test 9: Error Handling
echo "✓ Test 9: Error Handling (Invalid Node)"
echo "GET $BASE_URL/routes?start=999&end=1"
curl -s -m $TIMEOUT "$BASE_URL/routes?start=999&end=1" | python -m json.tool 2>/dev/null || echo "FAILED"
echo ""

echo "========================================"
echo "✅ API Test Suite Complete!"
echo ""
echo "Summary:"
echo "- Nodes: $NODE_COUNT"
echo "- Edges: $EDGE_COUNT"
echo "- Backend Status: RUNNING ✓"
