# 后端API设计

<cite>
**本文档引用的文件**
- [users/route.ts](file://src/app/api/users/route.ts)
- [practices/route.ts](file://src/app/api/practices/route.ts)
- [interventions/route.ts](file://src/app/api/interventions/route.ts)
- [reflections/route.ts](file://src/app/api/reflections/route.ts)
- [seed/route.ts](file://src/app/api/seed/route.ts)
- [db.ts](file://src/lib/db.ts)
- [api.ts](file://src/lib/api.ts)
- [seed.ts](file://src/lib/seed.ts)
- [nginx.conf](file://nginx.conf)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概述](#架构概述)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)

## 简介
本项目是一个基于Next.js的后端API系统，专注于不完美主义心理训练。API设计遵循RESTful规范，通过Next.js的API路由实现，与Prisma数据库进行交互。系统包含用户管理、练习管理、干预记录、反思记录等核心功能模块，并通过统一的错误处理和输入验证机制确保数据完整性。

## 项目结构
项目采用标准的Next.js应用结构，API路由集中存放在`src/app/api`目录下，每个资源类型有独立的路由文件。核心逻辑与数据库交互封装在`src/lib`目录中。

```mermaid
graph TB
subgraph "API路由"
A["/api/users"]
B["/api/practices"]
C["/api/interventions"]
D["/api/reflections"]
E["/api/seed"]
F["/api/health"]
end
subgraph "核心库"
G["lib/db.ts"]
H["lib/api.ts"]
I["lib/seed.ts"]
end
A --> G
B --> G
C --> G
D --> G
E --> I
I --> G
```

**Diagram sources**
- [users/route.ts](file://src/app/api/users/route.ts)
- [practices/route.ts](file://src/app/api/practices/route.ts)
- [interventions/route.ts](file://src/app/api/interventions/route.ts)
- [reflections/route.ts](file://src/app/api/reflections/route.ts)
- [seed/route.ts](file://src/app/api/seed/route.ts)
- [db.ts](file://src/lib/db.ts)
- [seed.ts](file://src/lib/seed.ts)

**Section sources**
- [users/route.ts](file://src/app/api/users/route.ts)
- [practices/route.ts](file://src/app/api/practices/route.ts)

## 核心组件
系统核心组件包括用户管理、练习管理、干预记录、反思记录和数据初始化模块。每个组件通过Next.js API路由暴露RESTful接口，使用Prisma客户端与数据库交互，实现了完整的CRUD操作。

**Section sources**
- [users/route.ts](file://src/app/api/users/route.ts#L1-L58)
- [practices/route.ts](file://src/app/api/practices/route.ts#L1-L51)

## 架构概述
系统采用分层架构设计，前端通过API调用与后端交互，后端API路由处理请求并调用数据库层进行数据操作。Prisma作为ORM层，提供类型安全的数据库访问。

```mermaid
graph LR
A[前端应用] --> B[Next.js API路由]
B --> C[Prisma客户端]
C --> D[(PostgreSQL数据库)]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#f96,stroke:#333
style D fill:#9f9,stroke:#333
```

**Diagram sources**
- [users/route.ts](file://src/app/api/users/route.ts)
- [db.ts](file://src/lib/db.ts)

## 详细组件分析

### 用户管理分析
用户管理API提供用户获取/创建和更新功能。GET请求根据邮箱查找用户，若不存在则自动创建；PUT请求更新用户信息。

#### API调用序列
```mermaid
sequenceDiagram
participant 前端
participant API路由
participant 数据库
前端->>API路由 : GET /api/users?email=test@example.com
API路由->>数据库 : findUnique(where : { email })
数据库-->>API路由 : 返回用户数据或null
alt 用户不存在
API路由->>数据库 : create(data : { email, name, ... })
数据库-->>API路由 : 新用户对象
end
API路由-->>前端 : { user }
```

**Diagram sources**
- [users/route.ts](file://src/app/api/users/route.ts#L1-L58)

**Section sources**
- [users/route.ts](file://src/app/api/users/route.ts#L1-L58)

### 练习管理分析
练习管理API提供练习列表获取和创建功能。支持通过分类和难度进行过滤，POST请求创建新的练习项目。

#### 请求处理流程
```mermaid
flowchart TD
Start([API请求]) --> Validate["验证输入参数"]
Validate --> InputValid{"参数有效?"}
InputValid --> |否| ReturnError["返回400错误"]
InputValid --> |是| QueryDB["查询数据库"]
QueryDB --> Process["处理数据"]
Process --> ReturnSuccess["返回200成功"]
ReturnError --> End([响应结束])
ReturnSuccess --> End
```

**Diagram sources**
- [practices/route.ts](file://src/app/api/practices/route.ts#L1-L51)

**Section sources**
- [practices/route.ts](file://src/app/api/practices/route.ts#L1-L51)

### 干预记录分析
干预记录API用于记录用户的行为干预。GET请求获取特定用户的干预记录，POST请求创建新记录并根据行为类型奖励能量值。

```mermaid
sequenceDiagram
participant 前端
participant API路由
participant 数据库
前端->>API路由 : POST /api/interventions
API路由->>API路由 : 验证userId, type, action
API路由->>数据库 : 创建干预记录
数据库-->>API路由 : 干预对象
alt action == "做了"
API路由->>数据库 : 更新用户能量值(+5)
end
API路由-->>前端 : { intervention }
```

**Diagram sources**
- [interventions/route.ts](file://src/app/api/interventions/route.ts#L1-L60)

**Section sources**
- [interventions/route.ts](file://src/app/api/interventions/route.ts#L1-L60)

### 反思记录分析
反思记录API管理用户的反思条目。GET请求获取用户的所有反思，POST请求创建新反思并奖励能量值。

```mermaid
sequenceDiagram
participant 前端
participant API路由
participant 数据库
前端->>API路由 : POST /api/reflections
API路由->>API路由 : 验证userId和content
API路由->>数据库 : 创建反思记录
数据库-->>API路由 : 反思对象
API路由->>数据库 : 更新用户能量值(+5)
数据库-->>API路由 : 更新结果
API路由-->>前端 : { reflection }
```

**Diagram sources**
- [reflections/route.ts](file://src/app/api/reflections/route.ts#L1-L58)

**Section sources**
- [reflections/route.ts](file://src/app/api/reflections/route.ts#L1-L58)

### 数据初始化分析
数据初始化API用于填充系统初始练习数据。通过POST请求触发，检查数据库是否为空，若为空则导入预设练习。

```mermaid
flowchart TD
A[POST /api/seed] --> B{练习数据存在?}
B --> |否| C[遍历初始练习数组]
C --> D[创建练习记录]
D --> E{所有练习创建完成?}
E --> |否| D
E --> |是| F[返回成功]
B --> |是| G[跳过初始化]
G --> F
```

**Diagram sources**
- [seed/route.ts](file://src/app/api/seed/route.ts#L1-L11)
- [seed.ts](file://src/lib/seed.ts#L1-L136)

**Section sources**
- [seed/route.ts](file://src/app/api/seed/route.ts#L1-L11)
- [seed.ts](file://src/lib/seed.ts#L1-L136)

## 依赖分析
系统依赖关系清晰，API路由依赖数据库工具，数据初始化模块依赖种子数据和数据库访问。

```mermaid
graph TD
A["/api/users"] --> B[db.ts]
C["/api/practices"] --> B
D["/api/interventions"] --> B
E["/api/reflections"] --> B
F["/api/seed"] --> G[seed.ts]
G --> B
```

**Diagram sources**
- [db.ts](file://src/lib/db.ts#L1-L12)
- [seed.ts](file://src/lib/seed.ts#L1-L136)

**Section sources**
- [db.ts](file://src/lib/db.ts#L1-L12)
- [seed.ts](file://src/lib/seed.ts#L1-L136)

## 性能考虑
系统在Nginx层面配置了请求速率限制，API接口区域限制为每秒10次请求，登录接口限制为每秒1次请求。静态文件启用Gzip压缩和一年缓存，提高响应性能。

**Section sources**
- [nginx.conf](file://nginx.conf#L1-L92)

## 故障排除指南
常见问题包括数据库连接失败、输入验证错误和权限问题。所有API端点都有统一的错误处理机制，返回500状态码表示服务器内部错误，400状态码表示客户端输入错误。

**Section sources**
- [users/route.ts](file://src/app/api/users/route.ts#L1-L58)
- [practices/route.ts](file://src/app/api/practices/route.ts#L1-L51)

## 结论
本API系统设计遵循RESTful原则，通过Next.js API路由实现清晰的端点分离。每个资源都有标准的GET和POST方法，错误处理一致，数据验证严格。与Prisma的集成提供了类型安全的数据库访问，确保了数据完整性。系统的模块化设计便于维护和扩展。