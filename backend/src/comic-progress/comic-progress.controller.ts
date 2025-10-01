import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ComicProgressService } from './comic-progress.service';
import { CreateComicProgressDto } from './dto/create-comic-progress.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('comic-progress')
@Controller('comic-progress')
export class ComicProgressController {
  constructor(private service: ComicProgressService) {}

  @Post() add(@Body() dto: CreateComicProgressDto) {
    return this.service.add(dto);
  }
  @Get() list(@Query('itemId') itemId: string) {
    return this.service.list(itemId);
  }
}
