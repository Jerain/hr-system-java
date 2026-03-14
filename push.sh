#!/bin/bash
# hr-system 推送到 GitHub
cd "$(dirname "$0")"
echo "开始推送..."
git remote remove origin 2>/dev/null
git remote add origin https://github.com/Jerain/hr-system.git
git push -u origin master
echo "完成！"
