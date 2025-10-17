# 🚀 不完美主义修炼系统 - 快速部署指南

## 📝 最简单的部署方式（3步完成）

### 方式一：使用 Vercel CLI（推荐）

#### 第1步：登录 Vercel
在命令行中运行：
```bash
vercel login
```
会自动打开浏览器，选择登录方式（GitHub/GitLab/Email）

#### 第2步：一键部署
```bash
vercel
```
按照提示：
- Set up and deploy? **Y**
- Which scope? 选择你的账号
- Link to existing project? **N**
- What's your project's name? `imperfectionism-practice` (回车)
- In which directory is your code located? `./` (回车)
- Want to modify settings? **N**

等待2-3分钟，部署完成！

#### 第3步：添加数据库
1. 打开 https://vercel.com/dashboard
2. 进入你的项目
3. 点击 "Storage" → "Create Database" → "Postgres"
4. 创建后会自动设置 DATABASE_URL
5. 点击 "Redeploy" 重新部署

### 方式二：使用 Vercel 网页界面（无需命令行）

#### 第1步：推送代码到 GitHub
```bash
# 创建 GitHub 仓库后运行
git add .
git commit -m "feat: 不完美主义修炼系统"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

#### 第2步：在 Vercel 导入
1. 访问 https://vercel.com
2. 点击 "New Project"
3. 从 GitHub 导入你的仓库
4. 点击 "Deploy"

#### 第3步：配置数据库
1. 项目页面点击 "Storage"
2. "Create Database" → "Postgres"
3. 等待自动重新部署

## ✅ 部署成功后

访问你的应用：`https://你的项目名.vercel.app`

初始化数据：访问 `https://你的项目名.vercel.app/api/seed`

## 🎉 完成！

你的应用已经在线上运行了！

---

## 💡 提示

- **免费额度**: Vercel 提供每月免费额度，个人项目完全够用
- **自动部署**: 每次推送代码到 GitHub，Vercel 会自动重新部署
- **自定义域名**: 可以在 Vercel 项目设置中添加自己的域名
- **环境变量**: 在 Vercel 项目设置的 "Environment Variables" 中管理

## 📞 需要帮助？

查看完整部署文档：`VERCEL_DEPLOY_GUIDE.md`
