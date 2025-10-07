# Docker Admin - Quick Start Guide

Get up and running in 5 minutes!

## 🚀 Quick Start

### 1. Navigate to the Directory

```bash
cd /Users/luowei/projects/tools_repo/docker_containers/dockerAdmin
```

### 2. Initialize the Project

```bash
# Make setup script executable
chmod +x scripts/setup.sh

# Run setup
./scripts/setup.sh
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001/api/v1
- **Health Check**: http://localhost:5001/health

**Note:** Port changed from 5000 to 5001 to avoid conflict with macOS ControlCenter.

### 4. Create Your First User

```bash
curl -X POST http://localhost:5001/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "SecurePassword123!"
  }'
```

### 5. Login

```bash
curl -X POST http://localhost:5001/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "admin",
    "password": "SecurePassword123!"
  }'
```

Save the `accessToken` from the response - you'll need it for API calls.

## 📊 Test the API

### List All Containers

```bash
TOKEN="your-access-token-here"

curl -X GET http://localhost:5001/api/v1/containers \
  -H "Authorization: Bearer $TOKEN"
```

### Get System Overview

```bash
curl -X GET http://localhost:5001/api/v1/monitoring/overview \
  -H "Authorization: Bearer $TOKEN"
```

### Create a Project

```bash
curl -X POST http://localhost:5001/api/v1/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Docker Project",
    "description": "A collection of Docker containers",
    "path": "/Users/luowei/projects/tools_repo/docker_containers/myproject",
    "tags": ["web", "production"]
  }'
```

## 🛠️ Useful Commands

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Restart Services

```bash
# All services
docker-compose restart

# Specific service
docker-compose restart backend
```

### Stop Everything

```bash
docker-compose down
```

### Database Management

```bash
# Access PostgreSQL
docker-compose exec postgres psql -U dockeradmin -d dockeradmin

# Run migrations
docker-compose exec backend npm run prisma:migrate

# Open Prisma Studio (Database GUI)
docker-compose exec backend npm run prisma:studio
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Note: Default port is 5001 (changed from 5000 due to macOS ControlCenter)
# Find process using port 5001
lsof -ti:5001 | xargs kill -9

# Or change the port in docker-compose.yml and .env
```

### Database Connection Issues

```bash
# Check database status
docker-compose ps postgres

# Reset database
docker-compose down -v
./scripts/setup.sh
```

### Frontend Not Loading

```bash
# Rebuild frontend
docker-compose exec frontend npm install
docker-compose restart frontend
```

## 📚 Next Steps

1. **Explore the UI**: Open http://localhost:3000 in your browser
2. **Read the API Docs**: Check `/docs/API.md` for full API reference
3. **Configure Monitoring**: Set up alerts and resource thresholds
4. **Create Scheduled Tasks**: Automate container operations
5. **Import Existing Projects**: Use the project import feature

## 🔒 Security Notes

- **Change default secrets**: Edit `.env` and update `JWT_SECRET` and other secrets
- **Use strong passwords**: Ensure your admin password is secure
- **Enable HTTPS**: Configure SSL certificates for production use
- **Restrict access**: Use firewall rules to limit who can access the API

## 📖 Full Documentation

See `README.md` for comprehensive documentation.

Happy container managing! 🐳
