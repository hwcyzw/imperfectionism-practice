# 🏠 本地运行指南 - 立即可用方案

## 🎯 为什么选择本地运行？

### ✅ 优势
- **立即可用** - 无需等待部署
- **完全控制** - 自由配置和调试
- **无网络依赖** - 避免网络问题
- **零成本** - 完全免费
- **数据安全** - 数据存储在本地

### 🚀 适用场景
- 快速体验和测试
- 开发和调试
- 演示和展示
- 离线环境使用

## 📋 系统要求

### 必需软件
- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **Git**（可选）

### 推荐配置
- **内存**: >= 4GB
- **存储**: >= 2GB可用空间
- **操作系统**: Windows 10+, macOS 10.15+, Ubuntu 18.04+

## 🔧 快速启动

### 第一步：检查环境

```bash
# 检查Node.js版本
node --version
# 应该显示 v18.x.x 或更高版本

# 检查npm版本
npm --version
# 应该显示 8.x.x 或更高版本

# 如果版本过低，请升级Node.js
# 访问 https://nodejs.org 下载最新版本
```

### 第二步：安装依赖

```bash
# 清理npm缓存（解决网络问题）
npm cache clean --force

# 使用国内镜像源（可选，加速下载）
npm config set registry https://registry.npmmirror.com/

# 安装项目依赖
npm install

# 如果安装失败，尝试删除node_modules重新安装
rm -rf node_modules package-lock.json
npm install
```

### 第三步：初始化数据库

```bash
# 生成Prisma客户端
npx prisma generate

# 推送数据库schema
npm run db:push

# 初始化种子数据
curl -X POST http://localhost:3000/api/seed
# 或者在浏览器中访问 http://localhost:3000/api/seed
```

### 第四步：启动应用

```bash
# 启动开发服务器
npm run dev

# 或者使用生产模式
npm run build
npm start
```

### 第五步：访问应用

打开浏览器访问：
```
http://localhost:3000
```

## 🛠️ 详细配置

### 环境变量配置

创建 `.env.local` 文件：

```env
# 数据库配置（使用默认SQLite）
DATABASE_URL="file:./dev.db"

# NextAuth配置
NEXTAUTH_SECRET="your-local-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# AI功能（可选）
Z_AI_API_KEY="your-z-ai-api-key"

# 开发环境
NODE_ENV="development"
```

### 数据库管理

```bash
# 查看数据库
npx prisma studio

# 重置数据库
npm run db:reset

# 查看数据库状态
npx prisma db status
```

## 📱 功能体验指南

### 🎯 完整体验流程

1. **首次访问**
   - 打开 http://localhost:3000
   - 系统会自动跳转到登录页面

2. **用户注册**
   - 点击"注册"按钮
   - 输入邮箱和密码
   - 完成注册

3. **完美主义测试**
   - 首次登录会自动触发测试
   - 完成10道题目
   - 查看个性化分析报告

4. **探索功能**
   - **即时干预中心**: 处理各种纠结情况
   - **科学工具箱**: 使用自信姿势训练等工具
   - **成长日记**: 记录每日反思和成长
   - **游戏化系统**: 查看能量值和等级

### 🎨 界面体验

- **主题切换**: 点击右上角头像切换深色/浅色主题
- **响应式设计**: 调整浏览器窗口大小测试响应式
- **动画效果**: 观察页面切换和交互动画
- **移动端**: 使用浏览器开发者工具模拟移动设备

## 🔍 故障排除

### 常见问题

#### 1. Node.js版本问题
```bash
# 错误: Node.js版本过低
# 解决: 升级Node.js到18+

# 使用nvm管理Node.js版本
nvm install 18
nvm use 18
```

#### 2. 依赖安装失败
```bash
# 清理缓存
npm cache clean --force

# 删除node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

#### 3. 数据库问题
```bash
# 重新生成Prisma客户端
npx prisma generate

# 重置数据库
npm run db:reset

# 检查数据库文件
ls -la db/
```

#### 4. 端口占用
```bash
# 查看端口占用
lsof -i :3000

# 杀死占用进程
kill -9 <PID>

# 或者使用其他端口
PORT=3001 npm run dev
```

#### 5. 网络问题
```bash
# 使用国内镜像
npm config set registry https://registry.npmmirror.com/

# 或者使用yarn
npm install -g yarn
yarn install
yarn dev
```

### 调试技巧

#### 查看日志
```bash
# 查看开发日志
tail -f dev.log

# 查看错误信息
npm run dev 2>&1 | tee debug.log
```

#### 浏览器调试
- 打开开发者工具 (F12)
- 查看Console标签的错误信息
- 检查Network标签的请求状态
- 使用Elements标签调试样式

#### 数据库调试
```bash
# 打开Prisma Studio
npx prisma studio

# 在浏览器中查看数据库
# http://localhost:5555
```

## 🚀 性能优化

### 开发环境优化

```bash
# 启用快速刷新
# Next.js默认启用，无需配置

# 减少构建时间
# 修改next.config.ts
const nextConfig = {
  webpack: (config) => {
    config.watchOptions = {
      poll: 1000,
      aggregateTimeout: 300,
    };
    return config;
  },
};
```

### 数据库优化

```bash
# 定期清理日志
rm -f dev.log server.log

# 备份数据库
cp db/dev.db db/dev.backup.db
```

## 📊 本地开发最佳实践

### 代码质量
```bash
# 运行代码检查
npm run lint

# 类型检查
npm run type-check

# 格式化代码
npx prettier --write src/
```

### Git管理
```bash
# 初始化Git仓库
git init

# 创建.gitignore
echo "node_modules/
.next/
.env.local
*.log" > .gitignore

# 提交代码
git add .
git commit -m "feat: 完美主义突破系统 - 本地运行版本"
```

### 备份重要数据
```bash
# 备份数据库
cp db/dev.db backups/$(date +%Y%m%d_%H%M%S).db

# 备份配置
cp .env.local backups/env.local.backup
```

## 🎉 享受您的应用！

### 🌟 应用亮点
- **科学依据**: 基于心理学理论设计
- **用户体验**: 现代化界面和流畅交互
- **功能完整**: 涵盖测试、干预、训练、记录全流程
- **个性化**: AI驱动的个性化建议

### 📱 分享方式
- **局域网分享**: 其他设备可通过您的IP地址访问
- **截图分享**: 截取应用界面分享到社交媒体
- **功能演示**: 录制视频展示应用功能

### 🔄 持续使用
- **每日练习**: 使用科学工具箱进行日常训练
- **记录成长**: 在成长日记中记录每日反思
- **追踪进步**: 观察能量值和等级的变化

---

## 📞 技术支持

如果遇到任何问题：
1. 查看本文档的故障排除部分
2. 检查浏览器控制台的错误信息
3. 查看终端的运行日志
4. 重启应用和数据库

**🚀 现在就开始您的不完美主义修炼之旅吧！**