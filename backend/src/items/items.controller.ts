import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { ApiTags } from '@nestjs/swagger';
import { MediaType } from '@prisma/client';

@ApiTags('items')
@Controller('items')
export class ItemsController {
  constructor(private readonly service: ItemsService) {}

  @Post() create(@Body() dto: CreateItemDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(
    @Query('type') type?: MediaType,
    @Query('q') q?: string,
    @Query('statusTermId') statusTermId?: string,
    @Query('termIds') termIdsCSV?: string,
    @Query('filterMode') filterMode: 'any' | 'all' = 'any',
    @Query('sort') sort: string = 'updatedAt:desc',
    @Query('page') page = '1',
    @Query('limit') limit = '24',
  ) {
    const termIds = termIdsCSV
      ?.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return this.service.findAllPaged({
      type,
      q,
      statusTermId,
      termIds,
      filterMode,
      sort,
      page: Number(page) || 1,
      limit: Math.max(1, Math.min(100, Number(limit) || 24)),
    });
  }

  @Get(':id') findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateItemDto) {
    return this.service.update(id, dto);
  }
  @Delete(':id') remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
