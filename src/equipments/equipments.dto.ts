import { BadRequestException } from '@nestjs/common';

export const EQUIPMENT_TYPES = [
  'camera',
  'laptop',
  'sensor',
  'projector',
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const EQUIPMENT_STATUSES = ['available', 'borrowed', 'repair'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export interface CreateEquipmentDto {
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
}

export interface UpdateEquipmentDto {
  name?: string;
  type?: EquipmentType;
  status?: EquipmentStatus;
  pricePerDay?: number;
  year?: number;
}

export interface EquipmentQueryDto {
  type?: EquipmentType;
  status?: EquipmentStatus;
}

function parseBoundedInt(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number {
  if (value === undefined || value === null || value === '' || typeof value === 'boolean') {
    throw new BadRequestException(`${field} must be an integer between ${min} and ${max}`);
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new BadRequestException(`${field} must be an integer between ${min} and ${max}`);
  }
  return num;
}

export function validateCreateEquipment(body: unknown): CreateEquipmentDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Request body must be an object');
  }
  const data = body as Record<string, unknown>;

  if (typeof data.name !== 'string' || data.name.length < 1 || data.name.length > 120) {
    throw new BadRequestException('name must be a string with length between 1 and 120');
  }

  if (typeof data.type !== 'string' || !EQUIPMENT_TYPES.includes(data.type as EquipmentType)) {
    throw new BadRequestException(`type must be one of: ${EQUIPMENT_TYPES.join(', ')}`);
  }

  if (typeof data.status !== 'string' || !EQUIPMENT_STATUSES.includes(data.status as EquipmentStatus)) {
    throw new BadRequestException(`status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`);
  }

  const pricePerDay = parseBoundedInt(data.pricePerDay, 'pricePerDay', 0, 5000);
  const year = parseBoundedInt(data.year, 'year', 2550, 2569);

  return {
    name: data.name,
    type: data.type as EquipmentType,
    status: data.status as EquipmentStatus,
    pricePerDay,
    year,
  };
}

export function validateUpdateEquipment(body: unknown): UpdateEquipmentDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Request body must be an object');
  }
  const data = body as Record<string, unknown>;
  const result: UpdateEquipmentDto = {};

  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.length < 1 || data.name.length > 120) {
      throw new BadRequestException('name must be a string with length between 1 and 120');
    }
    result.name = data.name;
  }

  if (data.type !== undefined) {
    if (typeof data.type !== 'string' || !EQUIPMENT_TYPES.includes(data.type as EquipmentType)) {
      throw new BadRequestException(`type must be one of: ${EQUIPMENT_TYPES.join(', ')}`);
    }
    result.type = data.type as EquipmentType;
  }

  if (data.status !== undefined) {
    if (typeof data.status !== 'string' || !EQUIPMENT_STATUSES.includes(data.status as EquipmentStatus)) {
      throw new BadRequestException(`status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`);
    }
    result.status = data.status as EquipmentStatus;
  }

  if (data.pricePerDay !== undefined) {
    result.pricePerDay = parseBoundedInt(data.pricePerDay, 'pricePerDay', 0, 5000);
  }

  if (data.year !== undefined) {
    result.year = parseBoundedInt(data.year, 'year', 2550, 2569);
  }

  return result;
}

export function validateEquipmentQuery(query: unknown): EquipmentQueryDto {
  if (!query || typeof query !== 'object') {
    return {};
  }
  const data = query as Record<string, unknown>;
  const result: EquipmentQueryDto = {};

  if (data.type !== undefined && data.type !== '') {
    if (typeof data.type !== 'string' || !EQUIPMENT_TYPES.includes(data.type as EquipmentType)) {
      throw new BadRequestException(`type must be one of: ${EQUIPMENT_TYPES.join(', ')}`);
    }
    result.type = data.type as EquipmentType;
  }

  if (data.status !== undefined && data.status !== '') {
    if (typeof data.status !== 'string' || !EQUIPMENT_STATUSES.includes(data.status as EquipmentStatus)) {
      throw new BadRequestException(`status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`);
    }
    result.status = data.status as EquipmentStatus;
  }

  return result;
}