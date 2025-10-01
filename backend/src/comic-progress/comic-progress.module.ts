import { Module } from '@nestjs/common';
import { ComicProgressService } from './comic-progress.service';
import { ComicProgressController } from './comic-progress.controller';

@Module({
  controllers: [ComicProgressController],
  providers: [ComicProgressService],
})
export class ComicProgressModule {}
