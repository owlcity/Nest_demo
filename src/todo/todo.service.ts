// src/todos/todos.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Injectable()
export class TodoService {
  constructor(private prisma: PrismaService) {}

  // 创建
  create(createTodoDto: CreateTodoDto) {
    return this.prisma.todo.create({
      data: createTodoDto,
    });
  }

  // 查询所有（支持分页 + 搜索 + 状态过滤）
  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    completed?: boolean;
  }) {
    const { page = 1, limit = 10, search, completed } = params;
    const skip = (page - 1) * limit;

    // 构建查询条件
    const where: any = {};
    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive', // 不区分大小写
      };
    }
    if (completed !== undefined) {
      where.completed = completed;
    }

    // 并行查询数据和总数
    const [todos, total] = await Promise.all([
      this.prisma.todo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.todo.count({ where }),
    ]);

    return {
      data: todos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // 查询单个
  async findOne(id: number) {
    const todo = await this.prisma.todo.findUnique({
      where: { id },
    });

    if (!todo) {
      throw new NotFoundException(`Todo #${id} 不存在`);
    }

    return todo;
  }

  // 更新
  async update(id: number, updateTodoDto: UpdateTodoDto) {
    await this.findOne(id); // 验证是否存在

    return this.prisma.todo.update({
      where: { id },
      data: updateTodoDto,
    });
  }

  // 删除
  async remove(id: number) {
    await this.findOne(id); // 验证是否存在

    await this.prisma.todo.delete({
      where: { id },
    });

    return { message: `Todo #${id} 已删除` };
  }
}
