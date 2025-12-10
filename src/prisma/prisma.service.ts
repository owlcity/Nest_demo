// src/prisma/prisma.service.ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaPg({
      connectionString:
        process.env.DATABASE_URL ??
        'postgresql://root:123456@localhost:5432/demo3',
    });
    super({
      adapter,
      log: ['query', 'info', 'warn', 'error'], // 开发时可以看到 SQL
    });
  }

  // 模块初始化时连接数据库
  async onModuleInit() {
    await this.$connect();
    console.log('Prisma 已连接到 PostgreSQL');
  }

  // 应用关闭时断开连接
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
