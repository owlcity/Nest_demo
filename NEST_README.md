### NestJS + Prisma 7.x + PostgreSQL 实现一个完整 Todo 系统

#### 最终效果

GET /todos → 支持分页、搜索、状态过滤
POST /todos → 创建任务
GET /todos/:id → 获取单个
PATCH /todos/:id → 更新
DELETE /todos/:id → 删除
Swagger 文档自动生成：http://localhost:3000/api

#### 第一步：创建项目 + 安装依赖

```
# 1. 创建项目
nest new todo-prisma-simple
cd todo-prisma-simple
# 选择 pnpm（推荐）

# 2. 安装 Prisma 和其他必要依赖
pnpm add @prisma/client class-validator class-transformer
pnpm add -D prisma
```

#### 第二步：启动 PostgreSQL（最简单方式）

```
可能遇到问题:
安装docker后,终端未找到docker命令
手动把 docker 加入 PATH（最常见解决方案）
echo 'export PATH="/Applications/Docker.app/Contents/Resources/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
docker --version

# 创建 docker-compose.yml（项目根目录）：
# 确保使用的是空格进行缩进
# 并安装adminer可以查看数据库
# 1. 安装 Docker Compose（如果还没有）
# 2. 创建 docker-compose.yml 文件
# 3. 启动容器
docker compose up -d



version: '3.8'
services:
  postgres:
    image: postgres:16
    container_name:
    restart: always
    environment:
      POSTGRES_USER: root
      POSTGRES_PASSWORD: 123456
      POSTGRES_DB: demo3
    ports:
      - '5432:5432'
    volumes:
      - pgdata:/var/lib/postgresql/data

  adminer: # <-- 确保这里有正确的缩进（与 postgres 对齐）
    image: adminer:latest
    restart: always
    ports:
      - '8080:8080'
    depends_on:
      - postgres

volumes:
  pgdata:

```

#### 第三步：初始化 Prisma

```
npx prisma init --datasource-provider postgresql

```

#### 第四步：配置 .env（复制粘贴）

```
配置.env
DATABASE_URL="postgresql://root(用户名):123456@localhost:5432/demo3(数据库名)?schema=public"
```

#### 第五步：编写 Prisma Schema（数据库模型）

```
// prisma/schema.prisma
// Looking for ways to speed up your queries, or scale easily with your serverless or edge functions?
// Try Prisma Accelerate: https://pris.ly/cli/accelerate-init

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

model Todo {
  id        Int      @id @default(autoincrement())
  title     String
  description String?
  completed Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

#### 第六步：同步数据库 + 生成客户端

```
# 1. 把模型同步到数据库（开发环境推荐）
npx prisma db push

# 2. 生成 Prisma Client（自动生成类型）
npx prisma generate
```

#### 第七步：创建 PrismaService（数据库连接）

```
nest g service prisma --no-spec

```

#### 第七、一步 添加 Prisma 适配器

```
prisma7 报错
Prisma v7 默认使用 Query Compiler，engineType 为 client ）。按照最新规范，构造 PrismaClient 时必须提供“驱动适配器（adapter）
添加:
import 'dotenv/config';

PrismaService

constructor() {
    const adapter = new PrismaPg({
        connectionString:
        process.env.DATABASE_URL ??
        'postgresql://root:123456@localhost:5432/todo_app',
    });
    super({
        adapter,
        log: ['query', 'info', 'warn', 'error'], // 开发时可以看到 SQL
    });
}

```

#### 第七、二步 修复 Prisma 适配器 报错

```
# 1. 把模型同步到数据库（开发环境推荐）--- 数据库已创建可以不执行，需要重新生成 Generated Prisma Client
npx prisma db push

# 2. 生成 Prisma Client（自动生成类型）
npx prisma generate
```

#### 第八步 如果修改 prisma 或者表结构有修改

```
# 方案 A：迁移（推荐，保留变更历史）
cd /Users/ext.zhangkai57/Develop/nest/demo3
npx prisma migrate dev --name init

# 方案 B：快速推送（开发期简化，不记录迁移历史）
npx prisma db push


npx prisma generate
pnpm run build
pnpm run start
```
