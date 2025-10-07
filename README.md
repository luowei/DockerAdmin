# Docker Admin - Web UI Management Tool

A comprehensive web-based management tool for Docker containers, projects, and resources. Built with React, TypeScript, Node.js, and PostgreSQL.

## 🚀 Features

### Core Functionality
- **Project Management**: Organize Docker containers into projects with CRUD operations
- **Container Lifecycle**: Start, stop, restart, pause, and remove containers
- **Real-time Monitoring**: CPU, memory, network, and disk usage monitoring with live charts
- **Log Viewing**: Stream container logs in real-time with filtering and search
- **Scheduled Tasks**: Cron-based task scheduling for automated container operations
- **Resource Monitoring**: System-wide and per-container resource tracking
- **Multi-container Support**: Manage complex multi-container applications

### Technical Features
- **RESTful API**: Comprehensive API for all Docker operations
- **WebSocket Support**: Real-time updates for logs and statistics
- **Authentication**: JWT-based authentication with refresh tokens
- **Role-based Access**: User roles (admin, user, viewer)
- **Rate Limiting**: Protect against API abuse
- **Audit Logging**: Track all user actions
- **Database**: PostgreSQL for data persistence
- **Caching**: Redis for session management and performance

## 📋 Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL 15+ (or use Docker Compose)
- Redis 7+ (or use Docker Compose)

## 🛠️ Installation

### Quick Start with Docker Compose

1. **Clone and navigate to the directory**
   ```bash
   cd /path/to/docker_containers/dockerAdmin
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   # Edit .env and change the secrets!
   ```

3. **Start the services**
   ```bash
   docker-compose up -d
   ```

4. **Initialize the database**
   ```bash
   docker-compose exec backend npm run prisma:migrate
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5001/api/v1
   - API Health: http://localhost:5001/health

### Local Development

#### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start development server
npm run dev
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

## 📁 Project Structure

```
dockerAdmin/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   ├── app.ts          # Express app setup
│   │   └── index.ts        # Entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── Dockerfile
│   └── package.json
│
├── frontend/               # React + TypeScript UI
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── store/         # State management
│   │   ├── hooks/         # Custom hooks
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
│
├── data/                  # Persistent data (gitignored)
│   ├── postgres/
│   └── redis/
│
├── logs/                  # Application logs
│
├── docker-compose.yml     # Main compose file
├── .env.example          # Environment template
└── README.md             # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/me` - Get current user

### Projects
- `GET /api/v1/projects` - List all projects
- `POST /api/v1/projects` - Create project
- `GET /api/v1/projects/:id` - Get project details
- `PUT /api/v1/projects/:id` - Update project
- `DELETE /api/v1/projects/:id` - Delete project

### Containers
- `GET /api/v1/containers` - List all containers
- `GET /api/v1/containers/:id` - Get container details
- `POST /api/v1/containers/:id/start` - Start container
- `POST /api/v1/containers/:id/stop` - Stop container
- `POST /api/v1/containers/:id/restart` - Restart container
- `POST /api/v1/containers/:id/pause` - Pause container
- `POST /api/v1/containers/:id/unpause` - Unpause container
- `DELETE /api/v1/containers/:id` - Remove container
- `GET /api/v1/containers/:id/logs` - Get container logs
- `GET /api/v1/containers/:id/stats` - Get container statistics

### Monitoring
- `GET /api/v1/monitoring/overview` - System overview
- `GET /api/v1/monitoring/containers` - All container stats
- `GET /api/v1/monitoring/containers/:id` - Specific container stats

### Schedules
- `GET /api/v1/schedules` - List all schedules
- `POST /api/v1/schedules` - Create schedule
- `PUT /api/v1/schedules/:id` - Update schedule
- `DELETE /api/v1/schedules/:id` - Delete schedule
- `GET /api/v1/schedules/:id/history` - Execution history

## 🔒 Security

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt rounds
- **Rate Limiting**: Prevents API abuse
- **CORS**: Configured for trusted origins only
- **Helmet.js**: Security headers
- **Input Validation**: Zod schema validation
- **SQL Injection Protection**: Prisma ORM with parameterized queries

## 📊 Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts
- `projects` - Docker projects
- `containers` - Container configurations
- `schedules` - Scheduled tasks
- `schedule_executions` - Task execution history
- `metrics` - Resource usage metrics
- `alerts` - Alert configurations
- `audit_logs` - User activity logs
- `sessions` - User sessions

See `backend/prisma/schema.prisma` for the complete schema.

## 🧪 Testing

```bash
# Backend tests
cd backend
npm run test

# Frontend tests
cd frontend
npm run test
```

## 📝 Environment Variables

### Backend
```env
NODE_ENV=production
PORT=5001
DATABASE_URL=postgresql://user:password@localhost:5432/dockeradmin
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
DOCKER_SOCKET_PATH=/var/run/docker.sock
CORS_ORIGIN=http://localhost:3000
```

### Frontend
```env
VITE_API_URL=http://localhost:5001/api/v1
VITE_WS_URL=ws://localhost:5001
```

## 🐛 Troubleshooting

### Docker socket permission denied
```bash
# Add your user to the docker group
sudo usermod -aG docker $USER
# Logout and login again
```

### Database connection issues
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View PostgreSQL logs
docker-compose logs postgres
```

### Port already in use
```bash
# Change ports in docker-compose.yml or stop conflicting services
lsof -ti:5000 | xargs kill -9
```

## 📈 Performance

- **Database Indexing**: Optimized queries with proper indexes
- **Redis Caching**: Frequently accessed data cached
- **Connection Pooling**: Efficient database connections
- **Lazy Loading**: Frontend components loaded on demand
- **WebSocket**: Real-time updates without polling

## 🛣️ Roadmap

- [ ] Multi-host Docker support (manage multiple Docker daemons)
- [ ] Kubernetes integration
- [ ] Docker Compose file visual editor
- [ ] Image vulnerability scanning
- [ ] Backup and restore functionality
- [ ] Mobile responsive design improvements
- [ ] Dark mode
- [ ] Export/import configurations
- [ ] Template marketplace

## 📄 License

MIT License

## 👥 Contributors

Created by luowei

## 🙏 Acknowledgments

- Docker API (Dockerode)
- React & TypeScript
- Express.js
- Prisma ORM
- Ant Design
- Socket.IO

---

**Note**: This tool manages 45+ existing Docker projects in the parent directory. It provides a centralized interface to monitor and control all your containerized applications.

For questions or issues, please create an issue in the repository.
