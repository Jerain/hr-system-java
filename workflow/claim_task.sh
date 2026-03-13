#!/bin/bash
# HR系统工作流自动执行脚本

PROJECT_DIR="/home/jason/.openclaw/workspace/hr-system"
WORKFLOW_DIR="$PROJECT_DIR/workflow"
TASK_FILE="$WORKFLOW_DIR/task.json"

# 检查是否有待领取的任务
PENDING_TASK=$(grep -A3 '"status": "pending"' "$TASK_FILE" | grep '"id"' | head -1 | cut -d'"' -f4)

if [ -n "$PENDING_TASK" ]; then
    # 领取任务 - 将第一个pending改为in_progress
    sed -i '0s/"status": "pending"/"status": "in_progress"/' "$TASK_FILE"
    
    # 获取任务名称
    TASK_NAME=$(grep -A3 "\"id\": \"$PENDING_TASK\"" "$TASK_FILE" | grep '"name"' | cut -d'"' -f4)
    
    echo "🎯 已领取任务: $PENDING_TASK - $TASK_NAME"
    echo "🔧 准备开始编码..."
    
    # 这里可以添加自动编码逻辑
    # 暂时只记录领取状态
    
    echo "$(date '+%Y-%m-%d %H:%M') - 领取任务: $PENDING_TASK - $TASK_NAME" >> "$WORKFLOW_DIR/progress.txt"
else
    echo "✅ 没有待领取的任务"
fi
