# ShadeRoute Backend - Run Instructions

## Prerequisites

- **Java 17 or higher** installed
- **Maven 3.8+** installed
- **Git** (optional, for cloning)

---

## Quick Start (Command Line)

### 1. Navigate to Project Directory
```bash
cd "C:\Users\harsh\OneDrive\Desktop\BUFFER 7.0\ShadeRoute"
```

### 2. Build the Project
```bash
mvn clean package
```
Expected output ends with: `BUILD SUCCESS`

### 3. Run the Application
```bash
mvn spring-boot:run
```

You should see:
```
... 
Started ShadeRouteApplication in X.XXX seconds
```

### 4. Verify It's Running
Open another terminal and run:
```bash
curl http://localhost:8080/api/health
```

Expected response:
```json
{
  "status" : "ok",
  "service" : "ShadeRoute Backend",
  "version" : "1.0.0",
  "timestamp" : 1234567890
}
```

---

## Opening in VS Code

### 1. Open Folder
```
File → Open Folder → select ShadeRoute folder
```

### 2. Install Extensions
- **Extension Pack for Java** (Microsoft)
- **Spring Boot Extension Pack** (Pivotal)
- **REST Client** (Huachao Mao) - optional, for API testing

### 3. Build
```
Terminal → Run Build Task → Maven: package
```

### 4. Run
Press **Ctrl+Shift+D** (Debug) or use:
```
Command Palette (Ctrl+Shift+P) → Spring Boot: Start
```

### 5. View Logs
Logs appear in the integrated terminal output

---

## Opening in IntelliJ IDEA

### 1. Open Project
```
File → Open → select ShadeRoute folder
```

### 2. Configure JDK (if needed)
```
File → Project Structure → Project → SDK → Java 17+
```

### 3. Run Maven Clean Install
Right-click `pom.xml` → Run Maven → clean → install

### 4. Run Application
```
Right-click ShadeRouteApplication.java → Run 'ShadeRouteApplication.main()'
```

Or use the green play button (▶) in the top toolbar

### 5. View Output
Check the **Run** panel at the bottom for logs

### 6. Debug (Optional)
```
Right-click ShadeRouteApplication.java → Debug 'ShadeRouteApplication'
```

---

## Docker Execution (Optional)

### 1. Build Docker Image
```bash
mvn clean package
docker build -t shaderoute:latest .
```

### 2. Run Container
```bash
docker run -p 8080:8080 shaderoute:latest
```

---

## Testing the APIs

### Option 1: Using cURL (Command Line)

```bash
# Health check
curl http://localhost:8080/api/health

# Get all nodes
curl http://localhost:8080/api/nodes

# Get all edges
curl http://localhost:8080/api/edges

# Find routes
curl "http://localhost:8080/api/routes?start=1&end=8"

# Get heatmap
curl http://localhost:8080/api/heatmap

# Tree plantation priority
curl http://localhost:8080/api/planner/tree-priority

# Top 5 urgent roads
curl "http://localhost:8080/api/planner/top-priority?limit=5"

# Planner statistics
curl http://localhost:8080/api/planner/statistics
```

---

### Option 2: Using Postman

1. **Download Postman** from https://www.postman.com/downloads/

2. **Create a New Request**:
   - Method: **GET**
   - URL: `http://localhost:8080/api/health`
   - Click **Send**

3. **Test Route Finding**:
   - URL: `http://localhost:8080/api/routes?start=1&end=8`
   - Click **Send**

4. **Export Collection** (optional):
   - Use Postman's export feature to save collections

---

### Option 3: Using VS Code REST Client Extension

1. Install **REST Client** extension (Huachao Mao)

2. Create file: `test.http`

3. Add requests:
```http
### Health Check
GET http://localhost:8080/api/health

### Get Nodes
GET http://localhost:8080/api/nodes

### Get Routes
GET http://localhost:8080/api/routes?start=1&end=8

### Get Heatmap
GET http://localhost:8080/api/heatmap

### Tree Priority
GET http://localhost:8080/api/planner/tree-priority

### Top Priority
GET http://localhost:8080/api/planner/top-priority?limit=10

### Statistics
GET http://localhost:8080/api/planner/statistics
```

4. Click **Send Request** above each request to test

---

### Option 4: Using Browser

Simply copy and paste these URLs into your browser address bar:

