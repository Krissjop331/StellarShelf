import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { TermType } from '@prisma/client';
import { IsArray, IsOptional, IsString, IsUUID } from 'class-validator';

class AttachTermDto {
  @IsString()
  @IsUUID()
  termId!: string;
}

class BulkTermsDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsUUID(undefined, { each: true })
  termIds?: string[]; // можно пустой массив — снимет всё
} // only TAG/CATEGORY

class StatusDto {
  @IsString()
  @IsUUID()
  termId!: string;
}

@ApiTags('items-taxonomy')
@Controller('items')
export class ItemsTaxonomyController {
  constructor(private prisma: PrismaService) {}

  @Post(':id/terms')
  async attach(@Param('id') itemId: string, @Body() dto: AttachTermDto) {
    const [item, term] = await Promise.all([
      this.prisma.libraryItem.findUnique({ where: { id: itemId } }),
      this.prisma.taxonomyTerm.findUnique({ where: { id: dto.termId } }),
    ]);
    if (!item) throw new BadRequestException('Item not found');
    if (!term) throw new BadRequestException('Term not found');
    if (term.type === TermType.STATUS)
      throw new BadRequestException('Use /status endpoint for STATUS term');

    try {
      await this.prisma.itemTerm.create({
        data: { itemId, termId: dto.termId },
      });
    } catch (e: any) {
      if (e?.code !== 'P2002') throw e; // дубликат — считаем успехом
    }
    return { ok: true };
  }

  @Delete(':id/terms/:termId')
  async detach(@Param('id') itemId: string, @Param('termId') termId: string) {
    try {
      await this.prisma.itemTerm.delete({
        where: { itemId_termId: { itemId, termId } },
      });
    } catch (e: any) {
      if (e?.code !== 'P2025') throw e; // not found — ок
    }
    return { ok: true };
  }

  // replace all TAG/CATEGORY terms for item with provided set
  @Put(':id/terms')
  async replaceAll(@Param('id') itemId: string, @Body() dto: BulkTermsDto) {
    const item = await this.prisma.libraryItem.findUnique({
      where: { id: itemId },
    });
    if (!item) throw new BadRequestException('Item not found');

    // validate terms and exclude STATUS
    const terms = await this.prisma.taxonomyTerm.findMany({
      where: { id: { in: dto.termIds || [] } },
    });
    if (terms.some((t) => t.type === TermType.STATUS)) {
      throw new BadRequestException('STATUS terms are not allowed here');
    }

    await this.prisma.$transaction([
      this.prisma.itemTerm.deleteMany({ where: { itemId } }),
      this.prisma.itemTerm.createMany({
        data: (dto.termIds || []).map((termId) => ({ itemId, termId })),
        skipDuplicates: true,
      }),
    ]);

    return { ok: true };
  }

  @Post(':id/status')
  async setStatus(@Param('id') itemId: string, @Body() dto: StatusDto) {
    const term = await this.prisma.taxonomyTerm.findUnique({
      where: { id: dto.termId },
    });
    if (!term) throw new BadRequestException('Term not found');
    if (term.type !== TermType.STATUS)
      throw new BadRequestException('Term must be STATUS');

    await this.prisma.libraryItem.update({
      where: { id: itemId },
      data: { statusTermId: dto.termId },
    });
    return { ok: true };
  }

  @Delete(':id/status')
  async clearStatus(@Param('id') itemId: string) {
    await this.prisma.libraryItem.update({
      where: { id: itemId },
      data: { statusTermId: null },
    });
    return { ok: true };
  }
}
