import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { INITIAL_EQUIPMENTS } from './equipments.data.js';
import {
  CreateEquipmentDto,
  EquipmentCategory,
  EquipmentQueryDto,
  EquipmentStatus,
  UpdateEquipmentDto,
} from './equipments.dto.js';

export interface Equipment {
  id: string;
  name: string;
  category: EquipmentCategory;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
}

export interface PaginatedEquipments {
  items: Equipment[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class EquipmentsService {
  private equipments: Equipment[] = [...INITIAL_EQUIPMENTS];
  private seq = INITIAL_EQUIPMENTS.length + 1;

  findAll(query: EquipmentQueryDto): PaginatedEquipments {
    const { category, page, limit } = query;

    const filtered = category
      ? this.equipments.filter((item) => item.category === category)
      : this.equipments;

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  search(q?: string): Equipment[] {
    const keyword = (q ?? '').trim().toLowerCase();
    if (!keyword) {
      return [...this.equipments];
    }
    return this.equipments.filter((item) =>
      item.name.toLowerCase().includes(keyword),
    );
  }

  findOne(id: string): Equipment {
    const found = this.equipments.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบอุปกรณ์ id: ${id}`);
    }
    return found;
  }

  create(dto: CreateEquipmentDto): Equipment {
    const equipment: Equipment = {
      id: String(this.seq++),
      ...dto,
    };
    this.equipments.push(equipment);
    return equipment;
  }

  update(id: string, dto: UpdateEquipmentDto): Equipment {
    const current = this.findOne(id);
    const updated: Equipment = {
      ...current,
      ...dto,
    };

    if (updated.status === 'repair' && updated.pricePerDay !== 0) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: [
          {
            field: 'pricePerDay',
            message: 'ค่า pricePerDay ต้องเป็น 0 เท่านั้น',
          },
        ],
      });
    }

    this.equipments = this.equipments.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }

  remove(id: string): { deleted: boolean; id: string } {
    this.findOne(id);
    this.equipments = this.equipments.filter((item) => item.id !== id);
    return { deleted: true, id };
  }
}
