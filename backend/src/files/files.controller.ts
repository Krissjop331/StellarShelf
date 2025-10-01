import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'node:path';
import sharp from 'sharp';
import { v4 as uuid } from 'uuid';

@Controller('files')
export class FilesController {
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: 'uploads',
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname);
          cb(null, `${uuid()}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async upload(@UploadedFile() file: Express.Multer.File) {
    // Генерация webp превью (пример)
    const preview = file.path.replace(path.extname(file.path), '.webp');
    await sharp(file.path).resize(800).webp({ quality: 80 }).toFile(preview);

    return { url: `/${file.path}`, preview: `/${preview}` };
  }
}
