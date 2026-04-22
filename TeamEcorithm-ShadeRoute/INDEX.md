# ShadeRoute Backend - Complete File Index

## 📚 Documentation

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **QUICK_START.md** | ⚡ Get running in 30 seconds | 2 min |
| **README.md** | 📖 Complete project documentation | 15 min |
| **RUN_INSTRUCTIONS.md** | 🔧 Detailed setup guide (IDE + CLI) | 10 min |
| **PROJECT_SUMMARY.md** | 🏗️ Architecture & file breakdown | 10 min |
| **INDEX.md** | 📋 This file | 5 min |

**Recommended Reading Order**: QUICK_START → README → RUN_INSTRUCTIONS → PROJECT_SUMMARY

---

## 💻 Source Code

### Entry Point
- **ShadeRouteApplication.java** - Spring Boot main class

### Controllers (REST Endpoints)
- **HealthController.java** - Health check (GET /health)
- **RouteController.java** - Routes & graph data (GET /nodes, /edges, /routes, /heatmap)
- **PlannerController.java** - Tree planning (GET /planner/tree-priority, /top-priority, /statistics)

### Services (Business Logic)
- **GraphService.java** - Graph management & storage (adjacency list)
- **RouteService.java** - Route algorithms (Dijkstra, weighted variants)
- **PlannerService.java** - Tree priority ranking

### Models (Domain Objects)
- **Node.java** - Geographic location (id, name, lat, lng)
- **Edge.java** - Road segment (distance, heat, shade, trees, pollution, etc.)
- **PathResult.java** - Route result (path, metrics, score)
- **RouteResponse.java** - Container for 3 route types
- **PlannerRoad.java** - Road with priority score

### Data Layer
- **GraphDataLoader.java** - 15 nodes + 31 edges seed data

### Configuration
- **CorsConfig.java** - CORS setup for frontend (localhost:3000)

---

## ⚙️ Configuration Files

| File | Purpose |
|------|---------|
| **pom.xml** | Maven dependencies & build configuration |
| **application.properties** | Spring Boot settings (port, logging, context path) |
| **.gitignore** | Git ignore patterns |

---

## 🧪 Testing & API

| File | Purpose | How to Use |
|------|---------|-----------|
| **ShadeRoute-API.postman_collection.json** | Postman import | Import in Postman app |
| **test-api.sh** | Bash testing script | `bash test-api.sh` (Linux/Mac) |

---

## 🗂️ Complete Directory Tree

```
ShadeRoute/
├── Documentation
│   ├── QUICK_START.md                          # Start here!
│   ├── README.md                               # Full docs
│   ├── RUN_INSTRUCTIONS.md                     # Setup guide
│   ├── PROJECT_SUMMARY.md                      # Architecture
│   └── INDEX.md                                # This file
│
├── Build Configuration
│   ├── pom.xml                                 # Maven config
│   ├── .gitignore                              # Git patterns
│   └── ShadeRoute-API.postman_collection.json  # Postman
│
├── Testing
│   └── test-api.sh                             # API tests
│
└── Source Code (src/main/)
    ├── java/com/shaderoute/
    │   ├── ShadeRouteApplication.java          # Entry point
    │   │
    │   ├── controller/
    │   │   ├── HealthController.java           # /health
    │   │   ├── RouteController.java            # /routes, /heatmap
    │   │   └── PlannerController.java          # /planner/*
    │   │
    │   ├── service/
    │   │   ├── GraphService.java               # Graph ops
    │   │   ├── RouteService.java               # Algorithms
    │   │   └── PlannerService.java             # Priority ranking
    │   │
    │   ├── model/
    │   │   ├── Node.java                       # Location
    │   │   ├── Edge.java                       # Road
    │   │   ├── PathResult.java                 # Route result
    │   │   ├── RouteResponse.java              # 3 routes
    │   │   └── PlannerRoad.java                # Priority road
    │   │
    │   ├── data/
    │   │   └── GraphDataLoader.java            # Seed data
    │   │
    │   └── config/
    │       └── CorsConfig.java                 # CORS
    │
    └── resources/
        └── application.properties               # Config
```

---

## 🚀 Quick Reference Commands

### Build & Run
```bash
# Navigate to project
cd ShadeRoute

# Build
mvn clean package

# Run
mvn spring-boot:run

# Run on different port
server.port=9000 mvn spring-boot:run
```

### Test APIs
```bash
# Health
curl http://localhost:8080/api/health

# Routes
curl "http://localhost:8080/api/routes?start=1&end=8"

# Tree priority
curl http://localhost:8080/api/planner/tree-priority

# Top 5 urgent
curl "http://localhost:8080/api/planner/top-priority?limit=5"

# Statistics
curl http://localhost:8080/api/planner/statistics
```

---

## 📋 API Endpoints Summary

### 1. Health (1)
```
GET /api/health
```

