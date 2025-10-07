# Backend修复进展

## 已修复的问题 ✅

### 1. TypeScript 类型错误
**问题**: 多个 TypeScript 严格类型检查错误
- `jwt.ts`: jwt.sign() 函数类型推断问题
- `docker.service.ts`: getContainerLogs() follow 参数类型冲突

**解决方案**:
```typescript
// jwt.ts
return jwt.sign(payload, env.JWT_SECRET, {
  expiresIn: env.JWT_EXPIRES_IN as string,
} as jwt.SignOptions);

// docker.service.ts
follow: follow as any,
```

### 2. Prisma Schema 验证错误
**问题**: `Container.containerId` 字段不是唯一字段,无法作为外键引用
```
Error: @relation references must refer to a unique criterion
```

**解决方案**: 修改 Metric 模型使用 Container 的主键 `id`
```prisma
model Metric {
  id          Int      @id @default(autoincrement())
  containerId Int      @map("container_id")  // 从 String 改为 Int

  container   Container @relation(fields: [containerId], references: [id])  // 引用 id 而不是 containerId
}
```

### 3. Docker Compose 配置
**问题**: 原始配置使用 ts-node 直接运行,导致编译错误

**解决方案**: 修改为先编译再运行
```yaml
command: sh -c "apk add --no-cache python3 make g++ openssl && rm -rf node_modules/.prisma && npm install && npx prisma generate && npm run build && npm start"
```

## 当前问题 ⚠️

### OpenSSL 兼容性问题

**核心问题**: Prisma 5.22.0 生成的二进制引擎与 Alpine Linux 版本不兼容

#### 问题表现:
```
PrismaClientInitializationError: Unable to require(`/app/node_modules/.prisma/client/libquery_engine-linux-musl-arm64-openssl-1.1.x.so.node`).

Details: Error loading shared library libssl.so.1.1: No such file or directory
```

#### 环境分析:
- **Alpine 3.21** (node:18-alpine 默认): 使用 OpenSSL 3.0.x
- **Prisma 生成**: 默认生成 openssl-1.1.x 二进制
- **结果**: 运行时找不到 libssl.so.1.1

#### 已尝试的方案:

1. ❌ **安装 OpenSSL 1.1 兼容包**
   ```yaml
   apk add --no-cache openssl1.1-compat
   apk add --no-cache 'so:libssl.so.1.1' 'so:libcrypto.so.1.1'
   ```
   - 结果: Alpine 3.21 软件源中没有这些包

2. ❌ **环境变量指定目标**
   ```yaml
   environment:
     - PRISMA_CLI_BINARY_TARGETS=linux-musl-arm64-openssl-3.0.x
   ```
   - 结果: 仍然生成 1.1.x 二进制

3. ❌ **Prisma schema 指定目标**
   ```prisma
   generator client {
     provider      = "prisma-client-js"
     binaryTargets = ["native", "linux-musl-arm64-openssl-3.0.x"]
   }
   ```
   - 结果: 生成成功但运行时仍加载 1.1.x 版本 (缓存问题)

4. ❌ **清除 Prisma 缓存**
   ```bash
   rm -rf node_modules/.prisma
   ```
   - 结果: 重新生成后仍然是 1.1.x

#### 推荐解决方案:

**方案 A: 使用 Alpine 3.18 (推荐)** ✅
```yaml
services:
  backend:
    image: node:18-alpine3.18  # 使用包含 OpenSSL 1.1 的版本
```

**优点**:
- OpenSSL 1.1 原生支持
- Prisma 默认二进制即可工作
- 无需修改 Prisma 配置

**当前状态**: 正在应用此方案,遇到 Docker Registry 网络问题

**方案 B: 使用 Prisma 5.x + OpenSSL 3.0**
需要:
1. 完全清除 Docker 卷和镜像
2. 使用环境变量 `PRISMA_ENGINES_MIRROR` 指定引擎下载源
3. 强制下载 openssl-3.0.x 引擎

## 服务状态

### 当前可用:
- ✅ PostgreSQL 15 (健康运行)
- ✅ Redis 7 (健康运行)

### 当前问题:
- ⚠️ Backend (OpenSSL 兼容性问题)
- ⚠️ Frontend (等待 backend 就绪)

## 关键文件修改

### backend/prisma/schema.prisma
```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "linux-musl-arm64-openssl-3.0.x"]
}

model Metric {
  containerId Int      @map("container_id")  # 改为 Int
  container   Container @relation(fields: [containerId], references: [id])  # 引用 id
}
```

### backend/src/utils/jwt.ts
```typescript
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as string,
  } as jwt.SignOptions);
};
```

### backend/src/services/docker.service.ts
```typescript
async getContainerLogs(id: string, tail: number = 100, follow: boolean = false) {
  return await container.logs({
    stdout: true,
    stderr: true,
    tail,
    follow: follow as any,  // 类型转换解决冲突
    timestamps: true,
  }) as any;
}
```

### docker-compose.yml
```yaml
backend:
  image: node:18-alpine3.18  # 使用 Alpine 3.18
  command: sh -c "apk add --no-cache python3 make g++ openssl && rm -rf node_modules/.prisma && npm install && npx prisma generate && npm run build && npm start"
```

## 下一步

1. **等待 Docker Registry 恢复** 或使用备用镜像源
2. **启动 Alpine 3.18 backend 容器**
3. **验证 Prisma 引擎加载成功**
4. **测试 health endpoint**: `curl http://localhost:5001/health`
5. **运行数据库迁移**: `npx prisma migrate dev`
6. **创建测试用户**

## 技术要点

### Prisma + Alpine Linux 兼容性矩阵:

| Alpine 版本 | OpenSSL 版本 | Prisma 二进制目标 | 状态 |
|------------|-------------|------------------|------|
| 3.18 | 1.1.x | linux-musl-*-openssl-1.1.x | ✅ 兼容 |
| 3.19+ | 3.0.x | linux-musl-*-openssl-3.0.x | ⚠️ 需显式配置 |
| 3.21 (latest) | 3.0.x | linux-musl-*-openssl-3.0.x | ⚠️ 需显式配置 |

### 重要经验:
1. Prisma 的 `binaryTargets` 在 Docker 环境中可能被缓存忽略
2. 环境变量 `PRISMA_CLI_BINARY_TARGETS` 可能不生效
3. Alpine 版本升级时需注意 OpenSSL 主版本变化
4. 建议固定 Alpine 版本号,不使用 `latest` 或 `alpine` 标签

---

**最后更新**: 2025-10-06
**当前焦点**: 等待 Docker Registry 网络问题解决,切换到 Alpine 3.18
