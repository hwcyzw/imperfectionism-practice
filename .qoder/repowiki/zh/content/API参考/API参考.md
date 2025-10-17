# API参考

<cite>
**本文档中引用的文件**  
- [api.ts](file://src/lib/api.ts)
- [users/route.ts](file://src/app/api/users/route.ts)
- [practices/route.ts](file://src/app/api/practices/route.ts)
- [practice-logs/route.ts](file://src/app/api/practice-logs/route.ts)
- [interventions/route.ts](file://src/app/api/interventions/route.ts)
- [reflections/route.ts](file://src/app/api/reflections/route.ts)
- [seed/route.ts](file://src/app/api/seed/route.ts)
- [db.ts](file://src/lib/db.ts)
- [seed.ts](file://src/lib/seed.ts)
</cite>

## 目录
1. [简介](#简介)
2. [用户API](#用户api)
3. [练习API](#练习api)
4. [练习记录API](#练习记录api)
5. [干预API](#干预api)
6. [反思API](#反思api)
7. [数据种子API](#数据种子api)
8. [错误处理策略](#错误处理策略)
9. [客户端调用最佳实践](#客户端调用最佳实践)
10. [前端交互说明](#前端交互说明)

## 简介
本API文档详细描述了完美主义突破系统的后端接口设计与使用方式。系统通过RESTful风格的API提供用户管理、练习任务、行为记录、心理干预、自我反思及数据初始化等核心功能。所有API均基于Next.js的App Router实现，采用无状态设计，通过JSON格式进行数据交换。

**Section sources**
- [api.ts](file://src/lib/api.ts#L1-L112)

## 用户API

### 获取或创建用户
- **HTTP方法**: `GET`
- **URL模式**: `/api/users?email={email}`
- **认证方式**: 无需认证（通过邮箱自动创建）
- **请求参数**:
  - `email` (string, 必填): 用户邮箱地址
- **响应结构**:
  ```json
  {
    "user": {
      "id": "string",
      "email": "string",
      "name": "string",
      "perfectionismTypes": "string",
      "totalEnergy": "number",
      "level": "string",
      "badges": "string",
      "currentStreak": "number"
    }
  }
  ```
- **使用场景**: 用户首次登录时根据邮箱自动注册并返回用户信息。

### 更新用户信息
- **HTTP方法**: `PUT`
- **URL模式**: `/api/users`
- **认证方式**: 通过邮箱识别用户身份
- **请求体**:
  ```json
  {
    "email": "string",
    "name": "string",
    "perfectionismTypes": "string",
    "totalEnergy": "number",
    "level": "string",
    "badges": "string",
    "currentStreak": "number"
  }
  ```
- **响应结构**: 同上
- **使用场景**: 用户完成测试后更新其性格类型和等级信息。

**Section sources**
- [api.ts](file://src/lib/api.ts#L21-L34)
- [users/route.ts](file://src/app/api/users/route.ts#L1-L58)

## 练习API

### 获取练习列表
- **HTTP方法**: `GET`
- **URL模式**: `/api/practices?[category=xxx&difficulty=xxx]`
- **认证方式**: 无需认证
- **可选查询参数**:
  - `category` (string): 练习类别（如“社交叛逆”、“微习惯”）
  - `difficulty` (string): 难度等级（“初级”、“中级”、“高级”）
- **响应结构**:
  ```json
  {
    "practices": [
      {
        "id": "string",
        "title": "string",
        "description": "string",
        "category": "string",
        "difficulty": "string",
        "rewardPoints": "number",
        "instructions": "string",
        "createdAt": "datetime"
      }
    ]
  }
  ```
- **使用场景**: 前端展示所有可选练习任务，支持按分类和难度筛选。

### 创建练习
- **HTTP方法**: `POST`
- **URL模式**: `/api/practices`
- **认证方式**: 管理员权限（当前未实现权限控制）
- **请求体**:
  ```json
  {
    "title": "string",
    "description": "string",
    "category": "string",
    "difficulty": "string",
    "rewardPoints": "number",
    "instructions": "string"
  }
  ```
- **响应结构**: 返回新创建的练习对象
- **使用场景**: 管理员添加新的练习任务。

**Section sources**
- [api.ts](file://src/lib/api.ts#L37-L54)
- [practices/route.ts](file://src/app/api/practices/route.ts#L1-L51)

## 练习记录API

### 获取用户练习记录
- **HTTP方法**: `GET`
- **URL模式**: `/api/practice-logs?userId={userId}`
- **认证方式**: 通过用户ID识别
- **请求参数**:
  - `userId` (string, 必填)
- **响应结构**:
  ```json
  {
    "logs": [
      {
        "id": "string",
        "userId": "string",
        "practiceId": "string",
        "reflection": "string",
        "pointsEarned": "number",
        "difficulty": "string",
        "completedAt": "datetime",
        "practice": {
          "title": "string",
          "description": "string"
        }
      }
    ]
  }
  ```
- **使用场景**: 用户查看自己的练习历史记录。

### 创建练习记录
- **HTTP方法**: `POST`
- **URL模式**: `/api/practice-logs`
- **认证方式**: 通过用户ID识别
- **请求体**:
  ```json
  {
    "userId": "string",
    "practiceId": "string",
    "reflection": "string"
  }
  ```
- **行为**:
  - 创建练习记录
  - 自动关联练习的奖励积分
  - 更新用户总能量值
- **响应结构**: 返回完整的练习记录对象
- **使用场景**: 用户完成某项练习后提交记录。

**Section sources**
- [api.ts](file://src/lib/api.ts#L57-L70)
- [practice-logs/route.ts](file://src/app/api/practice-logs/route.ts#L1-L76)

## 干预API

### 获取用户干预记录
- **HTTP方法**: `GET`
- **URL模式**: `/api/interventions?userId={userId}`
- **认证方式**: 通过用户ID识别
- **请求参数**:
  - `userId` (string, 必填)
- **响应结构**:
  ```json
  {
    "interventions": [
      {
        "id": "string",
        "userId": "string",
        "type": "string",
        "action": "string",
        "description": "string",
        "createdAt": "datetime"
      }
    ]
  }
  ```
- **使用场景**: 查看用户接受的心理干预历史。

### 创建干预记录
- **HTTP方法**: `POST`
- **URL模式**: `/api/interventions`
- **认证方式**: 通过用户ID识别
- **请求体**:
  ```json
  {
    "userId": "string",
    "type": "string",
    "action": "string",
    "description": "string"
  }
  ```
- **特殊逻辑**:
  - 若`action`为“做了”，则用户获得5点能量奖励
- **响应结构**: 返回新创建的干预记录
- **使用场景**: 记录用户对特定心理提示的响应行为。

**Section sources**
- [api.ts](file://src/lib/api.ts#L73-L86)
- [interventions/route.ts](file://src/app/api/interventions/route.ts#L1-L60)

## 反思API

### 获取用户反思记录
- **HTTP方法**: `GET`
- **URL模式**: `/api/reflections?userId={userId}`
- **认证方式**: 通过用户ID识别
- **请求参数**:
  - `userId` (string, 必填)
- **响应结构**:
  ```json
  {
    "reflections": [
      {
        "id": "string",
        "userId": "string",
        "content": "string",
        "tags": "string",
        "mood": "string",
        "createdAt": "datetime"
      }
    ]
  }
  ```
- **使用场景**: 用户回顾过往的反思内容。

### 创建反思记录
- **HTTP方法**: `POST`
- **URL模式**: `/api/reflections`
- **认证方式**: 通过用户ID识别
- **请求体**:
  ```json
  {
    "userId": "string",
    "content": "string",
    "tags": ["string"],
    "mood": "string"
  }
  ```
- **行为**:
  - 创建反思条目
  - `tags`数组将被转换为逗号分隔字符串存储
  - 用户获得5点能量奖励
- **响应结构**: 返回新创建的反思记录
- **使用场景**: 用户提交每日反思。

**Section sources**
- [api.ts](file://src/lib/api.ts#L89-L102)
- [reflections/route.ts](file://src/app/api/reflections/route.ts#L1-L58)

## 数据种子API

### 初始化系统数据
- **HTTP方法**: `POST`
- **URL模式**: `/api/seed`
- **认证方式**: 无需认证（建议后期增加管理员权限校验）
- **请求体**: 无
- **行为**:
  - 检查数据库中是否已有练习数据
  - 若无，则插入预设的15个练习任务
- **响应结构**:
  ```json
  { "message": "数据初始化成功" }
  ```
- **使用场景**: 系统首次部署时填充基础练习数据。

**Section sources**
- [api.ts](file://src/lib/api.ts#L105-L112)
- [seed/route.ts](file://src/app/api/seed/route.ts#L1-L11)
- [seed.ts](file://src/lib/seed.ts#L1-L136)

## 错误处理策略
所有API端点均采用统一的错误处理机制：
- **客户端错误**（400级）: 返回具体错误信息，如缺少必填字段
- **服务器错误**（500级）: 返回通用错误消息，避免暴露系统细节
- **异常捕获**: 使用`try-catch`包裹所有异步操作
- **日志记录**: 所有错误均通过`console.error`记录到服务端日志
- **数据库异常**: 通过Prisma客户端自动处理连接和查询错误

**Section sources**
- [users/route.ts](file://src/app/api/users/route.ts#L10-L58)
- [practices/route.ts](file://src/app/api/practices/route.ts#L10-L51)
- [practice-logs/route.ts](file://src/app/api/practice-logs/route.ts#L10-L76)

## 客户端调用最佳实践
1. **使用封装函数**: 优先调用`src/lib/api.ts`中导出的`userApi`、`practiceApi`等模块化函数
2. **错误处理**: 使用`try-catch`捕获API调用异常，并向用户展示友好提示
3. **加载状态**: 在请求期间显示加载指示器，提升用户体验
4. **缓存策略**: 对`GET`请求结果进行合理缓存，减少重复请求
5. **批量操作**: 避免高频调用，必要时合并请求
6. **输入验证**: 在调用API前验证输入数据，减少无效请求

**Section sources**
- [api.ts](file://src/lib/api.ts#L1-L112)

## 前端交互说明
API与前端组件的交互遵循以下原则：
- **用户系统**: `PerfectionismTest.tsx`组件在测试完成后调用`userApi.update`
- **练习展示**: `EnhancedReflection.tsx`等组件通过`practiceApi.getAll`获取练习列表
- **记录提交**: 各记录组件调用对应API创建日志，并自动更新用户能量值
- **数据初始化**: 系统启动时可通过调用`seedApi.init()`填充测试数据
- **状态同步**: 所有API调用成功后，前端应更新本地状态或重新获取相关数据

**Section sources**
- [api.ts](file://src/lib/api.ts#L1-L112)
- [components/assessment/PerfectionismTest.tsx](file://src/components/assessment/PerfectionismTest.tsx)
- [components/reflection/EnhancedReflection.tsx](file://src/components/reflection/EnhancedReflection.tsx)