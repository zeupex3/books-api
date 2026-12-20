import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateEquipmentDto,
  EquipmentQueryDto,
  UpdateEquipmentDto,
} from './equipments.dto.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: EquipmentQueryDto) {
    const { category, page, limit } = query;
    const where: Prisma.EquipmentWhereInput = category ? { category } : {};

    const [total, items] = await this.prisma.$transaction([
      this.prisma.equipment.count({ where }),
      this.prisma.equipment.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async search(q?: string) {
    const keyword = (q ?? '').trim();
    return this.prisma.equipment.findMany({
      where: keyword
        ? { name: { contains: keyword, mode: 'insensitive' } }
        : {},
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const found = await this.prisma.equipment.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException(`ไม่พบอุปกรณ์ id: ${id}`);
    }
    return found;
  }

  async create(dto: CreateEquipmentDto) {
    try {
      return await this.prisma.equipment.create({ data: dto });
    } catch (e) {
      this.handleUniqueError(e, dto.assetCode);
      throw e;
    }
  }

  async update(id: number, dto: UpdateEquipmentDto) {
    try {
      return await this.prisma.equipment.update({
        where: { id },
        data: dto,
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(`ไม่พบอุปกรณ์ id: ${id}`);
      }
      this.handleUniqueError(e, dto.assetCode);
      throw e;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.equipment.delete({ where: { id } });
    return { deleted: true, id };
  }

  async borrow(id: number) {
    const { count } = await this.prisma.equipment.updateMany({
      where: { id, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });

    if (count === 0) {
      const equipment = await this.findOne(id);
      throw new BadRequestException({
        message: 'ไม่สามารถยืมอุปกรณ์ได้',
        errors: [
          {
            field: 'stock',
            message: `อุปกรณ์ "${equipment.name}" มี stock เป็น 0 จึงไม่สามารถยืมได้`,
          },
        ],
      });
    }

    return this.findOne(id);
  }

  private handleUniqueError(e: unknown, assetCode?: string): void {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      throw new ConflictException({
        message: 'ข้อมูลซ้ำ',
        errors: [
          {
            field: 'assetCode',
            message: `assetCode "${assetCode ?? ''}" ถูกใช้งานแล้ว`,
          },
        ],
      });
    }
  }
}
