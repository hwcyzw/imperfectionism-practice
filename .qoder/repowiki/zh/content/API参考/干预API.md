# 干预API

<cite>
**本文档中引用的文件**  
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/interventions/route.ts)
- [page.tsx](file://src/app/page.tsx)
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
本API文档详细描述了“不完美主义突破系统”中的即时心理干预功能。该系统通过`interventionApi`模块和`/api/interventions/route.ts`后端路由实现，为用户提供针对五种典型心理纠结类型的个性化干预支持。当用户在行动、认同、期待等方面产生心理冲突时，可通过此API触发即时干预流程，获取精准的思维引导和行动建议。API设计紧密结合前端交互逻辑，支持用户选择不同行动路径（如“做了”、“想通了”、“放弃”），并根据选择记录干预日志，同时触发相应的能量值奖励机制，形成完整的心理干预闭环。

## 项目结构
该项目采用Next.js App Router架构，API路由集中存放在`src/app/api`目录下。`interventions`模块作为核心功能之一，其前端调用逻辑位于`src/app/page.tsx`，而API的客户端封装则定义在`src/lib/api.ts`中。这种分层结构清晰地分离了API定义、前端业务逻辑和后端数据处理，确保了代码的可维护性和可扩展性。

```mermaid
graph TB
subgraph "前端"
A[page.tsx] --> B[api.ts]
end
subgraph "后端"
C[route.ts]
end
B --> C
```

**Diagram sources**
- [page.tsx](file://src/app/page.tsx)
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/interventions/route.ts)

**Section sources**
- [page.tsx](file://src/app/page.tsx)
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/interventions/route.ts)

## 核心组件
`interventionApi`模块是前端与后端交互的核心桥梁，它封装了对`/api/interventions`端点的HTTP请求。该模块提供了两个主要方法：`getUserInterventions`用于获取用户的历史干预记录，`create`用于创建新的干预日志。这些方法利用统一的`apiRequest`函数处理网络通信，确保了请求的一致性和错误处理的标准化。后端`route.ts`文件则实现了对应的GET和POST处理器，负责与数据库交互并返回JSON响应。前端`page.tsx`中的`handleIntervention`和`handleInterventionAction`函数则直接调用这些API，实现了从用户点击到数据持久化的完整流程。

**Section sources**
- [api.ts](file://src/lib/api.ts#L56-L112)
- [route.ts](file://src/app/api/interventions/route.ts#L1-L60)
- [page.tsx](file://src/app/page.tsx#L296-L384)

## 架构概述
该API的架构遵循典型的客户端-服务器模式。前端组件通过`interventionApi`发起请求，请求经由Next.js的API路由层处理，最终由Prisma ORM与数据库进行交互。整个流程体现了清晰的分层：表现层（UI）、应用层（API调用）、服务层（API路由）和数据层（数据库）。这种架构确保了高内聚、低耦合，使得各层可以独立开发和测试。

```mermaid
graph TB
UI[前端UI] --> API[前端API模块]
API --> HTTP[HTTP请求]
HTTP --> Route[API路由处理器]
Route --> DB[数据库]
DB --> Route
Route --> HTTP
HTTP --> API
API --> UI
```

**Diagram sources**
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/interventions/route.ts)
- [page.tsx](file://src/app/page.tsx)

## 详细组件分析

### 干预API模块分析
`interventionApi`模块是前端发起干预请求的入口。它定义了两个异步函数，分别对应GET和POST操作。

#### API方法定义
```mermaid
classDiagram
class interventionApi {
+getUserInterventions(userId : string) Promise~any~
+create(data : InterventionData) Promise~any~
}
class InterventionData {
+userId : string
+type : string
+action : string
+description? : string
}
interventionApi --> InterventionData : "使用"
```

**Diagram sources**
- [api.ts](file://src/lib/api.ts#L56-L112)

### 后端路由处理器分析
`/api/interventions/route.ts`文件包含了处理HTTP请求的核心逻辑，实现了RESTful风格的API。

#### GET端点处理流程
```mermaid
flowchart TD
Start([收到GET请求]) --> ParseURL["解析URL参数"]
ParseURL --> CheckUserId{"用户ID存在?"}
CheckUserId --> |否| Return400["返回400错误"]
CheckUserId --> |是| QueryDB["查询数据库"]
QueryDB --> SortResults["按创建时间倒序"]
SortResults --> ReturnData["返回干预记录列表"]
Return400 --> End([响应结束])
ReturnData --> End
```

**Diagram sources**
- [route.ts](file://src/app/api/interventions/route.ts#L1-L25)

#### POST端点处理流程
```mermaid
sequenceDiagram
participant Frontend as 前端
participant Route as API路由
participant DB as 数据库
Frontend->>Route : POST /api/interventions
Route->>Route : 解析JSON请求体
Route->>Route : 验证userId, type, action
Route->>DB : 创建干预记录
DB-->>Route : 返回创建的记录
Route->>Route : 检查action是否为"做了"
alt action == "做了"
Route->>DB : 更新用户能量值(+5)
end
Route-->>Frontend : 返回干预记录
```

**Diagram sources**
- [route.ts](file://src/app/api/interventions/route.ts#L27-L60)

### 前端调用逻辑分析
`page.tsx`中的函数展示了API在实际用户交互中的应用。

#### 用户触发干预流程
```mermaid
flowchart TD
UserClick["用户点击纠结类型"] --> SetState["设置状态变量"]
SetState --> GenerateInsight["生成深度洞察"]
GenerateInsight --> CallAPI["调用interventionApi.create"]
CallAPI --> RecordLog["记录'寻求帮助'日志"]
RecordLog --> ShowUI["显示干预界面"]
ShowUI --> End
```

**Diagram sources**
- [page.tsx](file://src/app/page.tsx#L296-L315)

#### 用户选择行动流程
```mermaid
flowchart TD
UserSelect["用户选择行动(做了/想通了/放弃)"] --> CallAction["调用handleInterventionAction"]
CallAction --> CallAPI["调用interventionApi.create"]
CallAPI --> CheckAction{"检查action值"}
CheckAction --> |做了| UpdateEnergy["更新前端能量值+5"]
CheckAction --> |想通了| ShowDeep["显示深度洞察"]
CheckAction --> |放弃| CloseDialog["关闭对话框"]
UpdateEnergy --> CloseDialog
ShowDeep --> End
CloseDialog --> End
```

**Diagram sources**
- [page.tsx](file://src/app/page.tsx#L346-L384)

**Section sources**
- [api.ts](file://src/lib/api.ts#L56-L112)
- [route.ts](file://src/app/api/interventions/route.ts#L1-L60)
- [page.tsx](file://src/app/page.tsx#L296-L384)

## 依赖分析
该API的正常运行依赖于多个组件的协同工作。前端`interventionApi`依赖于`apiRequest`通用函数进行网络通信。后端`route.ts`依赖于`db`实例（Prisma Client）来访问数据库。整个流程中，`page.tsx`作为调用者，依赖于`interventionApi`模块。这些依赖关系构成了一个清晰的调用链，确保了功能的模块化。

```mermaid
graph LR
page.tsx --> api.ts
api.ts --> apiRequest
route.ts --> db
```

**Diagram sources**
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/interventions/route.ts)
- [page.tsx](file://src/app/page.tsx)

**Section sources**
- [api.ts](file://src/lib/api.ts)
- [route.ts](file://src/app/api/interventions/route.ts)
- [page.tsx](file://src/app/page.tsx)

## 性能考虑
该API的设计考虑了基本的性能和用户体验。GET请求通过`orderBy: { createdAt: 'desc' }`确保用户能快速看到最新的干预记录。POST请求在创建记录后，通过条件判断`if (action === '做了')`来决定是否更新用户能量值，避免了不必要的数据库操作。然而，目前的实现中，前端在用户选择“做了”后会分别更新前端状态和后端数据库，存在一定的数据同步风险。未来可考虑将能量值更新完全放在后端处理，并在响应中返回最新的用户数据，以保证状态一致性。

## 故障排除指南
当API调用出现问题时，应按以下步骤进行排查：
1.  **检查网络请求**：在浏览器开发者工具中查看网络请求是否成功发出，状态码是否为200。
2.  **验证请求参数**：对于POST请求，确保`userId`、`type`和`action`字段都已正确提供。
3.  **检查后端日志**：查看服务器控制台日志，`console.error`会输出详细的错误信息，如“Error creating intervention”。
4.  **确认数据库连接**：确保`db`实例已正确初始化，并且数据库服务正在运行。
5.  **处理前端错误**：在调用API的`try...catch`块中捕获并处理错误，避免程序崩溃。

**Section sources**
- [route.ts](file://src/app/api/interventions/route.ts#L2-L60)
- [page.tsx](file://src/app/page.tsx#L346-L384)

## 结论
干预API是“不完美主义突破系统”的核心功能之一，它成功地将心理学干预理念转化为可操作的技术流程。通过清晰的端点设计和前后端分离的架构，该API实现了高效、可靠的数据交互。它不仅记录了用户的干预行为，还通过能量值奖励机制激励用户采取积极行动，形成了一个正向反馈循环。该API的设计充分考虑了可维护性和可扩展性，为未来增加新的干预类型或优化响应逻辑奠定了坚实的基础。