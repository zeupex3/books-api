import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';

type ContactRow = {
  tatPlaceId: string;
  line?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
};

type ContactUpdateData = Partial<
  Record<'line' | 'instagram' | 'tiktok' | 'youtube', string | null>
>;

const cleanValue = (value: string | null | undefined): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('ต้องกำหนด DATABASE_URL');

  const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const jsonPath = path.join(dir, 'restaurants-contacts.json');
    const rows = JSON.parse(await readFile(jsonPath, 'utf-8')) as ContactRow[];

    let updated = 0;
    let notFound = 0;
    let skipped = 0;

    for (const row of rows) {
      const data: ContactUpdateData = {};

      // อัปเดตเฉพาะฟิลด์ที่ส่งมาใน JSON และตัดช่องว่างหัว-ท้าย (แก้ปัญหา TikTok/YouTube)
      if (row.line !== undefined) data.line = cleanValue(row.line);
      if (row.instagram !== undefined)
        data.instagram = cleanValue(row.instagram);
      if (row.tiktok !== undefined) data.tiktok = cleanValue(row.tiktok);
      if (row.youtube !== undefined) data.youtube = cleanValue(row.youtube);

      if (Object.keys(data).length === 0) {
        skipped++;
        continue;
      }

      const result = await prisma.restaurant.updateMany({
        where: { tatPlaceId: row.tatPlaceId },
        data,
      });

      if (result.count > 0) {
        updated += result.count;
      } else {
        notFound++;
        console.warn(`ไม่พบร้าน tatPlaceId=${row.tatPlaceId}`);
      }
    }

    console.log({ totalInJson: rows.length, updated, notFound, skipped });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
