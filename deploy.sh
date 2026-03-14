#!/bin/bash
# HR System 部署脚本

cd "$(dirname "$0")"

echo "=== HR System 部署脚本 ==="

# 1. 安装依赖
echo "[1/4] 安装依赖..."
npm install

# 2. 生成 Prisma 客户端
echo "[2/4] 生成 Prisma 客户端..."
npx prisma generate

# 3. 构建生产版本
echo "[3/4] 构建生产版本..."
npm run build

# 4. 复制数据库（如需要）
if [ ! -f "prisma/prod.db" ]; then
    echo "[4/4] 复制数据库到生产环境..."
    cp prisma/dev.db prisma/prod.db 2>/dev/null || echo "跳过数据库复制"
fi

echo "=== 部署准备完成 ==="
echo "运行 'npm run start' 启动生产服务器"
echo "或使用 'nohup npm run start &' 后台运行"
