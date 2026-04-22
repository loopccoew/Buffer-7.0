const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// DSA CORE DATA STRUCTURES
// ============================================================

/**
 * TRIE - for autocomplete search (O(m) insert/search where m = word length)
 * Used in: crop search, location search, hashtag search
 */
class TrieNode {
  constructor() {
    this.children = {};
    this.isEnd = false;
    this.data = null; // store metadata at leaf
  }
}

class Trie {
  constructor() { this.root = new TrieNode(); }

  insert(word, data = null) {
    let node = this.root;
    for (const ch of word.toLowerCase()) {
      if (!node.children[ch]) node.children[ch] = new TrieNode();
      node = node.children[ch];
    }
    node.isEnd = true;
    node.data = data;
  }

  search(prefix) {
    let node = this.root;
    for (const ch of prefix.toLowerCase()) {
      if (!node.children[ch]) return [];
      node = node.children[ch];
    }
    const results = [];
    this._dfs(node, prefix.toLowerCase(), results);
    return results.slice(0, 10);
  }

  _dfs(node, prefix, results) {
    if (node.isEnd) results.push({ word: prefix, data: node.data });
    for (const [ch, child] of Object.entries(node.children)) {
      this._dfs(child, prefix + ch, results);
    }
  }
}

/**
 * MAX-HEAP - for feed ranking by engagement score
 * Priority: likes*2 + comments*3 + shares*4 - age_hours*0.5
 * O(log n) insert/extract
 */
class MaxHeap {
  constructor() { this.heap = []; }

  _score(post) {
    const ageHours = (Date.now() - new Date(post.createdAt)) / 3600000;
    return post.likes * 2 + post.comments * 3 + post.shares * 4 - ageHours * 0.5;
  }

  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i)   { return 2 * i + 1; }
  _right(i)  { return 2 * i + 2; }

  push(post) {
    this.heap.push(post);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (!this.heap.length) return null;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) { this.heap[0] = last; this._siftDown(0); }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const p = this._parent(i);
      if (this._score(this.heap[p]) >= this._score(this.heap[i])) break;
      [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]];
      i = p;
    }
  }

  _siftDown(i) {
    const n = this.heap.length;
    while (true) {
      let max = i;
      const l = this._left(i), r = this._right(i);
      if (l < n && this._score(this.heap[l]) > this._score(this.heap[max])) max = l;
      if (r < n && this._score(this.heap[r]) > this._score(this.heap[max])) max = r;
      if (max === i) break;
      [this.heap[max], this.heap[i]] = [this.heap[i], this.heap[max]];
      i = max;
    }
  }

  topK(k) {
    const copy = new MaxHeap();
    copy.heap = [...this.heap];
    const result = [];
    while (result.length < k && copy.heap.length) result.push(copy.pop());
    return result;
  }
}

/**
 * KD-TREE - spatial indexing for nearest processing plants
 * O(log n) average nearest-neighbor query
 */
class KDNode {
  constructor(point, left = null, right = null) {
    this.point = point; // { lat, lng, data }
    this.left = left;
    this.right = right;
  }
}

class KDTree {
  constructor(points) {
    this.root = this._build(points, 0);
  }

  _build(points, depth) {
    if (!points.length) return null;
    const axis = depth % 2; // 0=lat, 1=lng
    const key = axis === 0 ? 'lat' : 'lng';
    points.sort((a, b) => a[key] - b[key]);
    const mid = Math.floor(points.length / 2);
    return new KDNode(
      points[mid],
      this._build(points.slice(0, mid), depth + 1),
      this._build(points.slice(mid + 1), depth + 1)
    );
  }

  _dist(a, b) {
    const dlat = a.lat - b.lat, dlng = a.lng - b.lng;
    return Math.sqrt(dlat * dlat + dlng * dlng);
  }

  nearest(query, k = 5) {
    const best = [];
    this._search(this.root, query, 0, best, k);
    return best.sort((a, b) => a.dist - b.dist);
  }

  _search(node, query, depth, best, k) {
    if (!node) return;
    const dist = this._dist(query, node.point);
    if (best.length < k || dist < best[best.length - 1].dist) {
      best.push({ ...node.point.data, dist: parseFloat((dist * 111).toFixed(2)) }); // convert deg to km
      best.sort((a, b) => a.dist - b.dist);
      if (best.length > k) best.pop();
    }
    const axis = depth % 2;
    const key = axis === 0 ? 'lat' : 'lng';
    const diff = query[key] - node.point[key];
    const [near, far] = diff < 0 ? [node.left, node.right] : [node.right, node.left];
    this._search(near, query, depth + 1, best, k);
    if (best.length < k || Math.abs(diff) < best[best.length - 1].dist / 111) {
      this._search(far, query, depth + 1, best, k);
    }
  }
}

