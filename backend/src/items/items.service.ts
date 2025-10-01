import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateItemDto } from './dto/update-item.dto';
import { MediaType } from '@prisma/client';
import { CreateItemDto } from './dto/create-item.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ItemsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateItemDto) {
    return this.prisma.libraryItem.create({ data: dto });
  }

  findAll(params?: {
    type?: MediaType;
    q?: string;
    statusTermId?: string;
    termIds?: string[];
  }) {
    const where: Prisma.LibraryItemWhereInput = {};
    if (params?.type) where.type = params.type;
    if (params?.q) where.title = { contains: params.q, mode: 'insensitive' };
    if (params?.statusTermId) where.statusTermId = params.statusTermId;
    if (params?.termIds && params.termIds.length > 0) {
      where.terms = { some: { termId: { in: params.termIds } } };
    }
    return this.prisma.libraryItem.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: { terms: { include: { term: true } }, notes: true },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.libraryItem.findUnique({
      where: { id },
      include: {
        notes: true,
        terms: { include: { term: true } },
        comicProgress: true,
      },
    });
    if (!item) throw new NotFoundException('Item not found');
    return item;
  }

  async update(id: string, dto: UpdateItemDto) {
    await this.ensureExists(id);
    return this.prisma.libraryItem.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    return this.prisma.libraryItem.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.libraryItem.count({ where: { id } });
    if (!exists) throw new NotFoundException('Item not found');
  }

  async findAllPaged(params: {
    type?: MediaType;
    q?: string;
    statusTermId?: string;
    termIds?: string[];
    filterMode?: 'any' | 'all';
    sort?: string;
    page: number;
    limit: number;
  }) {
    const where: Prisma.LibraryItemWhereInput = {};
    if (params.type) where.type = params.type;
    if (params.q) where.title = { contains: params.q, mode: 'insensitive' };
    if (params.statusTermId) where.statusTermId = params.statusTermId;

    // terms filter
    if (params.termIds?.length) {
      if ((params.filterMode || 'any') === 'all') {
        const andClauses = params.termIds.map((id) => ({
          terms: { some: { termId: id } },
        }));
        // merge with existing AND
        (where.AND as Prisma.LibraryItemWhereInput[] | undefined) = [
          ...((where.AND as any) || []),
          ...andClauses,
        ];
      } else {
        (where as any).terms = { some: { termId: { in: params.termIds } } };
      }
    }

    // sort
    let orderBy: Prisma.LibraryItemOrderByWithRelationInput = {
      updatedAt: 'desc',
    };
    const [field, dir] = (params.sort || '').split(':');
    const allowed: (keyof Prisma.LibraryItemOrderByWithRelationInput)[] = [
      'updatedAt',
      'title',
      'year',
      'rating',
    ];
    if (field && (allowed as string[]).includes(field)) {
      orderBy = { [field]: dir === 'asc' ? 'asc' : 'desc' } as any;
    }

    const page = Math.max(1, params.page || 1);
    const take = Math.max(1, Math.min(100, params.limit || 24));
    const skip = (page - 1) * take;

    const [total, items] = await this.prisma.$transaction([
      this.prisma.libraryItem.count({ where }),
      this.prisma.libraryItem.findMany({
        where,
        orderBy,
        skip,
        take,
        include: { terms: { include: { term: true } }, notes: true },
      }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit: take,
        pages: Math.max(1, Math.ceil(total / take)),
      },
    };
  }
}