```
http://localhost:8080/api/health
http://localhost:8080/api/nodes
http://localhost:8080/api/edges
http://localhost:8080/api/routes?start=1&end=8
http://localhost:8080/api/heatmap
http://localhost:8080/api/planner/tree-priority
http://localhost:8080/api/planner/top-priority?limit=10
http://localhost:8080/api/planner/statistics
```

---

## Troubleshooting

### Problem: "Java 17 not found"
**Solution**: Install Java 17+
```bash
# Check current version
java -version

# On Windows:
# Download from https://www.oracle.com/java/technologies/javase/jdk17-archive-download.html
# Install and add to PATH
```

### Problem: "Maven not found"
**Solution**: Install Maven
```bash
# On Windows: Download from https://maven.apache.org/download.cgi
# Extract and add to PATH

# Verify
mvn -version
```

### Problem: "Port 8080 already in use"
**Solution**: Change port in `application.properties`
```properties
server.port=8090
```

### Problem: "Spring Boot doesn't start"
**Solution**: Check logs for errors
```bash
# Run with debug logging
mvn spring-boot:run -Dspring-boot.run.arguments="--debug"
```

### Problem: "CORS errors from frontend"
**Solution**: Check `CorsConfig.java` - add your frontend origin:
```java
.allowedOrigins("http://your-frontend-url:3000")
```

---

## Project Layout

```
ShadeRoute/
├── pom.xml                              # Maven configuration
├── README.md                            # Project documentation
├── RUN_INSTRUCTIONS.md                  # This file
├── src/
│   ├── main/
│   │   ├── java/com/shaderoute/
│   │   │   ├── ShadeRouteApplication.java       # Entry point
│   │   │   ├── controller/
│   │   │   │   ├── HealthController.java
│   │   │   │   ├── RouteController.java
│   │   │   │   └── PlannerController.java
│   │   │   ├── service/
│   │   │   │   ├── GraphService.java
│   │   │   │   ├── RouteService.java
│   │   │   │   └── PlannerService.java
│   │   │   ├── model/
│   │   │   │   ├── Node.java
│   │   │   │   ├── Edge.java
│   │   │   │   ├── PathResult.java
│   │   │   │   ├── RouteResponse.java
│   │   │   │   └── PlannerRoad.java
│   │   │   ├── data/
│   │   │   │   └── GraphDataLoader.java
│   │   │   └── config/
│   │   │       └── CorsConfig.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/                            # Tests (optional)
└── target/                              # Build output
```

---

## Expected Endpoints Summary

| Method | Endpoint | Description | Params |
|--------|----------|-------------|--------|
| GET | `/health` | Health check | - |
| GET | `/nodes` | All nodes | - |
| GET | `/edges` | All edges | - |
| GET | `/routes` | Route finding | start, end |
| GET | `/heatmap` | Heat map data | - |
| GET | `/planner/tree-priority` | All roads prioritized | - |
| GET | `/planner/top-priority` | Top N roads | limit |
| GET | `/planner/statistics` | Planning stats | - |

---

## Performance Tips

1. **Use cURL for batch testing**
   ```bash
   for i in {1..10}; do curl http://localhost:8080/api/health; done
   ```

2. **Monitor memory usage**
   ```bash
   # On Windows in PowerShell
   Get-Process java
   
   # Or use: tasklist | findstr java
   ```

3. **Enable debug logging** (application.properties)
   ```properties
   logging.level.com.shaderoute=DEBUG
   ```

---

## Next Steps

1. ✅ **Start the server** using one of the methods above
2. ✅ **Test the endpoints** using cURL or Postman
3. ✅ **Verify graph data** by calling `/nodes` and `/edges`
4. ✅ **Test route finding** with `/routes?start=1&end=8`
5. ✅ **Connect frontend** to these APIs via CORS

---

## Common API Test Scenarios

### Scenario 1: Find fastest route from Gate to Bus Stop
```
GET /routes?start=1&end=8
```

### Scenario 2: Find coolest route from Canteen to Park
```
GET /routes?start=4&end=6
```

### Scenario 3: Get top 10 roads needing trees
```
GET /planner/top-priority?limit=10
```

### Scenario 4: Check overall planning statistics
```
GET /planner/statistics
```

---

## Support

If issues persist:
1. Check logs in terminal output
2. Verify Java and Maven versions
3. Ensure port 8080 is available
4. Review error messages carefully

**Backend is ready to serve your ShadeRoute frontend!** 🌱
