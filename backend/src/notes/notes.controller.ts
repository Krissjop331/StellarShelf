import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Patch,
  Query,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { ApiTags } from '@nestjs/swagger';
import { MediaType } from '@prisma/client';

class AddImageDto {
  url!: string;
}

@ApiTags('notes')
@Controller('notes')
export class NotesController {
  constructor(private service: NotesService) {}

  @Post() create(@Body() dto: CreateNoteDto) {
    return this.service.create(dto);
  }
  @Get() list(@Query('itemId') itemId: string) {
    return this.service.findByItem(itemId);
  }

  // NEW: list all notes with optional filters
  @Get('all')
  listAll(@Query('q') q?: string, @Query('type') type?: MediaType) {
    return this.service.findAll({ q, type });
  }

  // NEW: edit note
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateNoteDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id') remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
  @Post(':id/images') addImage(
    @Param('id') id: string,
    @Body() dto: AddImageDto,
  ) {
    return this.service.addImage(id, dto.url);
  }
  @Delete(':id/images/:imageId') removeImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
  ) {
    return this.service.removeImage(id, imageId);
  }
}
