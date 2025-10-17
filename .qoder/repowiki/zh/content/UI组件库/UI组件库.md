# UI组件库

<cite>
**本文档中引用的文件**  
- [components.json](file://components.json)
- [accordion.tsx](file://src/components/ui/accordion.tsx)
- [alert.tsx](file://src/components/ui/alert.tsx)
- [button.tsx](file://src/components/ui/button.tsx)
- [card.tsx](file://src/components/ui/card.tsx)
- [dialog.tsx](file://src/components/ui/dialog.tsx)
- [globals.css](file://src/app/globals.css)
- [tailwind.config.ts](file://tailwind.config.ts)
- [utils.ts](file://src/lib/utils.ts)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构与主题配置](#项目结构与主题配置)
3. 基础UI组件详解
   - [Accordion（折叠面板）](#accordion折叠面板)
   - [Alert（警告提示）](#alert警告提示)
   - [Button（按钮）](#button按钮)
   - [Card（卡片）](#card卡片)
   - [Dialog（对话框）](#dialog对话框)
4. [组件组合与功能界面构建](#组件组合与功能界面构建)
5. [可访问性（a11y）最佳实践](#可访问性a11y最佳实践)
6. [主题定制指南](#主题定制指南)
7. [按需引入机制：components.json 配置解析](#按需引入机制componentsjson-配置解析)

## 简介
本项目采用 shadcn/ui 作为基础UI组件库，结合 Tailwind CSS 实现高度可定制的现代用户界面。所有UI组件均位于 `src/components/ui` 目录下，通过封装 Radix UI 原始组件并注入设计系统样式，提供一致的视觉风格和交互行为。本文档详细描述核心UI组件的外观、行为、Props、事件及使用方式，并说明其如何组合成复杂功能界面。

## 项目结构与主题配置

```mermaid
graph TB
subgraph "UI Layer"
Accordion[Accordion]
Alert[Alert]
Button[Button]
Card[Card]
Dialog[Dialog]
end
subgraph "Style System"
Tailwind[Tailwind CSS]
Theme[Theme Variables]
Globals[globals.css]
end
subgraph "Utility"
Utils[utils.ts]
CN[cn() 工具函数]
end
Accordion --> Tailwind
Alert --> Tailwind
Button --> Tailwind
Card --> Tailwind
Dialog --> Tailwind
Tailwind --> Theme
Tailwind --> Globals
Utils --> CN
CN --> Tailwind
```

**图示来源**  
- [components.json](file://components.json)
- [globals.css](file://src/app/globals.css)
- [tailwind.config.ts](file://tailwind.config.ts)
- [utils.ts](file://src/lib/utils.ts)

**本节来源**  
- [components.json](file://components.json#L1-L21)
- [tailwind.config.ts](file://tailwind.config.ts#L1-L65)
- [src/app/globals.css](file://src/app/globals.css#L1-L123)

## Accordion（折叠面板）

Accordion 组件用于创建可展开/收起的内容区域，适用于FAQ、设置面板等场景。

### 视觉与行为
- 默认带有底部边框，最后一项无边框
- 触发器包含向右的ChevronDown图标，展开时自动旋转180度
- 支持键盘导航（Enter/Space展开，Arrow Down/Up切换）
- 内容区域带有平滑的展开/收起动画

### 组件构成
- `Accordion`: 根容器，控制多选/单选模式
- `AccordionItem`: 每个可折叠项的容器
- `AccordionTrigger`: 点击触发展开/收起的按钮
- `AccordionContent`: 被隐藏/显示的内容区域

### Props
| 属性 | 类型 | 描述 | 默认值 |
|------|------|------|--------|
| `type` | "single" \| "multiple" | 控制是否允许多个面板同时展开 | "single" |
| `value` | string | 当前展开项的值（受控模式） | - |
| `onValueChange` | (value: string) => void | 值变化时的回调函数 | - |

**本节来源**  
- [accordion.tsx](file://src/components/ui/accordion.tsx#L8-L66)

## Alert（警告提示）

Alert 组件用于向用户展示重要信息，支持不同语义类型。

### 视觉与行为
- 默认为卡片式设计，带左竖线标识
- 包含可选的图标、标题和描述文本
- 支持 `default` 和 `destructive` 两种变体
- `destructive` 变体使用红色调表示错误或危险操作

### 组件构成
- `Alert`: 外层容器，决定整体样式
- `AlertTitle`: 标题文本，加粗显示
- `AlertDescription`: 描述文本，较小字号

### Props
| 属性 | 类型 | 描述 | 默认值 |
|------|------|------|--------|
| `variant` | "default" \| "destructive" | 警告类型 | "default" |
| `className` | string | 自定义CSS类名 | - |

**本节来源**  
- [alert.tsx](file://src/components/ui/alert.tsx#L21-L66)

## Button（按钮）

Button 组件是应用中最常用的交互元素，支持多种样式和尺寸。

### 视觉与行为
- 提供5种预设变体：默认、破坏性、轮廓、次要、幽灵、链接
- 提供3种尺寸：小、默认、大，以及图标专用尺寸
- 所有变体均包含悬停、聚焦、禁用状态
- 支持内嵌SVG图标自动对齐

### Props
| 属性 | 类型 | 描述 | 默认值 |
|------|------|------|--------|
| `variant` | "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link" | 按钮样式变体 | "default" |
| `size` | "default" \| "sm" \| "lg" \| "icon" | 按钮尺寸 | "default" |
| `asChild` | boolean | 是否将子元素作为根节点渲染 | false |
| `className` | string | 自定义CSS类名 | - |

### 高级用法
当 `asChild={true}` 时，Button 将其样式应用到第一个子元素上，常用于包装 Link 或自定义组件。

**本节来源**  
- [button.tsx](file://src/components/ui/button.tsx#L37-L56)

## Card（卡片）

Card 组件用于组织相关内容块，常用于仪表板、用户资料等界面。

### 视觉与行为
- 圆角边框容器，带轻微阴影
- 内部采用Flex布局，垂直排列
- 支持标准结构：Header、Title、Description、Content、Footer、Action
- Header支持Action按钮右对齐

### 组件构成
- `Card`: 外层容器
- `CardHeader`: 顶部区域
- `CardTitle`: 主标题
- `CardDescription`: 副标题
- `CardContent`: 主要内容区
- `CardFooter`: 底部区域
- `CardAction`: 右上角操作按钮容器

### Props
所有子组件均接受 `className` 属性用于样式扩展。

**本节来源**  
- [card.tsx](file://src/components/ui/card.tsx#L4-L92)

## Dialog（对话框）

Dialog 组件用于展示模态对话框，阻断用户对背景内容的操作。

### 视觉与行为
- 背景覆盖层（Overlay）半透明黑色
- 对话框居中显示，支持响应式宽度
- 自动包含关闭按钮（可配置隐藏）
- 支持键盘快捷键（Esc关闭）
- 内容区域可包含标准结构：Header、Title、Description、Footer

### 组件构成
- `Dialog`: 根组件
- `DialogTrigger`: 打开对话框的触发器
- `DialogContent`: 对话框内容容器
- `DialogHeader`: 头部区域
- `DialogTitle`: 标题
- `DialogDescription`: 描述
- `DialogFooter`: 底部操作区
- `DialogClose`: 关闭按钮

### Props
| 属性 | 类型 | 描述 | 默认值 |
|------|------|------|--------|
| `showCloseButton` | boolean | 是否显示右上角关闭按钮 | true |
| `onOpenChange` | (open: boolean) => void | 打开状态变化回调 | - |

**本节来源**  
- [dialog.tsx](file://src/components/ui/dialog.tsx#L8-L143)

## 组件组合与功能界面构建

shadcn/ui 组件设计为可组合式，通过嵌套使用可构建复杂界面。

### 示例：设置面板
```tsx
<Card>
  <CardHeader>
    <CardTitle>账户设置</CardTitle>
    <CardDescription>管理您的个人信息和偏好</CardDescription>
  </CardHeader>
  <CardContent>
    <Accordion type="single" collapsible>
      <AccordionItem value="profile">
        <AccordionTrigger>个人资料</AccordionTrigger>
        <AccordionContent>
          {/* 表单内容 */}
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionTrigger>安全设置</AccordionTrigger>
        <AccordionContent>
          {/* 安全选项 */}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  </CardContent>
  <CardFooter>
    <Button>保存更改</Button>
  </CardFooter>
</Card>
```

### 示例：确认对话框
```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button variant="destructive">删除账户</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>确认删除</DialogTitle>
      <DialogDescription>
        此操作不可撤销。您确定要删除您的账户吗？
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="outline">取消</Button>
      </DialogClose>
      <Button variant="destructive">确认删除</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**本节来源**  
- [card.tsx](file://src/components/ui/card.tsx#L4-L92)
- [accordion.tsx](file://src/components/ui/accordion.tsx#L8-L66)
- [button.tsx](file://src/components/ui/button.tsx#L37-L56)
- [dialog.tsx](file://src/components/ui/dialog.tsx#L8-L143)

## 可访问性（a11y）最佳实践

所有shadcn/ui组件均遵循WAI-ARIA标准，确保良好的可访问性。

### 关键实践
- **语义化角色**：使用 `role="alert"`、`role="dialog"` 等确保屏幕阅读器正确识别
- **键盘导航**：所有交互元素支持Tab键聚焦，Dialog支持Esc关闭
- **焦点管理**：模态对话框打开时焦点锁定在内部，关闭时返回原元素
- **隐藏文本**：使用 `sr-only` 类隐藏视觉上不需要但对屏幕阅读器重要的文本（如"Close"）
- **对比度**：所有文本与背景满足WCAG 2.1 AA级对比度要求

### 开发者注意事项
- 为所有图标按钮提供 `aria-label` 或隐藏文本
- 确保表单控件有对应的 `label`
- 复杂组件（如Accordion）应保持逻辑结构清晰

**本节来源**  
- [dialog.tsx](file://src/components/ui/dialog.tsx#L8-L143)
- [alert.tsx](file://src/components/ui/alert.tsx#L21-L66)
- [button.tsx](file://src/components/ui/button.tsx#L37-L56)

## 主题定制指南

项目使用CSS变量实现主题系统，支持深色/浅色模式切换。

### 颜色系统
- 所有颜色通过CSS变量定义（如 `--primary`、`--background`）
- 在 `:root` 和 `.dark` 选择器中分别定义浅色和深色值
- 使用 `oklch()` 色彩空间确保颜色一致性

### 圆角系统
- 定义 `--radius` 基础变量
- 衍生 `--radius-sm`、`--radius-md`、`--radius-lg`、`--radius-xl`
- Tailwind配置中映射到 `sm`、`md`、`lg` 类

### 扩展主题
可通过修改 `globals.css` 中的CSS变量或在 `tailwind.config.ts` 中扩展主题来定制外观。

**本节来源**  
- [globals.css](file://src/app/globals.css#L1-L123)
- [tailwind.config.ts](file://tailwind.config.ts#L1-L65)

## 按需引入机制：components.json 配置解析

`components.json` 是shadcn/ui的配置文件，控制组件的引入方式。

### 配置详解
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

### 关键配置项
| 配置项 | 说明 |
|--------|------|
| `style` | 使用的样式主题（new-york） |
| `rsc` | 启用React Server Components支持 |
| `tsx` | 使用TSX语法 |
| `tailwind.css` | 主CSS文件路径 |
| `cssVariables` | 启用CSS变量主题系统 |
| `aliases` | 模块导入别名，简化导入路径 |

### 按需引入原理
- 每个UI组件独立存在于 `src/components/ui/` 目录下
- 通过 `import { Button } from "@/components/ui/button"` 显式导入
- 构建工具（如Vite）自动进行Tree Shaking，仅打包使用的组件
- `aliases` 配置使导入路径更简洁

**本节来源**  
- [components.json](file://components.json#L1-L21)
- [tailwind.config.ts](file://tailwind.config.ts#L1-L65)
- [globals.css](file://src/app/globals.css#L1-L123)