import { z } from 'zod';

export const EQUIPMENT_CATEGORIES = [
  'camera',
  'laptop',
  'sensor',
  'projector',
] as const;
export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];

export const EQUIPMENT_STATUSES = ['available', 'borrowed', 'repair'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

// Schema หลักสำหรับฟิลด์ของอุปกรณ์ (รองรับ Zod v4)
const BaseEquipmentSchema = z.object({
  name: z
    .string({ error: 'กรุณาระบุชื่ออุปกรณ์' })
    .trim()
    .min(1, 'name ต้องมีความยาวอย่างน้อย 1 อักขระ')
    .max(120, 'name ต้องมีความยาวไม่เกิน 120 อักขระ'),
  category: z.enum(EQUIPMENT_CATEGORIES, {
    error: `category ต้องเป็นหนึ่งใน: ${EQUIPMENT_CATEGORIES.join(', ')}`,
  }),
  status: z.enum(EQUIPMENT_STATUSES, {
    error: `status ต้องเป็นหนึ่งใน: ${EQUIPMENT_STATUSES.join(', ')}`,
  }),
  pricePerDay: z
    .number({ error: 'pricePerDay ต้องเป็นตัวเลข' })
    .int('pricePerDay ต้องเป็นจำนวนเต็ม')
    .min(0, 'pricePerDay ต้องมีค่าตั้งแต่ 0 ขึ้นไป')
    .max(5000, 'pricePerDay ต้องมีค่าไม่เกิน 5,000'),
  year: z
    .number({ error: 'year ต้องเป็นตัวเลข' })
    .int('year ต้องเป็นจำนวนเต็ม')
    .min(2550, 'year ต้องมีค่าตั้งแต่ 2550 ขึ้นไป')
    .max(2569, 'year ต้องมีค่าไม่เกิน 2569'),
});

// 1. Schema สำหรับสร้างข้อมูล (POST) พร้อมกฎข้ามเขตข้อมูล (.refine)
export const CreateEquipmentSchema = BaseEquipmentSchema.refine(
  (data) => !(data.status === 'repair' && data.pricePerDay !== 0),
  {
    message: 'ค่า pricePerDay ต้องเป็น 0 เท่านั้น',
    path: ['pricePerDay'],
  },
);
export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;

// 2. Schema สำหรับแก้ไขข้อมูลบางส่วน (PATCH)
export const UpdateEquipmentSchema = BaseEquipmentSchema.partial().refine(
  (data) => {
    if (data.status === 'repair' && data.pricePerDay !== undefined) {
      return data.pricePerDay === 0;
    }
    return true;
  },
  {
    message: "หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น",
    path: ['pricePerDay'],
  },
);
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;

// 3. Schema สำหรับ Query String (GET /v1/equipments)
const emptyToUndefined = (val: unknown) => (val === '' ? undefined : val);

export const EquipmentQuerySchema = z.object({
  category: z.preprocess(
    emptyToUndefined,
    z
      .enum(EQUIPMENT_CATEGORIES, {
        error: `category ต้องเป็นหนึ่งใน: ${EQUIPMENT_CATEGORIES.join(', ')}`,
      })
      .optional(),
  ),
  page: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: 'page ต้องเป็นตัวเลข' })
      .int('page ต้องเป็นจำนวนเต็ม')
      .min(1, 'page ต้องมีค่าตั้งแต่ 1 ขึ้นไป')
      .default(1),
  ),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: 'limit ต้องเป็นตัวเลข' })
      .int('limit ต้องเป็นจำนวนเต็ม')
      .min(1, 'limit ต้องมีค่าตั้งแต่ 1 ขึ้นไป')
      .max(50, 'limit ต้องมีค่าไม่เกิน 50')
      .default(10),
  ),
});
export type EquipmentQueryDto = z.infer<typeof EquipmentQuerySchema>;
