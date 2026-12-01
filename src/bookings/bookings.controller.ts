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
  BookingQueryDto,
  CreateBookingDto,
  UpdateBookingDto,
} from './bookings.dto.ts';
import { BookingsService } from './bookings.service.js';

@Controller('v1/bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('search')
  search(@Query('q') q?: string) {
    return this.bookingsService.search(q);
  }

  @Get()
  findAll(@Query() query: BookingQueryDto) {
    return this.bookingsService.findAll(query.room, query.date);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateBookingDto) {
    return this.bookingsService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBookingDto) {
    return this.bookingsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bookingsService.remove(id);
  }
}