/**
 * GRAPH + BFS/DFS - farmer social network
 * For "mutual followers" and "suggested farmers" features
 */
class Graph {
  constructor() { this.adj = new Map(); }

  addNode(id) { if (!this.adj.has(id)) this.adj.set(id, new Set()); }
  addEdge(u, v) { this.adj.get(u)?.add(v); this.adj.get(v)?.add(u); }

  // BFS to find farmers within 2 hops (suggestions)
  bfs(start, maxDepth = 2) {
    const visited = new Set([start]);
    const queue = [{ id: start, depth: 0 }];
    const suggestions = [];
    while (queue.length) {
      const { id, depth } = queue.shift();
      if (depth > 0 && depth <= maxDepth) suggestions.push(id);
      if (depth < maxDepth) {
        for (const neighbor of (this.adj.get(id) || [])) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push({ id: neighbor, depth: depth + 1 });
          }
        }
      }
    }
    return suggestions;
  }

  // Find mutual connections
  mutuals(u, v) {
    const uSet = this.adj.get(u) || new Set();
    const vSet = this.adj.get(v) || new Set();
    return [...uSet].filter(x => vSet.has(x));
  }
}

/**
 * LRU CACHE - cache hot posts/profiles (O(1) get/put)
 */
class LRUCache {
  constructor(capacity = 100) {
    this.capacity = capacity;
    this.map = new Map();
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  put(key, val) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) this.map.delete(this.map.keys().next().value);
    this.map.set(key, val);
  }
}

/**
 * UNION-FIND (DSU) - crop disease cluster detection
 * Group farmers reporting same disease in a region
 */
class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.size = new Array(n).fill(1);
  }

  find(x) {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
    return this.parent[x];
  }

  union(x, y) {
    const px = this.find(x), py = this.find(y);
    if (px === py) return false;
    if (this.rank[px] < this.rank[py]) { this.parent[px] = py; this.size[py] += this.size[px]; }
    else if (this.rank[px] > this.rank[py]) { this.parent[py] = px; this.size[px] += this.size[py]; }
    else { this.parent[py] = px; this.rank[px]++; this.size[px] += this.size[py]; }
    return true;
  }

  clusters() {
    const map = {};
    for (let i = 0; i < this.parent.length; i++) {
      const root = this.find(i);
      if (!map[root]) map[root] = [];
      map[root].push(i);
    }
    return Object.values(map);
  }
}

// ============================================================
// SEED DATA
// ============================================================

const usersDB = [
  { id: 'u1', name: 'Ramesh Patil', location: 'Nashik', lat: 20.00, lng: 73.78, crops: ['wheat', 'onion'], rating: 4.7, followers: 210, posts: 15, avatar: 'RP', lang: 'en' },
  { id: 'u2', name: 'Suresh Kumar', location: 'Nashik', lat: 19.99, lng: 73.80, crops: ['wheat', 'rice'], rating: 4.8, followers: 156, posts: 12, avatar: 'SK', lang: 'hi' },
  { id: 'u3', name: 'Anita Deshmukh', location: 'Pune', lat: 18.52, lng: 73.86, crops: ['grapes', 'cotton'], rating: 4.5, followers: 320, posts: 28, avatar: 'AD', lang: 'mr' },
  { id: 'u4', name: 'Vijay More', location: 'Solapur', lat: 17.68, lng: 75.90, crops: ['sugarcane'], rating: 4.2, followers: 88, posts: 7, avatar: 'VM', lang: 'mr' },
  { id: 'u5', name: 'Priya Kulkarni', location: 'Kolhapur', lat: 16.70, lng: 74.24, crops: ['rice', 'turmeric'], rating: 4.9, followers: 445, posts: 42, avatar: 'PK', lang: 'en' },
];

