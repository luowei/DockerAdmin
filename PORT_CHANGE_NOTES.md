# Port Change Documentation

## ⚠️ Important: Port Changed from 5000 → 5001

### Reason
The default port has been changed from **5000** to **5001** because **port 5000 is occupied by macOS ControlCenter** (AirPlay Receiver service).

### What Was Changed

#### 1. Backend Configuration Files
- ✅ `backend/.env.example` - PORT=5001
- ✅ `backend/src/config/env.ts` - default('5001')

#### 2. Docker Compose Configuration
- ✅ `docker-compose.yml`:
  - Backend ports: `5001:5001`
  - Backend PORT env: `${BACKEND_PORT:-5001}`
  - Frontend API_URL: `http://localhost:5001`
  - Frontend WS_URL: `ws://localhost:5001`
  - Backend healthcheck: `http://localhost:5001/api/health`

#### 3. Environment Files
- ✅ `.env.example` - Added BACKEND_PORT=5001 with comment

#### 4. Documentation Files
- ✅ `README.md`:
  - All API endpoints updated to 5001
  - Environment variables section updated
  - Access URLs updated
  - Troubleshooting section updated

- ✅ `QUICKSTART.md`:
  - All curl examples updated to 5001
  - Access URLs updated
  - Added note about port change

- ✅ `PROJECT_SUMMARY.md`:
  - All API examples updated to 5001
  - Installation instructions updated
  - Important notes section updated

#### 5. Scripts
- ✅ `scripts/setup.sh`:
  - Output messages updated to 5001
  - Added warning note about port change

### Access URLs (Updated)

```
Frontend:     http://localhost:3000
Backend API:  http://localhost:5001/api/v1
Health Check: http://localhost:5001/health
WebSocket:    ws://localhost:5001
```

### If You Need to Change the Port Again

#### Option 1: Environment Variable (Recommended)
Edit `.env` file:
```env
BACKEND_PORT=<your-port>
```

#### Option 2: Docker Compose Override
Create `docker-compose.override.yml`:
```yaml
version: '3.8'
services:
  backend:
    ports:
      - "<your-port>:5001"
    environment:
      - PORT=<your-port>
```

#### Option 3: Direct Edit
Edit `docker-compose.yml` and change:
```yaml
backend:
  ports:
    - "<your-port>:5001"
  environment:
    - PORT=${BACKEND_PORT:-<your-port>}
```

### Verification

After starting the services, verify the port is correctly configured:

```bash
# Check if port 5001 is listening
lsof -i :5001

# Test the health endpoint
curl http://localhost:5001/health

# View backend logs
docker-compose logs backend | grep "Server running"
```

Expected output:
```
🚀 Server running on port 5001
```

### macOS ControlCenter Conflict

If you encounter issues with port 5000 on macOS:

1. **Check what's using port 5000:**
   ```bash
   lsof -i :5000
   ```

2. **Disable AirPlay Receiver (if not needed):**
   - System Preferences → Sharing
   - Uncheck "AirPlay Receiver"

3. **Or just use port 5001** (recommended - already configured!)

### Migration from Old Setup

If you were using the old 5000 port configuration:

1. **Pull latest changes:**
   ```bash
   git pull origin main
   ```

2. **Stop existing containers:**
   ```bash
   docker-compose down
   ```

3. **Update .env file:**
   ```bash
   # If .env exists, update it manually
   # Or regenerate from template
   cp .env.example .env
   ```

4. **Restart services:**
   ```bash
   docker-compose up -d
   ```

5. **Update any API clients/scripts:**
   - Change all `localhost:5000` to `localhost:5001`
   - Update any saved curl commands
   - Update Postman/Insomnia collections

### Testing After Port Change

```bash
# 1. Register a test user
curl -X POST http://localhost:5001/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"test","email":"test@example.com","password":"test123"}'

# 2. Login
curl -X POST http://localhost:5001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"test","password":"test123"}'

# 3. Check health
curl http://localhost:5001/health

# All should work with port 5001
```

### Summary of Changes

| File | Old Value | New Value |
|------|-----------|-----------|
| backend/.env.example | PORT=5000 | PORT=5001 |
| backend/src/config/env.ts | default('5000') | default('5001') |
| docker-compose.yml | 5000:5000 | 5001:5001 |
| All documentation | :5000 | :5001 |
| All scripts | :5000 | :5001 |

---

**Date of Change:** 2025-10-06
**Reason:** macOS ControlCenter port conflict
**Impact:** All API consumers need to update endpoint URLs
**Backward Compatibility:** None - hard change required

✅ **All files have been updated and are ready to use with port 5001!**
