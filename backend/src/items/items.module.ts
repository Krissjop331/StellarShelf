import { Module } from '@nestjs/common';
import { ItemsService } from './items.service';
import { ItemsController } from './items.controller';
import { ItemsTaxonomyController } from './items-taxonomy.controller';

@Module({
  controllers: [ItemsController, ItemsTaxonomyController],
  providers: [ItemsService],
})
export class ItemsModule {}
