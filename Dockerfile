FROM node:20-alpine

WORKDIR /app

# 安装依赖
COPY package*.json ./
RUN npm install

# 生成 Prisma Client
RUN npx prisma generate

# 构建应用
RUN npm run build

# 运行应用
EXPOSE 3000
CMD ["npm", "start"]
