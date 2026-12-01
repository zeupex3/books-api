import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type {
  CreateMenuDto,
  MenuQueryDto,
  UpdateMenuDto,
} from './menus.dto.js';
import { MenusService } from './menus.service.js';

@Controller('v1/menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get('search')
  search(@Query('q') q?: string) {
    return this.menusService.search(q);
  }

  @Get()
  findAll(@Query() query: MenuQueryDto) {
    return this.menusService.findAll(query.shop, query.maxPrice);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    return this.menusService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMenuDto) {
    return this.menusService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menusService.remove(id);
  }
}