#!/bin/bash

# 🐳 完美主义突破系统 - Docker部署脚本
# 解决CloudStudio部署问题的完整Docker方案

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
echo "║                🚀 完美主义突破系统                          ║"
echo "║                Docker 容器化部署方案                        ║"
echo "║                解决CloudStudio部署问题                      ║"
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

# 检查Docker环境
check_docker() {
    log_step "检查Docker环境..."
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker未安装，请先安装Docker"
        echo "安装命令："
        echo "  Ubuntu/Debian: curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh"
        echo "  macOS: 下载Docker Desktop"
        echo "  Windows: 下载Docker Desktop"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose未安装，请先安装Docker Compose"
        exit 1
    fi
    
    # 检查Docker服务状态
    if ! docker info &> /dev/null; then
        log_error "Docker服务未运行，请启动Docker服务"
        exit 1
    fi
    
    log_success "Docker环境检查通过"
}

# 准备配置文件
prepare_config() {
    log_step "准备Docker配置文件..."
    
    # 创建环境变量文件
    if [ ! -f ".env.docker" ]; then
        cat > .env.docker << EOF
# 数据库配置
POSTGRES_DB=perfectionism_db
POSTGRES_USER=perfectionism
POSTGRES_PASSWORD=password

# 应用配置
NODE_ENV=production
DATABASE_URL=postgresql://perfectionism:password@db:5432/perfectionism_db
NEXTAUTH_SECRET=your-super-secret-key-change-this-in-production-$(date +%s)
NEXTAUTH_URL=http://localhost:3000
Z_AI_API_KEY=your-z-ai-api-key

# 端口配置
PORT=3000
HOSTNAME=0.0.0.0
EOF
        log_success "创建 .env.docker 配置文件"
    else
        log_info ".env.docker 文件已存在"
    fi
    
    # 创建数据库初始化脚本
    if [ ! -f "init.sql" ]; then
        cat > init.sql << EOF
-- 创建数据库扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 设置时区
SET timezone = 'UTC';

-- 创建索引优化查询性能
-- 这些索引会在Prisma迁移时自动创建
EOF
        log_success "创建 init.sql 数据库初始化脚本"
    fi
    
    # 创建日志目录
    mkdir -p logs
    log_success "创建日志目录"
}

# 构建Docker镜像
build_images() {
    log_step "构建Docker镜像..."
    
    # 使用优化的Dockerfile
    if [ -f "Dockerfile.optimized" ]; then
        cp Dockerfile.optimized Dockerfile
        log_info "使用优化的Dockerfile"
    fi
    
    # 使用优化的docker-compose
    if [ -f "docker-compose.optimized.yml" ]; then
        cp docker-compose.optimized.yml docker-compose.yml
        log_info "使用优化的docker-compose配置"
    fi
    
    # 构建镜像
    docker-compose build --no-cache
    log_success "Docker镜像构建完成"
}

# 启动服务
start_services() {
    log_step "启动Docker服务..."
    
    # 加载环境变量
    if [ -f ".env.docker" ]; then
        export $(cat .env.docker | grep -v '^#' | xargs)
    fi
    
    # 启动服务
    docker-compose up -d
    
    log_success "Docker服务启动完成"
}

# 等待服务就绪
wait_for_services() {
    log_step "等待服务就绪..."
    
    # 等待数据库启动
    log_info "等待数据库启动..."
    for i in {1..30}; do
        if docker-compose exec -T db pg_isready -U perfectionism -d perfectionism_db &> /dev/null; then
            log_success "数据库启动完成"
            break
        fi
        if [ $i -eq 30 ]; then
            log_error "数据库启动超时"
            exit 1
        fi
        sleep 2
    done
    
    # 等待应用启动
    log_info "等待应用启动..."
    for i in {1..60}; do
        if curl -f http://localhost:3000/api/health &> /dev/null; then
            log_success "应用启动完成"
            break
        fi
        if [ $i -eq 60 ]; then
            log_error "应用启动超时"
            docker-compose logs app
            exit 1
        fi
        sleep 2
    done
}

# 初始化数据库
init_database() {
    log_step "初始化数据库..."
    
    # 运行数据库迁移
    docker-compose exec -T app npx prisma db push || {
        log_warning "数据库迁移失败，尝试手动初始化..."
        docker-compose exec -T app npx prisma generate
        docker-compose exec -T app npx prisma db push --force-reset
    }
    
    # 初始化种子数据
    docker-compose exec -T app curl -X POST http://localhost:3000/api/seed || {
        log_warning "种子数据初始化失败，请手动访问 /api/seed"
    }
    
    log_success "数据库初始化完成"
}

# 显示服务状态
show_status() {
    log_step "服务状态："
    echo ""
    docker-compose ps
    echo ""
    
    log_success "🎉 部署完成！"
    echo ""
    echo -e "${CYAN}📱 访问地址：${NC}"
    echo -e "  主应用: ${GREEN}http://localhost:3000${NC}"
    echo -e "  数据库: ${GREEN}localhost:5432${NC}"
    echo -e "  Redis: ${GREEN}localhost:6379${NC}"
    echo -e "  Nginx: ${GREEN}http://localhost:80${NC}"
    echo ""
    echo -e "${CYAN}🔧 管理命令：${NC}"
    echo -e "  查看日志: ${YELLOW}docker-compose logs -f${NC}"
    echo -e "  停止服务: ${YELLOW}docker-compose down${NC}"
    echo -e "  重启服务: ${YELLOW}docker-compose restart${NC}"
    echo -e "  进入容器: ${YELLOW}docker-compose exec app sh${NC}"
    echo ""
    echo -e "${CYAN}📊 监控命令：${NC}"
    echo -e "  资源使用: ${YELLOW}docker stats${NC}"
    echo -e "  健康检查: ${YELLOW}curl http://localhost:3000/api/health${NC}"
    echo ""
}

# 清理函数
cleanup() {
    if [ $? -ne 0 ]; then
        log_error "部署失败，正在清理..."
        docker-compose down 2>/dev/null || true
    fi
}

# 主函数
main() {
    local command=${1:-"deploy"}
    
    case $command in
        "deploy")
            trap cleanup EXIT
            check_docker
            prepare_config
            build_images
            start_services
            wait_for_services
            init_database
            show_status
            ;;
        "stop")
            log_step "停止所有服务..."
            docker-compose down
            log_success "服务已停止"
            ;;
        "restart")
            log_step "重启服务..."
            docker-compose restart
            log_success "服务已重启"
            ;;
        "logs")
            docker-compose logs -f
            ;;
        "status")
            docker-compose ps
            ;;
        "clean")
            log_step "清理所有容器和镜像..."
            docker-compose down -v --rmi all
            docker system prune -f
            log_success "清理完成"
            ;;
        *)
            echo "用法: $0 [deploy|stop|restart|logs|status|clean]"
            echo ""
            echo "命令说明："
            echo "  deploy  - 完整部署（默认）"
            echo "  stop    - 停止所有服务"
            echo "  restart - 重启服务"
            echo "  logs    - 查看日志"
            echo "  status  - 查看状态"
            echo "  clean   - 清理所有资源"
            exit 1
            ;;
    esac
}

# 运行主函数
main "$@"