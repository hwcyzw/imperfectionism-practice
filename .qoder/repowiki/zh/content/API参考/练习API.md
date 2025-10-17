# 练习API

<cite>
**Referenced Files in This Document**   
- [src/lib/api.ts](file://src/lib/api.ts)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts)
- [src/lib/db.ts](file://src/lib/db.ts)
</cite>

## 目录
1. [介绍](#介绍)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概述](#架构概述)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)

## 介绍

练习API是叛逆训练营系统的核心功能模块之一，旨在为用户提供结构化的练习内容获取与创建能力。该API支持前端训练模块的数据需求，通过标准化的RESTful接口实现练习内容的检索、过滤和新增功能。API设计聚焦于类别（category）和难度（difficulty）的灵活查询，同时确保数据创建的完整性与安全性。本技术文档详细描述了GET和POST请求端点、参数使用、请求/响应格式，并提供调用示例与性能优化建议。

## 项目结构

练习API的实现遵循清晰的分层架构，前端API调用层位于`src/lib/api.ts`，后端路由处理逻辑位于`src/app/api/practices/route.ts`。整体结构体现了前后端分离的设计理念，API客户端封装了请求逻辑，而服务端路由负责数据验证与数据库交互。数据库操作通过Prisma ORM在`src/lib/db.ts`中统一管理。

```mermaid
graph TB
subgraph "Frontend"
A["src/lib/api.ts<br/>practiceApi模块"]
end
subgraph "Backend"
B["src/app/api/practices/route.ts<br/>GET/POST处理"]
C["src/lib/db.ts<br/>Prisma数据库客户端"]
end
A --> |HTTP请求| B
B --> |数据操作| C
```

**Diagram sources**
- [src/lib/api.ts](file://src/lib/api.ts#L25-L40)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)
- [src/lib/db.ts](file://src/lib/db.ts#L1-L12)

**Section sources**
- [src/lib/api.ts](file://src/lib/api.ts#L1-L112)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)

## 核心组件

练习API的核心组件包括客户端API封装`practiceApi`和服务器端路由处理函数`GET`与`POST`。`practiceApi.getAll`方法支持通过类别和难度过滤练习内容，而`practiceApi.create`方法用于提交新的练习数据。服务端实现包含完整的请求参数解析、数据验证和错误处理机制，确保系统的健壮性。

**Section sources**
- [src/lib/api.ts](file://src/lib/api.ts#L25-L40)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)

## 架构概述

练习API采用典型的三层架构：表现层（API客户端）、应用层（路由处理）和数据层（数据库访问）。前端通过`apiRequest`通用函数发起请求，路由层解析查询参数并执行业务逻辑，最终通过Prisma客户端与数据库交互。该架构确保了代码的可维护性和可扩展性。

```mermaid
graph TD
A["前端调用<br/>practiceApi.getAll()"] --> B["API客户端<br/>src/lib/api.ts"]
B --> C["HTTP请求<br/>/api/practices?category=..."]
C --> D["路由处理<br/>src/app/api/practices/route.ts"]
D --> E["数据库查询<br/>db.practice.findMany()"]
E --> F[(数据库)]
F --> E --> D --> C --> B --> A
G["前端调用<br/>practiceApi.create(data)"] --> H["API客户端<br/>src/lib/api.ts"]
H --> I["HTTP请求<br/>POST /api/practices"]
I --> J["路由处理<br/>src/app/api/practices/route.ts"]
J --> K["数据库创建<br/>db.practice.create()"]
K --> F
F --> K --> J --> I --> H --> G
```

**Diagram sources**
- [src/lib/api.ts](file://src/lib/api.ts#L25-L40)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)

## 详细组件分析

### 练习获取功能分析

`practiceApi.getAll`方法实现了练习内容的条件查询功能。客户端将过滤条件（category、difficulty）转换为URL查询参数，服务端路由解析这些参数并构建Prisma查询条件。该功能支持灵活的组合查询，满足前端按类别和难度筛选练习的需求。

#### API调用流程图
```mermaid
flowchart TD
Start([调用practiceApi.getAll]) --> BuildParams["构建查询参数<br/>category, difficulty"]
BuildParams --> MakeRequest["发起GET请求<br/>/api/practices?..."]
MakeRequest --> Server["服务端处理<br/>route.ts"]
Server --> ParseParams["解析查询参数"]
ParseParams --> BuildWhere["构建Prisma查询条件"]
BuildWhere --> ExecuteQuery["执行db.practice.findMany()"]
ExecuteQuery --> ReturnData["返回练习列表"]
ReturnData --> End([返回JSON响应])
style Start fill:#f9f,stroke:#333
style End fill:#f9f,stroke:#333
```

**Diagram sources**
- [src/lib/api.ts](file://src/lib/api.ts#L30-L37)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L5-L20)

### 练习创建功能分析

`practiceApi.create`方法支持创建新的练习内容。客户端提交包含标题、描述、类别、难度和奖励积分等字段的JSON数据，服务端进行必填字段验证后，通过Prisma创建数据库记录。该流程包含完整的错误处理，确保数据完整性。

#### 创建流程序列图
```mermaid
sequenceDiagram
participant Frontend as 前端应用
participant ApiClient as API客户端
participant Server as 服务端路由
participant Database as 数据库
Frontend->>ApiClient : practiceApi.create(data)
ApiClient->>Server : POST /api/practices
Server->>Server : 解析JSON请求体
Server->>Server : 验证必填字段
alt 字段缺失
Server-->>ApiClient : 400错误
ApiClient-->>Frontend : 抛出验证错误
else 验证通过
Server->>Database : db.practice.create()
Database-->>Server : 返回新记录
Server-->>ApiClient : 200成功响应
ApiClient-->>Frontend : 返回创建结果
end
```

**Diagram sources**
- [src/lib/api.ts](file://src/lib/api.ts#L39-L45)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L22-L51)

**Section sources**
- [src/lib/api.ts](file://src/lib/api.ts#L25-L45)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)

## 依赖分析

练习API的依赖关系清晰明确。`src/lib/api.ts`依赖于浏览器的`fetch` API和Next.js的请求处理机制，而`src/app/api/practices/route.ts`依赖于`@/lib/db`提供的Prisma客户端。数据库操作通过单一的`db`实例进行管理，避免了连接泄漏问题。

```mermaid
graph LR
A[src/lib/api.ts] --> B[fetch API]
A --> C[Next.js Request]
D[src/app/api/practices/route.ts] --> E[src/lib/db.ts]
E --> F[Prisma Client]
F --> G[数据库]
```

**Diagram sources**
- [src/lib/api.ts](file://src/lib/api.ts#L1-L112)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)
- [src/lib/db.ts](file://src/lib/db.ts#L1-L12)

**Section sources**
- [src/lib/api.ts](file://src/lib/api.ts#L1-L112)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L1-L52)
- [src/lib/db.ts](file://src/lib/db.ts#L1-L12)

## 性能考虑

为优化练习API的性能，建议实施以下策略：
1. **缓存机制**：对`GET /api/practices`的响应实施HTTP缓存，特别是对于不频繁变更的练习列表。
2. **分页支持**：当前实现返回所有匹配记录，建议添加分页参数（如`page`和`pageSize`）以减少单次响应数据量。
3. **数据库索引**：确保在`category`和`difficulty`字段上建立数据库索引，以加速查询性能。
4. **字段选择**：在`findMany`查询中使用`select`选项，仅获取前端需要的字段，减少数据传输量。

这些优化措施将显著提升API的响应速度和系统整体性能，特别是在练习数据量增长时。

## 故障排除指南

练习API可能遇到的常见问题及处理方法：
- **400错误（缺少必填字段）**：检查POST请求体是否包含`title`、`description`、`category`、`difficulty`和`rewardPoints`所有必填字段。
- **500错误（服务器内部错误）**：检查服务端日志中的错误堆栈，通常由数据库连接问题或Prisma查询错误引起。
- **空结果集**：确认查询参数的拼写和值是否正确，检查数据库中是否存在匹配的练习记录。
- **CORS问题**：确保开发环境正确配置了CORS策略，允许前端域名访问API端点。

**Section sources**
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L22-L30)
- [src/app/api/practices/route.ts](file://src/app/api/practices/route.ts#L40-L50)

## 结论

练习API为叛逆训练营系统提供了稳定可靠的练习内容管理功能。通过清晰的RESTful设计，实现了练习的获取与创建两大核心需求。API的客户端封装降低了前端调用复杂度，而服务端的严谨验证确保了数据质量。未来可通过添加分页、排序和更复杂的过滤条件来进一步增强功能。该API的设计模式可作为其他类似功能模块的参考实现。