### 2. Graph (2)
```
GET /api/nodes
GET /api/edges
```

### 3. Routes (2)
```
GET /api/routes?start=1&end=8
GET /api/heatmap
```

### 4. Planning (3)
```
GET /api/planner/tree-priority
GET /api/planner/top-priority?limit=10
GET /api/planner/statistics
```

**Total: 8 Public Endpoints**

---

## 🎯 Core Algorithms

| Algorithm | Purpose | Used In |
|-----------|---------|---------|
| **Dijkstra** | Shortest path | All 3 route types |
| **Multi-factor Weighted** | Comfort optimization | Coolest route |
| **Normalized Balanced** | Equal weighting | Balanced route |
| **Priority Scoring** | Tree need ranking | Planner |

---

## 📊 Project Statistics

| Metric | Count |
|--------|-------|
| **Java Classes** | 12 |
| **Total Lines of Code** | ~2,000 |
| **Nodes (Locations)** | 15 |
| **Edges (Roads)** | 31+ |
| **REST Endpoints** | 8 |
| **Test Scenarios** | 9+ (in Postman) |
| **Error Cases** | 5+ handled |

---

## ✨ Key Features

✅ **Three Route Types**: Fastest, Coolest, Balanced
✅ **Graph Algorithms**: Proper Dijkstra implementation
✅ **Smart Planning**: Tree plantation priority scoring
✅ **REST API**: 8 comprehensive endpoints
✅ **Error Handling**: Validation + meaningful messages
✅ **CORS Ready**: Frontend integration configured
✅ **Seed Data**: Realistic 15-node network
✅ **Documentation**: 5 guides + inline comments
✅ **Testing Support**: Postman + cURL examples
✅ **Extensible**: Ready for database, caching, auth

---

## 🔄 Development Workflow

```
1. Read QUICK_START.md
        ↓
2. Run: mvn spring-boot:run
        ↓
3. Test: curl http://localhost:8080/api/health
        ↓
4. Import Postman collection
        ↓
5. Test all endpoints
        ↓
6. Check README.md for algorithms
        ↓
7. Modify seed data if needed
        ↓
8. Add new endpoints/features
        ↓
9. Connect frontend to APIs
```

---

## 🎓 Understanding the Code

### For Beginners
1. Start with QUICK_START.md
2. Run the server
3. Test endpoints with cURL
4. Read model classes (Node.java, Edge.java)
5. Understand GraphDataLoader (seed data)

### For Intermediate
1. Study GraphService (adjacency list)
2. Learn Dijkstra in RouteService
3. Understand weight functions
4. Review controller classes
5. Test with Postman

### For Advanced
1. Modify algorithms in RouteService
2. Adjust seed data in GraphDataLoader
3. Add new controller endpoints
4. Implement database persistence
5. Add caching layer

---

## 🛠️ Modification Guide

### Change Port
**File**: `src/main/resources/application.properties`
```properties
server.port=9000
```

### Add CORS Origin
**File**: `src/main/java/com/shaderoute/config/CorsConfig.java`
```java
.allowedOrigins("http://your-frontend.com:3000")
```

### Modify Seed Data
**File**: `src/main/java/com/shaderoute/data/GraphDataLoader.java`
- Edit `loadNodes()` to add/remove locations
- Edit `loadEdges()` to adjust road metrics

### Change Algorithm Weights
**File**: `src/main/java/com/shaderoute/service/RouteService.java`
- Modify `ALPHA`, `BETA`, `GAMMA`, `DELTA`, `EPSILON` constants
- Update weight calculation methods

---

## 📦 Dependencies

```
spring-boot-starter-web  3.2.0  (REST APIs)
jackson-databind         (JSON)
junit                    (Testing)
lombok                   (Optional)
```

---

## 🌍 Frontend Integration

**CORS Configured For**: `http://localhost:3000`

**Example Frontend Call**:
```javascript
fetch('http://localhost:8080/api/routes?start=1&end=8')
  .then(r => r.json())
  .then(data => console.log(data.routes.fastest))
```

---

## 📞 Troubleshooting Quick Links

| Issue | Solution |
|-------|----------|
| Port 8080 in use | Change `server.port` in properties |
| Java not found | Install Java 17+ |
| Maven not found | Install Maven 3.8+ |
| CORS errors | Update `CorsConfig.java` |
| No routes found | Check `GraphDataLoader.java` |
| Build fails | Run `mvn clean install -U` |

See [RUN_INSTRUCTIONS.md](RUN_INSTRUCTIONS.md#troubleshooting) for detailed help.

---

## 🎉 You're All Set!

**Next Step**: Open `QUICK_START.md` and run the server!

**Questions?** Check the appropriate guide:
- Setup → `RUN_INSTRUCTIONS.md`
- APIs → `README.md`
- Architecture → `PROJECT_SUMMARY.md`
- Code → Inline comments in source

---

**🌱 Happy greener routing!** 🚶
