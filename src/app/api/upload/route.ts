import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

const UPLOAD_DIR = join(process.cwd(), 'public/uploads');

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'Файл не загружен' },
        { status: 400 }
      );
    }

    // Проверка типа файла
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Допускаются только изображения' },
        { status: 400 }
      );
    }

    // Проверка размера (макс 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Файл слишком большой (макс 5MB)' },
        { status: 400 }
      );
    }

    // Создать директорию если её нет
    try {
      await mkdir(UPLOAD_DIR, { recursive: true });
    } catch (err) {
      logger.error('Failed to create upload directory', err);
    }

    // Генерируем уникальное имя файла
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    const ext = file.name.split('.').pop();
    const filename = `${timestamp}-${random}.${ext}`;
    const filepath = join(UPLOAD_DIR, filename);

    // Конвертируем File в Buffer и сохраняем
    const bytes = await file.arrayBuffer();
    await writeFile(filepath, Buffer.from(bytes));

    const imageUrl = `/uploads/${filename}`;

    logger.info(`Image uploaded: ${filename}`, { size: file.size });

    return NextResponse.json({
      success: true,
      url: imageUrl,
      filename: filename,
    });
  } catch (err) {
    logger.error('Upload failed', err);
    return NextResponse.json(
      { error: 'Ошибка при загрузке файла' },
      { status: 500 }
    );
  }
}
