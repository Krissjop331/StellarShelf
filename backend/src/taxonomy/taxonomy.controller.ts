import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TaxonomyService } from './taxonomy.service';
import { CreateTermDto } from './dto/create-term.dto';
import { UpdateTermDto } from './dto/update-term.dto';
import { TermType } from '@prisma/client';

@ApiTags('taxonomy')
@Controller('taxonomy')
export class TaxonomyController {
  constructor(private service: TaxonomyService) {}

  @Post()
  create(@Body() dto: CreateTermDto) {
    return this.service.create(dto);
  }

  @Get()
  list(
    @Query('type') type?: TermType,
    @Query('q') q?: string,
    @Query('parentId') parentId?: string,
  ) {
    return this.service.list({ type, q, parentId });
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.get(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTermDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
