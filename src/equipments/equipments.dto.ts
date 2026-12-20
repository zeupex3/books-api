import { z } from 'zod';

const BaseEquipmentSchema = z.object({
  name: z
    .string({ error: 'กรุณาระบุชื่ออุปกรณ์' })
    .trim()
    .min(1, 'name ห้ามว่าง')
    .max(120, 'name ต้องมีความยาวไม่เกิน 120 อักขระ'),
  assetCode: z
    .string({ error: 'กรุณาระบุ assetCode' })
    .trim()
    .min(1, 'assetCode ห้ามว่าง')
    .max(20, 'assetCode ต้องมีความยาวไม่เกิน 20 อักขระ'),
  category: z
    .string({ error: 'กรุณาระบุ category' })
    .trim()
    .min(1, 'category ห้ามว่าง')
    .max(30, 'category ต้องมีความยาวไม่เกิน 30 อักขระ'),
  pricePerDay: z
    .number({ error: 'pricePerDay ต้องเป็นตัวเลข' })
    .min(0, 'pricePerDay ต้องไม่ติดลบ')
    .multipleOf(0.01, 'pricePerDay ต้องมีทศนิยมไม่เกิน 2 ตำแหน่ง'),
  stock: z
    .number({ error: 'stock ต้องเป็นตัวเลข' })
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ'),
});

export const CreateEquipmentSchema = BaseEquipmentSchema;
export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;

export const UpdateEquipmentSchema = BaseEquipmentSchema.partial();
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;

const emptyToUndefined = (val: unknown) => (val === '' ? undefined : val);

export const EquipmentQuerySchema = z.object({
  category: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(30, 'category ต้องมีความยาวไม่เกิน 30 อักขระ').optional(),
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
