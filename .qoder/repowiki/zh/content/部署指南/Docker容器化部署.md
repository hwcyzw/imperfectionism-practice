# Docker容器化部署

<cite>
**本文档引用文件**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml)
- [deploy.sh](file://deploy.sh)
- [nginx.conf](file://nginx.conf)
- [Dockerfile.optimized](file://Dockerfile.optimized)
- [server.ts](file://server.ts)
- [src/lib/db.ts](file://src/lib/db.ts)
- [src/app/api/health/route.ts](file://src/app/api/health/route.ts)
- [prisma/schema.prisma](file://prisma/schema.prisma)
- [package.json](file://package.json)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)

## 简介
本文档旨在为开发者提供完整的Docker容器化部署指导，涵盖`docker-compose.optimized.yml`中的服务配置、`deploy.sh`脚本工作流程、容器管理命令及生产环境故障排除方案。通过本指南，开发者可快速部署并维护“完美主义突破系统”的稳定运行。

## 项目结构
项目采用标准的Next.js应用结构，结合Docker多阶段构建和容器编排技术，实现高效、安全的生产部署。关键部署文件包括优化的Docker Compose配置、Nginx反向代理设置和自动化部署脚本。

```mermaid
graph TB
subgraph "部署配置"
A[docker-compose.optimized.yml]
B[Dockerfile.optimized]
C[nginx.conf]
D[deploy.sh]
end
subgraph "应用核心"
E[src/app]
F[src/components]
G[src/lib]
H[server.ts]
end
subgraph "数据层"
I[prisma/schema.prisma]
J[db]
end
A --> B
A --> C
D --> A
E --> H
G --> I
H --> I
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [Dockerfile.optimized](file://Dockerfile.optimized#L1-L66)
- [nginx.conf](file://nginx.conf#L1-L92)
- [server.ts](file://server.ts#L1-L58)

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [project_structure](file://.)

## 核心组件
系统由四个核心容器服务构成：主应用服务（app）、PostgreSQL数据库（db）、Redis缓存（redis）和Nginx反向代理（nginx）。各服务通过自定义bridge网络`perfectionism-network`通信，确保安全隔离与高效交互。

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)

## 架构概览
系统采用微服务架构模式，前端通过Nginx代理访问后端应用，应用服务连接数据库与缓存服务，形成典型的三层架构。健康检查机制确保服务依赖按序启动，提升系统稳定性。

```mermaid
graph LR
Client --> Nginx
Nginx --> App
App --> DB
App --> Redis
DB --> |健康检查| App
Redis --> |健康检查| App
App --> |健康检查| Nginx
subgraph "容器网络: perfectionism-network"
Nginx
App
DB
Redis
end
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [nginx.conf](file://nginx.conf#L1-L92)

## 详细组件分析

### 主应用服务（app）分析
主应用服务基于多阶段Docker构建，使用`node:18-alpine`基础镜像，通过优化构建流程减少镜像体积并提升安全性。

#### 服务配置详情
```mermaid
classDiagram
class AppService {
+构建上下文 : .
+Dockerfile : Dockerfile.optimized
+容器名称 : perfectionism-breakthrough
+端口映射 : 3000 : 3000
+重启策略 : unless-stopped
}
class Environment {
+NODE_ENV : production
+DATABASE_URL : postgresql : //...
+NEXTAUTH_SECRET : your-super-secret-key...
+NEXTAUTH_URL : http : //localhost : 3000
+Z_AI_API_KEY : your-z-ai-api-key
+PORT : 3000
+HOSTNAME : 0.0.0.0
}
class HealthCheck {
+测试命令 : curl -f http : //localhost : 3000/api/health
+间隔 : 30s
+超时 : 10s
+重试次数 : 3
+启动等待期 : 40s
}
AppService --> Environment : 包含
AppService --> HealthCheck : 配置
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L10-L35)
- [Dockerfile.optimized](file://Dockerfile.optimized#L1-L66)

#### 构建流程与优化
```mermaid
flowchart TD
Start([开始构建]) --> CopyPackage["复制package*.json"]
CopyPackage --> ConfigNPM["配置npm镜像源"]
ConfigNPM --> InstallProd["安装生产依赖"]
InstallProd --> CopySrc["复制源代码"]
CopySrc --> GeneratePrisma["生成Prisma客户端"]
GeneratePrisma --> BuildApp["构建Next.js应用"]
BuildApp --> CreateRunner["创建运行时镜像"]
CreateRunner --> CopyArtifacts["复制构建产物"]
CopyArtifacts --> SetUser["切换非root用户"]
SetUser --> ExposePort["暴露端口3000"]
ExposePort --> SetHealthCheck["配置健康检查"]
SetHealthCheck --> CMD["启动命令: node server.js"]
CMD --> End([镜像构建完成])
```

**图示来源**  
- [Dockerfile.optimized](file://Dockerfile.optimized#L1-L66)
- [package.json](file://package.json#L1-L111)

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L10-L35)
- [Dockerfile.optimized](file://Dockerfile.optimized#L1-L66)
- [package.json](file://package.json#L1-L111)

### 数据库服务（db）分析
PostgreSQL数据库服务采用官方`postgres:15-alpine`镜像，配置持久化数据卷和初始化脚本，确保数据持久性与一致性。

```mermaid
classDiagram
class DatabaseService {
+镜像 : postgres : 15-alpine
+容器名称 : perfectionism-db
+端口映射 : 5432 : 5432
+重启策略 : unless-stopped
}
class Environment {
+POSTGRES_DB : perfectionism_db
+POSTGRES_USER : perfectionism
+POSTGRES_PASSWORD : password
+POSTGRES_INITDB_ARGS : --encoding=UTF-8 ...
}
class Volumes {
+postgres_data : /var/lib/postgresql/data
+init.sql : /docker-entrypoint-initdb.d/init.sql
}
class HealthCheck {
+测试命令 : pg_isready -U perfectionism -d perfectionism_db
+间隔 : 10s
+超时 : 5s
+重试次数 : 5
+启动等待期 : 30s
}
DatabaseService --> Environment : 配置
DatabaseService --> Volumes : 挂载
DatabaseService --> HealthCheck : 健康检查
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L37-L63)
- [prisma/schema.prisma](file://prisma/schema.prisma#L1-L83)

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L37-L63)
- [prisma/schema.prisma](file://prisma/schema.prisma#L1-L83)

### Redis缓存服务分析
Redis服务提供会话缓存和临时数据存储功能，配置持久化以防止数据丢失。

```mermaid
classDiagram
class RedisService {
+镜像 : redis : 7-alpine
+容器名称 : perfectionism-redis
+端口映射 : 6379 : 6379
+重启策略 : unless-stopped
}
class Configuration {
+数据卷 : redis_data : /data
+启动命令 : redis-server --appendonly yes
}
class HealthCheck {
+测试命令 : redis-cli ping
+间隔 : 10s
+超时 : 3s
+重试次数 : 3
}
RedisService --> Configuration : 配置
RedisService --> HealthCheck : 健康检查
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L65-L82)

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L65-L82)

### Nginx反向代理分析
Nginx作为前端代理，提供HTTPS终止、静态资源缓存、请求速率限制等生产级功能。

```mermaid
flowchart TD
Client --> Nginx["Nginx (80/443)"]
Nginx --> |代理| App["App (3000)"]
subgraph "Nginx功能"
A[静态文件缓存] --> |1年有效期| StaticFiles
B[API速率限制] --> |10r/s| API
C[登录速率限制] --> |1r/s| Auth
D[Gzip压缩] --> CompressedResponse
E[WebSocket支持] --> WS
end
Nginx --> A
Nginx --> B
Nginx --> C
Nginx --> D
Nginx --> E
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L84-L102)
- [nginx.conf](file://nginx.conf#L1-L92)

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L84-L102)
- [nginx.conf](file://nginx.conf#L1-L92)

### 部署脚本（deploy.sh）分析
`deploy.sh`脚本实现一键式部署流程，包含环境检查、依赖安装、数据库初始化等关键步骤。

```mermaid
sequenceDiagram
participant User
participant DeployScript as deploy.sh
participant System
participant Database
participant App
User->>DeployScript : 执行 ./deploy.sh deploy
DeployScript->>System : check_system()
System-->>DeployScript : Node.js/npm版本验证
DeployScript->>System : prepare_environment()
System-->>DeployScript : 清理缓存、创建目录
DeployScript->>System : install_dependencies()
System-->>DeployScript : npm install
DeployScript->>Database : setup_database()
Database-->>DeployScript : Prisma生成与推送
DeployScript->>System : quality_check()
System-->>DeployScript : ESLint/TypeScript检查
DeployScript->>System : build_project()
System-->>DeployScript : Next.js构建
DeployScript->>App : start_application()
App-->>DeployScript : 启动成功
DeployScript->>User : show_access_info()
```

**图示来源**  
- [deploy.sh](file://deploy.sh#L1-L318)
- [package.json](file://package.json#L1-L111)

**本节来源**  
- [deploy.sh](file://deploy.sh#L1-L318)
- [package.json](file://package.json#L1-L111)

## 依赖分析
系统依赖关系清晰，应用服务依赖数据库健康状态启动，Nginx依赖应用服务可用性。外部依赖通过npm和Docker镜像版本锁定，确保可重复构建。

```mermaid
graph TD
A[app] --> |依赖健康| B[db]
C[nginx] --> |依赖| A
D[deploy.sh] --> |构建| A
D --> |初始化| B
E[Dockerfile.optimized] --> |多阶段构建| A
F[package.json] --> |定义| G[npm依赖]
H[prisma/schema.prisma] --> |生成| I[Prisma Client]
A --> I
A --> G
```

**图示来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [package.json](file://package.json#L1-L111)
- [prisma/schema.prisma](file://prisma/schema.prisma#L1-L83)

**本节来源**  
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [package.json](file://package.json#L1-L111)
- [prisma/schema.prisma](file://prisma/schema.prisma#L1-L83)

## 性能考虑
系统在多个层面进行了性能优化：Docker多阶段构建减小镜像体积，Nginx静态资源缓存降低应用负载，数据库连接池和查询日志帮助性能调优。

- **构建优化**：使用`npm ci`和`--only=production`减少依赖安装时间
- **运行时优化**：Alpine镜像减小基础体积，非root用户提升安全性
- **网络优化**：自定义bridge网络减少通信延迟
- **存储优化**：数据卷确保数据库持久化，避免容器重启数据丢失

**本节来源**  
- [Dockerfile.optimized](file://Dockerfile.optimized#L1-L66)
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [nginx.conf](file://nginx.conf#L1-L92)

## 故障排除指南
提供常见问题的诊断与解决方案，确保生产环境稳定运行。

**本节来源**  
- [deploy.sh](file://deploy.sh#L250-L280)
- [docker-compose.optimized.yml](file://docker-compose.optimized.yml#L1-L102)
- [src/app/api/health/route.ts](file://src/app/api/health/route.ts#L1-L4)

### 常见问题与解决方案
| 问题现象 | 可能原因 | 解决方案 |
|--------|--------|--------|
| 应用无法启动 | 端口3000被占用 | 使用`lsof -i :3000`查找并终止占用进程 |
| 数据库连接失败 | 数据库未健康 | 检查`docker logs perfectionism-db`，等待初始化完成 |
| 构建失败 | 依赖下载超时 | 检查网络或更换npm镜像源 |
| 页面无法访问 | Nginx配置错误 | 验证`nginx.conf`语法，使用`nginx -t`测试 |
| API响应慢 | 缺少缓存 | 确认Redis服务正常运行 |

### 健康检查验证
```bash
# 检查应用健康
curl http://localhost:3000/api/health

# 检查数据库健康
docker exec perfectionism-db pg_isready -U perfectionism -d perfectionism_db

# 检查Redis健康
docker exec perfectionism-redis redis-cli ping

# 查看容器状态
docker-compose -f docker-compose.optimized.yml ps
```

### 日志排查
```bash
# 查看应用日志
docker logs perfectionism-breakthrough

# 查看数据库日志
docker logs perfectionism-db

# 实时监控日志
docker logs -f perfectionism-breakthrough
```

## 结论
本文档详细解析了“完美主义突破系统”的Docker容器化部署方案。通过`docker-compose.optimized.yml`的精细化配置、`deploy.sh`的自动化流程和Nginx的生产级代理，实现了高效、稳定、安全的部署架构。开发者可依据本指南快速部署和维护系统，确保生产环境的持续稳定运行。