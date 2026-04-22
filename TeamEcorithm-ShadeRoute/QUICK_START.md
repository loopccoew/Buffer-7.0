# ShadeRoute Backend - QUICK START (30 seconds)

## TL;DR - Run This Now

### Windows PowerShell
```powershell
cd "C:\Users\harsh\OneDrive\Desktop\BUFFER 7.0\ShadeRoute"
mvn clean spring-boot:run
```

---

## Verify It's Working

Open another terminal:
```bash
curl http://localhost:8080/api/health
```

Expected output:
```json
{"status":"ok","service":"ShadeRoute Backend","version":"1.0.0"}
```

---

## Test Key Endpoints

### Find Routes
```bash
curl "http://localhost:8080/api/routes?start=1&end=8"
```

### Get Tree Priority
```bash
curl http://localhost:8080/api/planner/tree-priority
```

---

## Using Postman?

1. Download Postman from https://www.postman.com
2. Import collection: `ShadeRoute-API.postman_collection.json`
3. Click any request → **Send**

---

## Change Port

Edit `src/main/resources/application.properties`:
```properties
server.port=9000
```

Then restart and access: `http://localhost:9000/api`

---

## Full Documentation

- **Setup Instructions**: See [RUN_INSTRUCTIONS.md](RUN_INSTRUCTIONS.md)
- **API Docs**: See [README.md](README.md)
- **Algorithms**: See [README.md](README.md#core-algorithms)

---

**🚀 Server should be running at `http://localhost:8080/api`**

**🌱 Ready to build healthier pedestrian routes!**
