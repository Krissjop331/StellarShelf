import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateComicProgressDto } from './dto/create-comic-progress.dto';
import { MediaType } from '@prisma/client';

@Injectable()
export class ComicProgressService {
  constructor(private prisma: PrismaService) {}

  async add(dto: CreateComicProgressDto) {
    const item = await this.prisma.libraryItem.findUnique({
      where: { id: dto.itemId },
    });
    if (!item) throw new NotFoundException('Item not found');
    if (item.type !== MediaType.COMIC)
      throw new BadRequestException('Progress allowed only for COMIC type');

    return this.prisma.comicProgress.create({ data: dto });
  }

  list(itemId: string) {
    return this.prisma.comicProgress.findMany({
      where: { itemId },
      orderBy: { at: 'desc' },
    });
  }
}
