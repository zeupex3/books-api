import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateEquipmentDto,
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  EquipmentStatus,
  EquipmentType,
  UpdateEquipmentDto,
  validateCreateEquipment,
  validateUpdateEquipment,
} from './equipments.dto.js';

export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
}

@Injectable()
export class EquipmentsService {
  private equipments: Equipment[] = [];
  private seq = 1;

  private assertValidType(type?: string): EquipmentType | undefined {
    if (type === undefined) return undefined;
    if (!EQUIPMENT_TYPES.includes(type as EquipmentType)) {
      throw new BadRequestException(
        `type ต้องเป็นหนึ่งใน: ${EQUIPMENT_TYPES.join(', ')}`,
      );
    }
    return type as EquipmentType;
  }

  private assertValidStatus(status?: string): EquipmentStatus | undefined {
    if (status === undefined) return undefined;
    if (!EQUIPMENT_STATUSES.includes(status as EquipmentStatus)) {
      throw new BadRequestException(
        `status ต้องเป็นหนึ่งใน: ${EQUIPMENT_STATUSES.join(', ')}`,
      );
    }
    return status as EquipmentStatus;
  }

  findAll(type?: string, status?: string): Equipment[] {
    const validType = this.assertValidType(type);
    const validStatus = this.assertValidStatus(status);

    return this.equipments.filter((item) => {
      if (validType && item.type !== validType) return false;
      if (validStatus && item.status !== validStatus) return false;
      return true;
    });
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
    const validDto = validateCreateEquipment(dto);
    const equipment: Equipment = {
      id: String(this.seq++),
      ...validDto,
    };
    this.equipments.push(equipment);
    return equipment;
  }

  update(id: string, dto: UpdateEquipmentDto): Equipment {
    const current = this.findOne(id);
    const validDto = validateUpdateEquipment(dto);
    const updated: Equipment = {
      ...current,
      ...validDto,
    };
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