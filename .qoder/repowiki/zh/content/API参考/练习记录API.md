# 练习记录API

<cite>
**本文档引用文件**  
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/practice-logs/route.ts)
- [db.ts](file://src/lib/db.ts)
- [page.tsx](file://src/app/page.tsx)
- [schema.prisma](file://prisma/schema.prisma)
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
练习记录API是不完美主义修炼系统中的核心功能模块，负责用户练习日志的存储与查询。该API支持获取特定用户的练习历史记录，并创建新的练习日志条目。系统通过此接口实现用户行为追踪、能量值激励和成长路径分析，为用户提供个性化的心理干预与成长反馈。

## 项目结构
本项目采用Next.js框架构建，遵循标准的模块化结构。API路由位于`src/app/api`目录下，前端组件存放在`src/components`，业务逻辑封装在`src/lib`中。数据模型通过Prisma ORM定义，确保类型安全和数据库一致性。

```mermaid
graph TB
subgraph "前端界面"
UI[用户界面]
Components[组件库]
end
subgraph "API层"
PracticeLogs[练习日志路由]
Practices[练习管理]
Users[用户服务]
end
subgraph "数据层"
DB[(数据库)]
Schema[Prisma模型]
end
UI --> PracticeLogs
PracticeLogs --> DB
Practices --> DB
Users --> DB
```

**图示来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L76)
- [schema.prisma](file://prisma/schema.prisma#L1-L83)

**本节来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L76)
- [schema.prisma](file://prisma/schema.prisma#L1-L83)

## 核心组件
练习记录API包含两个核心功能：`getUserLogs`用于查询用户的历史练习记录，`create`用于提交新的练习日志。这两个函数分别对应HTTP的GET和POST请求，实现了完整的CRUD操作中的读取与创建功能。

**本节来源**  
- [api.ts](file://src/lib/api.ts#L57-L70)
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L76)

## 架构概述
系统采用分层架构设计，前端通过API客户端调用后端路由，路由处理器与数据库交互完成数据持久化。整个流程中，用户身份验证、数据完整性校验和事务处理均被严格保障。

```mermaid
sequenceDiagram
participant 前端 as 前端界面
participant API客户端 as API客户端
participant 路由 as 练习日志路由
participant 数据库 as Prisma数据库
前端->>API客户端 : 调用practiceLogApi.getUserLogs(userId)
API客户端->>路由 : 发送GET请求 /practice-logs?userId=xxx
路由->>数据库 : 查询userPracticeLog.findMany(where : {userId})
数据库-->>路由 : 返回练习记录列表
路由-->>API客户端 : JSON响应 {logs : [...]}
API客户端-->>前端 : 返回日志数据
前端->>API客户端 : 调用practiceLogApi.create(data)
API客户端->>路由 : 发送POST请求 /practice-logs
路由->>数据库 : 验证practice存在
数据库-->>路由 : 返回练习信息
路由->>数据库 : 创建userPracticeLog记录
路由->>数据库 : 更新用户totalEnergy
数据库-->>路由 : 返回创建结果
路由-->>API客户端 : JSON响应 {log : {...}}
API客户端-->>前端 : 返回创建结果
```

**图示来源**  
- [api.ts](file://src/lib/api.ts#L57-L70)
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L76)

## 详细组件分析

### 获取用户练习记录分析
`getUserLogs`函数通过API客户端发起GET请求，携带`userId`作为查询参数。后端路由接收到请求后，使用Prisma客户端从数据库中检索该用户的所有练习日志，并按完成时间倒序排列。

#### 函数调用流程
```mermaid
flowchart TD
Start([开始]) --> ValidateInput["验证userId参数"]
ValidateInput --> InputValid{"参数有效?"}
InputValid --> |否| ReturnError["返回400错误"]
InputValid --> |是| QueryDB["查询数据库userPracticeLog"]
QueryDB --> IncludePractice["关联加载Practice信息"]
IncludePractice --> OrderBy["按completedAt降序"]
OrderBy --> ReturnResult["返回日志列表"]
ReturnResult --> End([结束])
ReturnError --> End
```

**图示来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L20)

#### 请求参数说明
- **userId** (string): 用户唯一标识符，必填项
- 示例: `/api/practice-logs?userId=clx8a1b2c3d4e5f6g7h8i9j0`

**本节来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L20)
- [api.ts](file://src/lib/api.ts#L59-L61)

### 创建练习记录分析
`create`函数允许客户端提交新的练习日志，包含用户ID、练习ID和可选的反思内容。系统在创建记录时会自动计算奖励积分并更新用户状态。

#### 数据处理流程
```mermaid
flowchart TD
Start([开始]) --> ParseBody["解析请求体JSON"]
ParseBody --> ValidateFields["验证userId和practiceId"]
ValidateFields --> FieldsValid{"字段完整?"}
FieldsValid --> |否| ReturnError400["返回400错误"]
FieldsValid --> |是| FindPractice["查询Practice记录"]
FindPractice --> PracticeExists{"练习存在?"}
PracticeExists --> |否| ReturnError404["返回404错误"]
PracticeExists --> |是| CreateLog["创建UserPracticeLog"]
CreateLog --> UpdateUser["更新用户能量值"]
UpdateUser --> ReturnSuccess["返回创建结果"]
ReturnSuccess --> End([结束])
ReturnError400 --> End
ReturnError404 --> End
```

**图示来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L42-L76)

#### 请求体结构
```json
{
  "userId": "用户ID",
  "practiceId": "练习ID",
  "reflection": "反思内容（可选）"
}
```

字段说明：
- **userId**: 用户唯一标识，字符串类型，必填
- **practiceId**: 练习项目ID，字符串类型，必填
- **reflection**: 用户填写的反思文本，字符串类型，可选

**本节来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L22-L76)
- [api.ts](file://src/lib/api.ts#L64-L69)

## 依赖分析
练习记录功能依赖多个系统组件协同工作，形成完整的用户激励闭环。

```mermaid
erDiagram
USER ||--o{ USER_PRACTICE_LOG : "拥有"
PRACTICE ||--o{ USER_PRACTICE_LOG : "关联"
USER }|--|| USER_PRACTICE_LOG : "更新能量值"
USER {
string id PK
int totalEnergy
datetime lastActiveDate
}
PRACTICE {
string id PK
int rewardPoints
string difficulty
}
USER_PRACTICE_LOG {
string id PK
string userId FK
string practiceId FK
string reflection
int pointsEarned
datetime completedAt
}
```

**图示来源**  
- [schema.prisma](file://prisma/schema.prisma#L1-L83)
- [route.ts](file://src/app/api/practice-logs/route.ts#L42-L76)

**本节来源**  
- [schema.prisma](file://prisma/schema.prisma#L1-L83)
- [db.ts](file://src/lib/db.ts#L1-L12)

## 性能考虑
系统在处理练习记录时采用了多项优化策略。数据库查询使用了索引加速，`userId`字段上的查询性能得到保障。批量操作通过Prisma事务机制确保数据一致性，避免了多次独立写入带来的性能损耗。建议客户端对频繁访问的数据进行本地缓存，减少重复请求。

## 故障排除指南
常见问题及解决方案：
- **400错误（参数缺失）**: 确保请求中包含`userId`和`practiceId`字段
- **404错误（练习不存在）**: 检查`practiceId`是否正确，确认练习数据已初始化
- **500错误（服务器内部错误）**: 查看服务端日志，检查数据库连接状态
- **能量值未更新**: 确认用户更新操作是否成功执行，检查Prisma事务完整性

**本节来源**  
- [route.ts](file://src/app/api/practice-logs/route.ts#L1-L76)
- [page.tsx](file://src/app/page.tsx#L386-L439)

## 结论
练习记录API设计合理，功能完整，实现了用户练习行为的可追溯性和激励机制的自动化。通过清晰的接口定义和稳健的错误处理，为前端应用提供了可靠的后端支持。建议在高并发场景下增加缓存层以进一步提升性能，并考虑对敏感操作添加审计日志功能。