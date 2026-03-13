#!/bin/bash
# hr-system 工作流进度检查脚本

PROJECT_DIR="/home/jason/.openclaw/workspace/hr-system"
WORKFLOW_DIR="$PROJECT_DIR/workflow"
MEMORY_FILE="/home/jason/.openclaw/workspace/MEMORY.md"

# 读取当前任务状态
TASK_JSON=$(cat "$WORKFLOW_DIR/task.json")

# 统计任务数量
TOTAL=$(echo "$TASK_JSON" | grep -o '"id"' | wc -l)
COMPLETED=$(echo "$TASK_JSON" | grep -c '"status": "completed"')
IN_PROGRESS=$(echo "$TASK_JSON" | grep -c '"status": "in_progress"')

# 获取当前进行中的任务
CURRENT_TASK=$(echo "$TASK_JSON" | grep -A5 '"in_progress"' | grep '"name"' | cut -d'"' -f4)

# 格式化进度消息
PROGRESS="📊 HR系统开发进度汇报

✅ 已完成: $COMPLETED/$TOTAL
🔄 进行中: $IN_PROGRESS
⏳ 待处理: $((TOTAL - COMPLETED - IN_PROGRESS))

当前任务: $CURRENT_TASK"

# 检查是否全部完成
if [ $COMPLETED -eq $TOTAL ]; then
    PROGRESS="$PROGRESS

🎉 所有任务已完成！项目开发结束。"
else
    PROGRESS="$PROGRESS

等待领取新任务..."
fi

# 写入进度日志
echo "$(date '+%Y-%m-%d %H:%M') - $COMPLETED/$TOTAL 完成, 当前: $CURRENT_TASK" >> "$WORKFLOW_DIR/progress.txt"

# 输出结果
echo "$PROGRESS"
