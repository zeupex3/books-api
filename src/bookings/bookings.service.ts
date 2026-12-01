import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BOOKING_ROOMS,
  BookingRoom,
  CreateBookingDto,
  UpdateBookingDto,
  validateCreateBooking,
  validateDateFormat,
  validateUpdateBooking,
} from './bookings.dto.js';

export interface Booking {
  id: string;
  room: BookingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}

@Injectable()
export class BookingsService {
  private bookings: Booking[] = [];
  private seq = 1;

  private assertValidRoom(room?: string): BookingRoom | undefined {
    if (room === undefined) return undefined;
    if (!BOOKING_ROOMS.includes(room as BookingRoom)) {
      throw new BadRequestException(
        `room ต้องเป็นหนึ่งใน: ${BOOKING_ROOMS.join(', ')}`,
      );
    }
    return room as BookingRoom;
  }

  findAll(room?: string, date?: string): Booking[] {
    const validRoom = this.assertValidRoom(room);
    const validDate = date !== undefined ? validateDateFormat(date, 'date') : undefined;

    return this.bookings.filter((item) => {
      if (validRoom && item.room !== validRoom) return false;
      if (validDate && item.date !== validDate) return false;
      return true;
    });
  }

  search(q?: string): Booking[] {
    const keyword = (q ?? '').trim().toLowerCase();
    if (!keyword) {
      return [...this.bookings];
    }
    return this.bookings.filter((item) =>
      item.bookedBy.toLowerCase().includes(keyword),
    );
  }

  findOne(id: string): Booking {
    const found = this.bookings.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`ไม่พบข้อมูลการจอง id: ${id}`);
    }
    return found;
  }

  create(dto: CreateBookingDto): Booking {
    const validDto = validateCreateBooking(dto);
    const booking: Booking = {
      id: String(this.seq++),
      ...validDto,
    };
    this.bookings.push(booking);
    return booking;
  }

  update(id: string, dto: UpdateBookingDto): Booking {
    const current = this.findOne(id);
    const validDto = validateUpdateBooking(dto);
    const updated: Booking = {
      ...current,
      ...validDto,
    };
    this.bookings = this.bookings.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }

  remove(id: string): { deleted: boolean; id: string } {
    this.findOne(id);
    this.bookings = this.bookings.filter((item) => item.id !== id);
    return { deleted: true, id };
  }
}