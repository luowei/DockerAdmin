# Setup Scripts

这个目录包含了用于初始化和管理 Docker Admin 的脚本。

## 📜 可用脚本

### 1. `quick-start.sh` ⚡ (推荐)

**最快速的启动方式** - 自动化所有步骤，使用简单的密码生成。

```bash
./scripts/quick-start.sh
```

**功能：**
- ✅ 自动创建 `.env` 文件（如果不存在）
- ✅ 生成随机密码（简单版，兼容性好）
- ✅ 创建必要的数据目录
- ✅ 启动所有 Docker 服务
- ✅ 运行数据库迁移
- ✅ 显示访问地址和下一步操作

**适用于：** 快速测试、首次安装、开发环境

---

### 2. `setup.sh` 🔧

**功能完整的安装脚本** - 使用更安全的密码生成方式。

```bash
./scripts/setup.sh
```

**功能：**
- ✅ 使用 `awk` 生成安全的随机密码（十六进制）
- ✅ macOS 和 Linux 兼容
- ✅ 包含重试逻辑和错误处理
- ✅ 详细的进度提示

**适用于：** 生产环境、需要更强密码的场景

---

### 3. `init-env.sh` 🔐

**仅生成 .env 文件** - 不启动任何服务。

```bash
./scripts/init-env.sh
```

**功能：**
- ✅ 只创建 `.env` 文件
- ✅ 生成加密强度高的随机密钥
- ✅ 使用 Perl 确保跨平台兼容性
- ✅ 显示生成的密钥预览（部分）
- ✅ 覆盖前会提示确认

**适用于：** 只需要生成配置文件、手动控制服务启动

---

## 🚀 推荐使用流程

### 方案 A：快速启动（推荐新手）

```bash
# 一键启动所有服务
./scripts/quick-start.sh

# 等待完成后访问
open http://localhost:3000
```

### 方案 B：分步骤安装（推荐生产环境）

```bash
# 1. 生成配置文件
./scripts/init-env.sh

# 2. 手动编辑 .env（可选）
nano .env  # 修改密码、端口等

# 3. 启动服务
docker-compose up -d

# 4. 运行迁移
docker-compose exec backend npm run prisma:generate
docker-compose exec backend npm run prisma:migrate
```

### 方案 C：使用完整安装脚本

```bash
# 使用带重试逻辑的完整安装
./scripts/setup.sh
```

---

## ⚠️ macOS 用户注意

如果遇到 `sed` 相关错误：

```
sed: 1: "s/DB_PASSWORD=.*/DB_PAS ...": bad flag in substitute command
```

**解决方案：**
1. 使用 `quick-start.sh`（已优化 macOS 兼容性）
2. 或者使用 `init-env.sh`（使用 Perl 替代 sed）

---

## 🔍 故障排查

### 脚本执行权限问题

```bash
chmod +x scripts/*.sh
```

### Docker 未运行

```bash
# 启动 Docker Desktop
open -a Docker

# 等待 Docker 就绪
docker ps
```

### 端口被占用

```bash
# 检查 5001 端口
lsof -i :5001

# 如果被占用，修改 .env
BACKEND_PORT=5002
```

### 数据库迁移失败

```bash
# 手动运行迁移
docker-compose exec backend npm install
docker-compose exec backend npm run prisma:generate
docker-compose exec backend npm run prisma:migrate
```

### 查看日志

```bash
# 所有服务日志
docker-compose logs -f

# 特定服务日志
docker-compose logs -f backend
docker-compose logs -f postgres
```

---

## 🧹 清理和重置

### 停止所有服务

```bash
docker-compose down
```

### 完全清理（包括数据）

```bash
docker-compose down -v
rm -rf data/
rm .env
```

### 重新开始

```bash
./scripts/quick-start.sh
```

---

## 📚 相关文档

- `../README.md` - 完整项目文档
- `../QUICKSTART.md` - 快速开始指南
- `../PORT_CHANGE_NOTES.md` - 端口更改说明

---

**提示：** 首次安装推荐使用 `quick-start.sh`，它会自动处理所有步骤！
