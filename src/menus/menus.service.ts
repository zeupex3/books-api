import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CreateMenuDto,
  MenuCategory,
  UpdateMenuDto,
  validateCreateMenu,
  validateUpdateMenu,
} from './menus.dto.js';

export interface Menu {
  id: string;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
}

@Injectable()
export class MenusService {
  private menus: Menu[] = [];
  private seq = 1;

  private parseMaxPrice(maxPrice?: string): number | undefined {
    if (maxPrice === undefined) return undefined;
    const trimmed = maxPrice.trim();
    if (trimmed === '') {
      throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 0) {
      throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
    }
    return parsed;
  }

  findAll(shop?: string, maxPrice?: string): Menu[] {
    const validMaxPrice = this.parseMaxPrice(maxPrice);
    const shopKeyword = shop?.trim().toLowerCase();

    return this.menus.filter((item) => {
      if (shopKeyword && item.shop.toLowerCase() !== shopKeyword) {
        return false;
      }
      if (validMaxPrice !== undefined && item.price > validMaxPrice) {
        return false;
      }
      return true;
    });
  }

  search(q?: string): Menu[] {
    const keyword = (q ?? '').trim().toLowerCase();
    if (!keyword) {
      return [...this.menus];
    }
    return this.menus.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.shop.toLowerCase().includes(keyword),
    );
  }

  findOne(id: string): Menu {
    const found = this.menus.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบเมนู id: ${id}`);
    }
    return found;
  }

  create(dto: CreateMenuDto): Menu {
    const validDto = validateCreateMenu(dto);
    const menu: Menu = {
      id: String(this.seq++),
      ...validDto,
    };
    this.menus.push(menu);
    return menu;
  }

  update(id: string, dto: UpdateMenuDto): Menu {
    const current = this.findOne(id);
    const validDto = validateUpdateMenu(dto);
    const updated: Menu = {
      ...current,
      ...validDto,
    };
    this.menus = this.menus.map((item) => (item.id === id ? updated : item));
    return updated;
  }

  remove(id: string): { deleted: boolean; id: string } {
    this.findOne(id);
    this.menus = this.menus.filter((item) => item.id !== id);
    return { deleted: true, id };
  }
}