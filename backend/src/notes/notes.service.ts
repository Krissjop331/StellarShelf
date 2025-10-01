import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { MediaType } from '@prisma/client';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateNoteDto) {
    const item = await this.prisma.libraryItem.findUnique({
      where: { id: dto.itemId },
    });
    if (!item) throw new NotFoundException('Item not found');
    return this.prisma.note.create({
      data: { itemId: dto.itemId, title: dto.title, content: dto.content },
    });
  }

  findByItem(itemId: string) {
    return this.prisma.note.findMany({
      where: { itemId },
      include: { images: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  findAll(params: { q?: string; type?: MediaType }) {
    const where: any = {};
    if (params.q) {
      where.OR = [
        { title: { contains: params.q, mode: 'insensitive' } },
        { content: { contains: params.q, mode: 'insensitive' } },
      ];
    }
    if (params.type) where.item = { type: params.type };
    return this.prisma.note.findMany({
      where,
      include: { item: true, images: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async update(id: string, dto: UpdateNoteDto) {
    const note = await this.prisma.note.findUnique({ where: { id } });
    if (!note) throw new NotFoundException('Note not found');
    return this.prisma.note.update({
      where: { id },
      data: {
        title: dto.title ?? note.title,
        content: dto.content ?? note.content,
      },
    });
  }

  remove(id: string) {
    return this.prisma.note.delete({ where: { id } });
  }
  async addImage(noteId: string, url: string) {
    const note = await this.prisma.note.findUnique({ where: { id: noteId } });
    if (!note) throw new NotFoundException('Note not found');
    return this.prisma.noteImage.create({ data: { noteId, url } });
  }
  async removeImage(noteId: string, imageId: string) {
    const img = await this.prisma.noteImage.findUnique({
      where: { id: imageId },
    });
    if (!img || img.noteId !== noteId)
      throw new NotFoundException('Image not found');
    return this.prisma.noteImage.delete({ where: { id: imageId } });
  }
}