const postsDB = [
  { id: 'p1', userId: 'u2', content: 'Our organic wheat harvest is looking great this year! No chemical pesticides used. #OrganicFarming #Wheat', image: 'wheat', crop: 'wheat', likes: 124, comments: 18, shares: 9, createdAt: new Date(Date.now() - 3 * 3600000) },
  { id: 'p2', userId: 'u3', content: 'Early blight spotted on my grape vines near Pune. Anyone else facing this? #GrapeDisease #Help', image: 'grapes', crop: 'grapes', likes: 87, comments: 34, shares: 5, createdAt: new Date(Date.now() - 8 * 3600000) },
  { id: 'p3', userId: 'u5', content: 'Best turmeric harvest in 5 years using zero chemicals. AMA about organic farming! #Turmeric #Kolhapur', image: 'rice', crop: 'turmeric', likes: 312, comments: 56, shares: 28, createdAt: new Date(Date.now() - 24 * 3600000) },
  { id: 'p4', userId: 'u1', content: 'Testing drip irrigation on onion fields. Water saved 40%! #SmartFarming #Nashik', image: 'wheat', crop: 'onion', likes: 67, comments: 12, shares: 3, createdAt: new Date(Date.now() - 2 * 3600000) },
  { id: 'p5', userId: 'u4', content: 'Sugarcane crushing season is here! Record yield of 120 tons per acre. #Sugarcane #Solapur', image: 'rice', crop: 'sugarcane', likes: 44, comments: 8, shares: 2, createdAt: new Date(Date.now() - 48 * 3600000) },
];

const plantsDB = [
  { id: 'pl1', name: 'Green Energy Bio', type: 'biogas', lat: 19.97, lng: 73.76, accepts: ['Cow Dung', 'Husk', 'Rice Straw'], phone: '+91-9876543210', capacity: '500 tons/day' },
  { id: 'pl2', name: 'Maharashtra Biomass', type: 'biomass', lat: 20.02, lng: 73.81, accepts: ['Cotton Stalks', 'Wheat Straw'], phone: '+91-9123456789', capacity: '200 tons/day' },
  { id: 'pl3', name: 'Sahyadri Biogas', type: 'biogas', lat: 18.55, lng: 73.88, accepts: ['Food Waste', 'Cow Dung'], phone: '+91-9988776655', capacity: '300 tons/day' },
  { id: 'pl4', name: 'Deccan Energy', type: 'biomass', lat: 17.70, lng: 75.92, accepts: ['Sugarcane Bagasse'], phone: '+91-9871234567', capacity: '800 tons/day' },
  { id: 'pl5', name: 'Konkan Biotech', type: 'biogas', lat: 16.68, lng: 74.22, accepts: ['Rice Husk', 'Banana Waste'], phone: '+91-9765432198', capacity: '150 tons/day' },
];

const learnDB = [
  { id: 'l1', title: 'Modern Organic Rice Farming Tech', category: 'Crops', author: 'Dr. Rajesh Iyer', duration: '12 min video', type: 'video', image: 'rice' },
  { id: 'l2', title: 'Natural Pest Control for Organic Cotton', category: 'Crop Care', author: 'Dr. Arjun Patil', duration: '10 min read', type: 'article', image: 'cotton' },
  { id: 'l3', title: 'Drip Irrigation Setup Guide', category: 'Equipment', author: 'Eng. Meera Shah', duration: '8 min video', type: 'video', image: 'irrigation' },
  { id: 'l4', title: 'Soil Testing & NPK Management', category: 'Soil Health', author: 'Dr. Kavita More', duration: '15 min read', type: 'article', image: 'soil' },
];

// ============================================================
// INITIALIZE DSA STRUCTURES
// ============================================================

// 1. Trie: Index crops, locations, hashtags
const searchTrie = new Trie();
['wheat', 'rice', 'grapes', 'onion', 'cotton', 'turmeric', 'sugarcane', 'tomato', 'potato', 'maize']
  .forEach(c => searchTrie.insert(c, { type: 'crop', name: c }));
['nashik', 'pune', 'solapur', 'kolhapur', 'aurangabad', 'nagpur', 'mumbai']
  .forEach(l => searchTrie.insert(l, { type: 'location', name: l }));
['organicfarming', 'wheat', 'grapeDisease', 'smartfarming', 'turmeric']
  .forEach(h => searchTrie.insert(h, { type: 'hashtag', name: '#' + h }));

// 2. Heap: Build ranked feed
const feedHeap = new MaxHeap();
postsDB.forEach(p => feedHeap.push(p));

// 3. KD-Tree: Index plant locations
const kdTree = new KDTree(plantsDB.map(p => ({ lat: p.lat, lng: p.lng, data: p })));

// 4. Graph: Farmer social network
const socialGraph = new Graph();
usersDB.forEach(u => socialGraph.addNode(u.id));
socialGraph.addEdge('u1', 'u2'); socialGraph.addEdge('u1', 'u3');
socialGraph.addEdge('u2', 'u3'); socialGraph.addEdge('u3', 'u5');
socialGraph.addEdge('u4', 'u5');

// 5. LRU Cache
const postCache = new LRUCache(50);

// 6. Union-Find: Disease cluster (simulate disease reports in regions)
const diseaseReports = ['p2', 'p2b', 'p2c']; // indexes 0,1,2
const uf = new UnionFind(diseaseReports.length);
uf.union(0, 1); uf.union(1, 2); // all in same cluster

