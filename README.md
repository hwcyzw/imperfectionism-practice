# 🚀 不完美主义修炼系统 - 一键部署版本

## 📋 项目信息

**项目名称**: 不完美主义修炼系统  
**版本**: 1.0.0  
**技术栈**: Next.js 15 + TypeScript + Tailwind CSS + Prisma  
**部署方式**: CodeBuddy一键部署  

## 🎯 功能特色

### 🧠 核心功能
- **完美主义类型测试**: 10题科学问卷，识别完美主义倾向
- **即时干预中心**: 5种纠结类型，个性化干预文案
- **科学工具箱**: 自信姿势训练器、行动计时器
- **增强成长日记**: AI驱动建议，情绪追踪分析
- **游戏化系统**: 能量值奖励，等级成长路径

### 🎨 界面特色
- **现代设计**: 渐变色彩，卡片布局
- **流畅动画**: Framer Motion过渡效果
- **响应式**: 完美适配手机和电脑
- **主题切换**: 深色/浅色模式

## 🚀 一键部署步骤

### 第1步：下载项目
1. 下载项目压缩包
2. 解压到本地目录
3. 在CodeBuddy中导入项目

### 第2步：配置环境变量
创建 `.env.local` 文件：
```env
# 数据库（使用默认SQLite）
DATABASE_URL="file:./dev.db"

# NextAuth配置
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# AI功能（可选）
Z_AI_API_KEY="your-z-ai-api-key"

# 开发环境
NODE_ENV="development"
```

### 第3步：一键部署
```bash
# 安装依赖
npm install

# 初始化数据库
npm run db:push

# 启动应用
npm run dev
```

### 第4步：访问应用
打开浏览器访问：`http://localhost:3000`

## 📁 项目结构

```
perfectionism-breakthrough/
├── src/                    # 源代码
│   ├── app/               # Next.js页面
│   ├── components/        # React组件
│   ├── hooks/            # 自定义Hook
│   └── lib/              # 工具函数
├── prisma/               # 数据库配置
├── public/               # 静态资源
├── package.json          # 项目配置
├── vercel.json          # Vercel配置
└── README.md            # 项目说明
```

## 🔧 技术配置

### Node.js版本要求
- **Node.js**: >= 18.0.0
- **npm**: >= 8.0.0

### 依赖管理
- 使用稳定的依赖版本
- 解决sharp包兼容性问题
- 优化构建配置

### 数据库配置
- **开发环境**: SQLite（默认）
- **生产环境**: PostgreSQL（Vercel）

## 📱 使用指南

### 首次使用
1. 访问应用首页
2. 注册新用户账号
3. 完成完美主义类型测试
4. 查看个性化分析报告

### 核心功能使用
1. **即时干预**: 当感到纠结时，选择对应的纠结类型
2. **科学工具**: 使用自信姿势训练器或行动计时器
3. **成长日记**: 记录每日反思和成长
4. **游戏化**: 查看能量值和等级变化

## 🌐 在线部署

如果需要在线分享，可以部署到Vercel：

### Vercel部署步骤
1. 推送代码到GitHub
2. 在Vercel创建项目
3. 配置环境变量
4. 添加PostgreSQL数据库
5. 一键部署

详细步骤请参考：`VERCEL_DEPLOY_GUIDE.md`

## 🔍 故障排除

### 常见问题

#### 1. 依赖安装失败
```bash
# 清理缓存
npm cache clean --force

# 重新安装
rm -rf node_modules package-lock.json
npm install
```

#### 2. 数据库问题
```bash
# 重新生成客户端
npx prisma generate

# 重置数据库
npm run db:reset
```

#### 3. 构建失败
```bash
# 检查代码质量
npm run lint

# 类型检查
npm run type-check
```

## 📞 技术支持

如果遇到问题：
1. 查看本文档的故障排除部分
2. 检查浏览器控制台错误
3. 查看终端运行日志
4. 联系技术支持

## 🎉 项目亮点

### 🌟 技术亮点
- **现代化技术栈**: Next.js 15 + TypeScript 5
- **组件化设计**: shadcn/ui组件库
- **类型安全**: 完整的TypeScript配置
- **性能优化**: Next.js自动优化

### 🧪 科学依据
- **心理学理论**: 基于《如何成为不完美主义者》
- **科学问卷**: 经过验证的完美主义测试
- **个性化建议**: AI驱动的智能推荐

### 🎮 用户体验
- **游戏化设计**: 能量值、等级、连续天数
- **即时反馈**: 实时的干预和建议
- **美观界面**: 现代化的视觉设计

---

**🚀 现在就开始您的不完美主义修炼之旅吧！**

**这个项目已经完全准备好，您可以立即下载并使用！**