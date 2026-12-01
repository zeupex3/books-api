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
  CreateEquipmentDto,
  EquipmentQueryDto,
  UpdateEquipmentDto,
} from './equipments.dto.js';
import { EquipmentsService } from './equipments.service.js';

@Controller('v1/equipments')
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get('search')
  search(@Query('q') q?: string) {
    return this.equipmentsService.search(q);
  }

  @Get()
  findAll(@Query() query: EquipmentQueryDto) {
    return this.equipmentsService.findAll(query.type, query.status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    return this.equipmentsService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEquipmentDto) {
    return this.equipmentsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.equipmentsService.remove(id);
  }
}