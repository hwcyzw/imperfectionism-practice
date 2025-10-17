#!/bin/bash

# 🚀 完美主义突破系统 - Vercel部署助手脚本
# 一键准备Vercel部署所需的所有配置

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

# Logo
echo -e "${PURPLE}"
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                🚀 Vercel部署助手                           ║"
echo "║                完美主义突破系统                              ║"
echo "║                一键准备部署配置                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# 日志函数
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

log_step() {
    echo -e "${PURPLE}🔧 $1${NC}"
}

# 生成安全的密钥
generate_secrets() {
    log_step "生成安全密钥..."
    
    # 生成NEXTAUTH_SECRET
    NEXTAUTH_SECRET=$(date +%s | sha256sum | base64 | head -c 32)
    
    log_success "安全密钥生成完成"
    echo "NEXTAUTH_SECRET: $NEXTAUTH_SECRET"
}

# 创建环境变量模板
create_env_template() {
    log_step "创建环境变量模板..."
    
    cat > .env.vercel << EOF
# 🚀 完美主义突破系统 - Vercel环境变量
# 请在Vercel项目设置中添加这些环境变量

# 数据库连接（从Vercel Postgres获取）
DATABASE_URL=postgresql://user:password@host:port/database

# NextAuth配置
NEXTAUTH_SECRET=your-super-secret-key-change-this-in-production
NEXTAUTH_URL=https://your-app-name.vercel.app

# AI功能（可选）
Z_AI_API_KEY=your-z-ai-api-key

# 生产环境
NODE_ENV=production
EOF
    
    log_success "环境变量模板已创建: .env.vercel"
}

# 显示下一步操作
show_next_steps() {
    echo ""
    echo -e "${CYAN}🎯 Vercel部署步骤：${NC}"
    echo ""
    echo -e "${YELLOW}1️⃣  推送代码到GitHub：${NC}"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/perfectionism-breakthrough.git"
    echo "   git push -u origin main"
    echo ""
    echo -e "${YELLOW}2️⃣  在Vercel创建项目：${NC}"
    echo "   访问: https://vercel.com"
    echo "   使用GitHub登录"
    echo "   导入您的仓库"
    echo ""
    echo -e "${YELLOW}3️⃣  配置环境变量：${NC}"
    echo "   在Vercel项目设置中添加环境变量"
    echo "   查看 .env.vercel 文件获取所需变量"
    echo ""
    echo -e "${YELLOW}4️⃣  添加数据库：${NC}"
    echo "   在Vercel中创建PostgreSQL数据库"
    echo "   复制DATABASE_URL到环境变量"
    echo ""
    echo -e "${YELLOW}5️⃣  部署应用：${NC}"
    echo "   点击Deploy按钮"
    echo "   等待部署完成"
    echo ""
    echo -e "${CYAN}📖 详细教程：${NC}"
    echo "   查看: VERCEL_STEP_BY_STEP.md"
    echo ""
    echo -e "${GREEN}🎉 准备工作完成！现在可以开始Vercel部署了！${NC}"
    echo ""
}

# 主函数
main() {
    local command=${1:-"prepare"}
    
    case $command in
        "prepare")
            log_info "开始准备Vercel部署配置..."
            generate_secrets
            create_env_template
            show_next_steps
            ;;
        "secrets")
            generate_secrets
            ;;
        "env")
            create_env_template
            ;;
        *)
            echo "用法: $0 [prepare|secrets|env]"
            echo ""
            echo "命令说明："
            echo "  prepare   - 完整准备部署配置（默认）"
            echo "  secrets   - 生成安全密钥"
            echo "  env       - 创建环境变量模板"
            exit 1
            ;;
    esac
}

# 运行主函数
main "$@"