// ============================================================
// API ROUTES
// ============================================================

// GET /api/feed?userId=u1&crop=wheat&page=1
// Uses MaxHeap for ranked feed
app.get('/api/feed', (req, res) => {
  const { userId, crop, page = 1 } = req.query;
  const limit = 10;
  let posts = feedHeap.topK(50);

  if (crop && crop !== 'all') posts = posts.filter(p => p.crop === crop);

  const enriched = posts.map(p => ({
    ...p,
    user: usersDB.find(u => u.id === p.userId),
    score: Math.round(p.likes * 2 + p.comments * 3 + p.shares * 4),
    timeAgo: getTimeAgo(p.createdAt)
  }));

  const start = (page - 1) * limit;
  res.json({ posts: enriched.slice(start, start + limit), total: enriched.length });
});

// GET /api/search?q=whe
// Uses Trie for O(m) prefix search
app.get('/api/search', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 1) return res.json([]);
  const results = searchTrie.search(q);
  res.json(results);
});

// GET /api/plants/nearby?lat=20.00&lng=73.78&k=5
// Uses KD-Tree for spatial nearest-neighbor
app.get('/api/plants/nearby', (req, res) => {
  const { lat = 20.00, lng = 73.78, k = 5 } = req.query;
  const nearest = kdTree.nearest({ lat: parseFloat(lat), lng: parseFloat(lng) }, parseInt(k));
  res.json(nearest);
});

// GET /api/plants
app.get('/api/plants', (req, res) => {
  const { type, q } = req.query;
  let plants = [...plantsDB];
  if (type && type !== 'all') plants = plants.filter(p => p.type === type);
  if (q) plants = plants.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
  res.json(plants);
});

// GET /api/users/:id/suggestions
// Uses BFS on social graph
app.get('/api/users/:id/suggestions', (req, res) => {
  const { id } = req.params;
  const suggested = socialGraph.bfs(id, 2);
  const users = suggested.map(uid => usersDB.find(u => u.id === uid)).filter(Boolean);
  res.json(users);
});

// GET /api/users/:id
app.get('/api/users/:id', (req, res) => {
  const cached = postCache.get(req.params.id);
  if (cached !== -1) return res.json({ ...cached, fromCache: true });
  const user = usersDB.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  postCache.put(req.params.id, user);
  res.json(user);
});

// POST /api/posts
app.post('/api/posts', (req, res) => {
  const { userId, content, crop, image } = req.body;
  const post = {
    id: 'p' + Date.now(),
    userId, content, crop,
    image: image || 'wheat',
    likes: 0, comments: 0, shares: 0,
    createdAt: new Date()
  };
  postsDB.push(post);
  feedHeap.push(post);
  res.status(201).json(post);
});

// POST /api/posts/:id/like
app.post('/api/posts/:id/like', (req, res) => {
  const post = postsDB.find(p => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Not found' });
  post.likes++;
  res.json({ likes: post.likes });
});

// GET /api/learn?category=all
app.get('/api/learn', (req, res) => {
  const { category } = req.query;
  let content = [...learnDB];
  if (category && category !== 'all') content = content.filter(c => c.category === category);
  res.json(content);
});

// GET /api/dsa/info - expose DSA structure stats (dev endpoint)
app.get('/api/dsa/info', (req, res) => {
  res.json({
    trie: { description: 'Prefix search for crops/locations/hashtags', complexity: 'O(m) search' },
    maxHeap: { description: 'Feed ranking by engagement', heapSize: feedHeap.heap.length, complexity: 'O(log n) insert' },
    kdTree: { description: 'Spatial nearest plants', points: plantsDB.length, complexity: 'O(log n) NN query' },
    graph: { description: 'Social network BFS/DFS', nodes: socialGraph.adj.size, complexity: 'O(V+E) BFS' },
    lruCache: { description: 'Hot user/post caching', capacity: postCache.capacity, complexity: 'O(1) get/put' },
    unionFind: { description: 'Disease cluster detection', clusters: uf.clusters().length, complexity: 'O(α(n)) amortized' },
  });
});

// GET /api/disease/clusters
app.get('/api/disease/clusters', (req, res) => {
  res.json({ clusters: uf.clusters(), total: uf.clusters().length });
});

// Helpers
function getTimeAgo(date) {
  const h = Math.floor((Date.now() - new Date(date)) / 3600000);
  if (h < 1) return 'just now';
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

app.listen(4000, () => console.log('AGROYUKTI backend running on :4000'));
module.exports = app;
