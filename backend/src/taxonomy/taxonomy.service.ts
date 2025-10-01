import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTermDto } from './dto/create-term.dto';
import { UpdateTermDto } from './dto/update-term.dto';
import { TermType } from '@prisma/client';
import { slugify } from '../common/slug.util';

@Injectable()
export class TaxonomyService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTermDto) {
    let slug = dto.slug?.trim();
    if (!slug) slug = slugify(dto.name);

    if (dto.parentId) {
      // Разрешаем parent только для CATEGORY
      if (dto.type !== TermType.CATEGORY) {
        throw new BadRequestException('Only CATEGORY can have a parentId');
      }
      const parent = await this.prisma.taxonomyTerm.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) throw new NotFoundException('Parent term not found');
      if (parent.type !== TermType.CATEGORY) {
        throw new BadRequestException('Parent must be CATEGORY');
      }
    }

    try {
      return await this.prisma.taxonomyTerm.create({
        data: {
          type: dto.type,
          name: dto.name,
          slug,
          media: dto.media ?? [],
          parentId: dto.parentId ?? null,
        },
      });
    } catch (e: any) {
      if (e.code === 'P2002') {
        throw new BadRequestException(
          'Term with this type+slug already exists',
        );
      }
      throw e;
    }
  }

  async list(params: { type?: TermType; q?: string; parentId?: string }) {
    const where: any = {};
    if (params.type) where.type = params.type;
    if (params.parentId) where.parentId = params.parentId;
    if (params.q) where.name = { contains: params.q, mode: 'insensitive' };

    return this.prisma.taxonomyTerm.findMany({
      where,
      orderBy: [{ type: 'asc' }, { name: 'asc' }],
    });
  }

  async get(id: string) {
    const term = await this.prisma.taxonomyTerm.findUnique({ where: { id } });
    if (!term) throw new NotFoundException('Term not found');
    return term;
  }

  async update(id: string, dto: UpdateTermDto) {
    await this.ensure(id);
    let slug = dto.slug?.trim();
    if (!slug && dto.name) slug = slugify(dto.name);

    if (dto.parentId) {
      if (dto.type && dto.type !== TermType.CATEGORY) {
        throw new BadRequestException('Only CATEGORY can have a parentId');
      }
      const parent = await this.prisma.taxonomyTerm.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) throw new NotFoundException('Parent term not found');
      if (parent.type !== TermType.CATEGORY)
        throw new BadRequestException('Parent must be CATEGORY');
    }

    try {
      return await this.prisma.taxonomyTerm.update({
        where: { id },
        data: { ...dto, slug },
      });
    } catch (e: any) {
      if (e.code === 'P2002') {
        throw new BadRequestException(
          'Term with this type+slug already exists',
        );
      }
      throw e;
    }
  }
  async remove(id: string) {
    await this.ensure(id);

    const usedAsStatus = await this.prisma.libraryItem.count({
      where: { statusTermId: id },
    });
    const usedAsFacet = await this.prisma.itemTerm.count({
      where: { termId: id },
    });
    if (usedAsStatus || usedAsFacet) {
      throw new BadRequestException(
        'Term is used by items. Detach before delete',
      );
    }
    return this.prisma.taxonomyTerm.delete({ where: { id } });
  }

  private async ensure(id: string) {
    const ok = await this.prisma.taxonomyTerm.count({ where: { id } });
    if (!ok) throw new NotFoundException('Term not found');
  }
}
