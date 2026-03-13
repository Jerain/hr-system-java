# Cloud - 开发规范提示词

## 项目概述
HR系统是一套人力资源管理系统，包含员工管理、考勤管理、薪酬管理、招聘管理、培训管理等功能模块。

## 技术栈
- 前端: Next.js 16 + React + TailwindCSS
- 后端: Next.js API Routes
- 数据库: SQLite (Prisma ORM)

## 工作流六步

### 1. 初始化环境
```bash
cd /home/jason/.openclaw/workspace/hr-system
npm run dev
# 确认 http://localhost:3000 可访问
```

### 2. 领取任务
- 查看 task.json 中的待办任务
- 选择优先级高的任务开始
- 更新任务状态为 "in_progress"

### 3. 编码
- 遵循 Next.js 16 App Router 规范
- API 放在 src/app/api/ 目录
- 页面组件放在 src/app/ 目录
- 使用 Prisma 操作数据库

### 4. 测试
- 启动开发服务器测试
- 使用 Playwright 进行自动化测试
- 检查 API 接口是否正常

### 5. 更新日志
- 记录 progress.txt
- 格式: 时间 - 步骤 - 内容

### 6. 提交代码
```bash
cd /home/jason/.openclaw/workspace/hr-system
git add .
git commit -m "描述本次修改"
git push
```

## 开发规范

### 代码规范
- 使用 TypeScript
- 组件使用 functional component + hooks
- 样式使用 TailwindCSS
- API 遵循 RESTful 规范

### 文件命名
- 组件: PascalCase (EmployeeList.tsx)
- 工具: camelCase (formatDate.ts)
- 常量: UPPER_SNAKE_CASE

### Git 提交规范
- feat: 新功能
- fix: 修复
- docs: 文档
- test: 测试
- chore: 维护
