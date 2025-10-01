import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ItemsModule } from './items/items.module';
import { ComicProgressModule } from './comic-progress/comic-progress.module';
import { NotesModule } from './notes/notes.module';
import { FilesModule } from './files/files.module';
import { TaxonomyModule } from './taxonomy/taxonomy.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ItemsModule,
    NotesModule,
    // TaxonomyModule,
    FilesModule,
    ComicProgressModule,
    TaxonomyModule,
  ],
})
export class AppModule {}
