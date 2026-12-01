import { BadRequestException } from '@nestjs/common';

export const BOOKING_ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;
export type BookingRoom = (typeof BOOKING_ROOMS)[number];

export interface CreateBookingDto {
  room: BookingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}

export interface UpdateBookingDto {
  room?: BookingRoom;
  bookedBy?: string;
  date?: string;
  startHour?: number;
  hours?: number;
}

export interface BookingQueryDto {
  room?: string;
  date?: string;
}

export function validateDateFormat(value: unknown, field = 'date'): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new BadRequestException(`${field} ต้องอยู่ในรูปแบบ YYYY-MM-DD`);
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() + 1 !== month ||
    parsed.getUTCDate() !== day
  ) {
    throw new BadRequestException(`${field} ต้องเป็นวันที่ที่ถูกต้องในรูปแบบ YYYY-MM-DD`);
  }
  return value;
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

export function validateCreateBooking(body: unknown): CreateBookingDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Request body must be an object');
  }
  const data = body as Record<string, unknown>;

  if (
    typeof data.room !== 'string' ||
    !BOOKING_ROOMS.includes(data.room as BookingRoom)
  ) {
    throw new BadRequestException(
      `room ต้องเป็นหนึ่งใน: ${BOOKING_ROOMS.join(', ')}`,
    );
  }

  if (
    typeof data.bookedBy !== 'string' ||
    data.bookedBy.length < 1 ||
    data.bookedBy.length > 80
  ) {
    throw new BadRequestException(
      'bookedBy ต้องเป็นข้อความความยาว 1 ถึง 80 อักขระ',
    );
  }

  const date = validateDateFormat(data.date, 'date');
  const startHour = parseBoundedInt(data.startHour, 'startHour', 8, 18);
  const hours = parseBoundedInt(data.hours, 'hours', 1, 4);

  return {
    room: data.room as BookingRoom,
    bookedBy: data.bookedBy,
    date,
    startHour,
    hours,
  };
}

export function validateUpdateBooking(body: unknown): UpdateBookingDto {
  if (!body || typeof body !== 'object') {
    throw new BadRequestException('Request body must be an object');
  }
  const data = body as Record<string, unknown>;
  const result: UpdateBookingDto = {};

  if (data.room !== undefined) {
    if (
      typeof data.room !== 'string' ||
      !BOOKING_ROOMS.includes(data.room as BookingRoom)
    ) {
      throw new BadRequestException(
        `room ต้องเป็นหนึ่งใน: ${BOOKING_ROOMS.join(', ')}`,
      );
    }
    result.room = data.room as BookingRoom;
  }

  if (data.bookedBy !== undefined) {
    if (
      typeof data.bookedBy !== 'string' ||
      data.bookedBy.length < 1 ||
      data.bookedBy.length > 80
    ) {
      throw new BadRequestException(
        'bookedBy ต้องเป็นข้อความความยาว 1 ถึง 80 อักขระ',
      );
    }
    result.bookedBy = data.bookedBy;
  }

  if (data.date !== undefined) {
    result.date = validateDateFormat(data.date, 'date');
  }

  if (data.startHour !== undefined) {
    result.startHour = parseBoundedInt(data.startHour, 'startHour', 8, 18);
  }

  if (data.hours !== undefined) {
    result.hours = parseBoundedInt(data.hours, 'hours', 1, 4);
  }

  return result;
}