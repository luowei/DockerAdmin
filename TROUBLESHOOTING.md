# 故障排查指南

## 🔧 常见问题和解决方案

### 问题 1: 环境变量未设置警告

**错误信息：**
```
WARN[0000] The "DATABASE_URL" variable is not set. Defaulting to a blank string.
WARN[0000] The "REDIS_URL" variable is not set. Defaulting to a blank string.
WARN[0000] The "POSTGRES_PASSWORD" variable is not set. Defaulting to a blank string.
```

**原因：** `.env` 文件缺少必需的环境变量

**解决方案：**

#### 方案 1：验证并修复 .env 文件

```bash
# 1. 测试当前配置
./scripts/test-env.sh

# 2. 如果有问题，重新生成
cp .env.example .env

# 3. 手动编辑密码（或使用脚本生成）
nano .env
```

#### 方案 2：使用快速启动脚本（推荐）

```bash
# 先清理
docker-compose down -v
rm .env

# 重新启动
./scripts/quick-start.sh
```

#### 方案 3：手动更新 .env

确保 `.env` 文件包含所有必需变量：

```env
# Application
NODE_ENV=development
BACKEND_PORT=5001

# Database Configuration
POSTGRES_DB=dockeradmin
POSTGRES_USER=dockeradmin
POSTGRES_PASSWORD=dockeradmin123
DB_PASSWORD=dockeradmin123

# Database URL
DATABASE_URL=postgresql://dockeradmin:dockeradmin123@postgres:5432/dockeradmin?schema=public

# Redis Configuration
REDIS_PASSWORD=
REDIS_URL=redis://redis:6379

# JWT Secrets
JWT_SECRET=your-jwt-secret-change-this
JWT_REFRESH_SECRET=your-refresh-secret-change-this

# CORS
CORS_ORIGIN=http://localhost:3000
```

---

### 问题 2: 容器启动失败

**错误信息：**
```
dependency failed to start: container dockeradmin-redis is unhealthy
```

**解决方案：**

```bash
# 1. 停止所有容器
docker-compose down

# 2. 检查环境变量
./scripts/test-env.sh

# 3. 重新启动
docker-compose up -d

# 4. 查看日志
docker-compose logs -f
```

---

### 问题 3: sed 命令错误 (macOS)

**错误信息：**
```
sed: bad flag in substitute command
```

**解决方案：**

使用 `quick-start.sh` 或 `init-env.sh`，它们已针对 macOS 优化：

```bash
./scripts/quick-start.sh
```

---

### 问题 4: 端口被占用

**错误信息：**
```
Bind for 0.0.0.0:5001 failed: port is already allocated
```

**解决方案：**

```bash
# 查找占用端口的进程
lsof -i :5001

# 方案 1: 停止占用端口的进程
kill -9 <PID>

# 方案 2: 更改端口
# 编辑 .env 文件
BACKEND_PORT=5002

# 同时更新 docker-compose.yml 中的端口映射
```

---

### 问题 5: 数据库迁移失败

**错误信息：**
```
Prisma migration failed
```

**解决方案：**

```bash
# 1. 等待容器完全启动
sleep 30

# 2. 手动运行迁移
docker-compose exec backend npm install
docker-compose exec backend npm run prisma:generate
docker-compose exec backend npm run prisma:migrate

# 3. 如果还是失败，检查数据库连接
docker-compose exec backend npm run prisma:studio
```

---

### 问题 6: Docker 服务未启动

**错误信息：**
```
Cannot connect to the Docker daemon
```

**解决方案：**

```bash
# macOS
open -a Docker

# 等待 Docker 完全启动
docker ps

# Linux
sudo systemctl start docker
```

---

### 问题 7: 前端无法连接后端

**症状：** 前端页面加载但无法获取数据

**解决方案：**

```bash
# 1. 检查后端是否运行
curl http://localhost:5001/health

# 2. 检查 CORS 配置
# 编辑 .env
CORS_ORIGIN=http://localhost:3000

# 3. 重启后端
docker-compose restart backend
```

---

### 问题 8: 权限问题

**错误信息：**
```
Permission denied: /var/run/docker.sock
```

**解决方案：**

```bash
# macOS/Linux
sudo chmod 666 /var/run/docker.sock

# 或者将用户添加到 docker 组
sudo usermod -aG docker $USER
# 注销并重新登录
```

---

## 🛠️ 实用命令

### 查看服务状态

```bash
# 所有服务
docker-compose ps

# 特定服务
docker-compose ps backend
```

### 查看日志

```bash
# 所有服务（实时）
docker-compose logs -f

# 特定服务
docker-compose logs -f backend
docker-compose logs -f postgres

# 最近 100 行
docker-compose logs --tail=100 backend
```

### 重启服务

```bash
# 所有服务
docker-compose restart

# 特定服务
docker-compose restart backend
docker-compose restart postgres
```

### 进入容器

```bash
# 进入后端容器
docker-compose exec backend sh

# 进入数据库容器
docker-compose exec postgres psql -U dockeradmin -d dockeradmin
```

### 完全重置

```bash
# 停止并删除所有容器、卷、网络
docker-compose down -v

# 删除数据目录
rm -rf data/

# 删除配置文件
rm .env

# 重新开始
./scripts/quick-start.sh
```

---

## 📋 检查清单

使用此清单排查问题：

- [ ] Docker Desktop 已启动并运行
- [ ] `.env` 文件存在且包含所有必需变量
- [ ] 端口 3000、5001、5432、6379 未被占用
- [ ] 有足够的磁盘空间（至少 2GB）
- [ ] 网络连接正常（用于拉取镜像）
- [ ] 脚本有执行权限（`chmod +x scripts/*.sh`）

### 快速验证

```bash
# 1. 检查 Docker
docker --version
docker-compose --version
docker ps

# 2. 检查环境变量
./scripts/test-env.sh

# 3. 检查端口
lsof -i :3000
lsof -i :5001
lsof -i :5432
lsof -i :6379

# 4. 检查磁盘空间
df -h
```

---

## 🆘 获取帮助

如果以上方法都无法解决问题：

1. **收集信息：**
   ```bash
   # 保存日志
   docker-compose logs > debug.log

   # 保存环境配置
   docker-compose config > config.yml
   ```

2. **检查关键服务：**
   ```bash
   # 后端健康检查
   curl http://localhost:5001/health

   # 数据库连接
   docker-compose exec postgres pg_isready

   # Redis 连接
   docker-compose exec redis redis-cli ping
   ```

3. **查看详细错误：**
   ```bash
   # 查看容器详情
   docker inspect dockeradmin-backend
   docker inspect dockeradmin-postgres
   ```

---

## 🔗 相关文档

- `README.md` - 完整项目文档
- `QUICKSTART.md` - 快速开始指南
- `scripts/README.md` - 脚本使用说明
- `SETUP_FIX_NOTES.md` - 安装脚本修复说明
