import { BadRequestException } from '@nestjs/common';

export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;
export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export interface CreateMenuDto {
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}

export interface UpdateMenuDto {
  name?: string;
  shop?: string;
  category?: MenuCategory;
  price?: number;
  spicyLevel?: number;
}

export interface MenuQueryDto {
  shop?: string;
  maxPrice?: string;
}

function parseBoundedInt(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    typeof value === 'boolean'
  ) {
    throw new BadRequestException(
      `${field} ต้องเป็นจำนวนเต็มตั้งแต่ ${min} ถึง ${max}`,
    );
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new BadRequestException(
      `${field} ต้องเป็นจำนวนเต็มตั้งแต่ ${min} ถึง ${max}`,
    );
  }
  return num;
}

export function validateCreateMenu(body: unknown): CreateMenuDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Request body must be an object');
  }
  const data = body as Record<string, unknown>;

  if (
    typeof data.name !== 'string' ||
    data.name.length < 1 ||
    data.name.length > 120
  ) {
    throw new BadRequestException(
      'name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ',
    );
  }

  if (
    typeof data.shop !== 'string' ||
    data.shop.length < 1 ||
    data.shop.length > 60
  ) {
    throw new BadRequestException(
      'shop ต้องเป็นข้อความความยาว 1 ถึง 60 อักขระ',
    );
  }

  if (
    typeof data.category !== 'string' ||
    !MENU_CATEGORIES.includes(data.category as MenuCategory)
  ) {
    throw new BadRequestException(
      `category ต้องเป็นหนึ่งใน: ${MENU_CATEGORIES.join(', ')}`,
    );
  }

  const price = parseBoundedInt(data.price, 'price', 10, 500);
  const spicyLevel = parseBoundedInt(data.spicyLevel, 'spicyLevel', 0, 5);

  return {
    name: data.name,
    shop: data.shop,
    category: data.category as MenuCategory,
    price,
    spicyLevel,
  };
}

export function validateUpdateMenu(body: unknown): UpdateMenuDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Request body must be an object');
  }
  const data = body as Record<string, unknown>;
  const result: UpdateMenuDto = {};

  if (data.name !== undefined) {
    if (
      typeof data.name !== 'string' ||
      data.name.length < 1 ||
      data.name.length > 120
    ) {
      throw new BadRequestException(
        'name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ',
      );
    }
    result.name = data.name;
  }

  if (data.shop !== undefined) {
    if (
      typeof data.shop !== 'string' ||
      data.shop.length < 1 ||
      data.shop.length > 60
    ) {
      throw new BadRequestException(
        'shop ต้องเป็นข้อความความยาว 1 ถึง 60 อักขระ',
      );
    }
    result.shop = data.shop;
  }

  if (data.category !== undefined) {
    if (
      typeof data.category !== 'string' ||
      !MENU_CATEGORIES.includes(data.category as MenuCategory)
    ) {
      throw new BadRequestException(
        `category ต้องเป็นหนึ่งใน: ${MENU_CATEGORIES.join(', ')}`,
      );
    }
    result.category = data.category as MenuCategory;
  }

  if (data.price !== undefined) {
    result.price = parseBoundedInt(data.price, 'price', 10, 500);
  }

  if (data.spicyLevel !== undefined) {
    result.spicyLevel = parseBoundedInt(data.spicyLevel, 'spicyLevel', 0, 5);
  }

  return result;
}