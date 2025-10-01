import { PartialType } from '@nestjs/swagger';
import { CreateItemDto } from './create-item.dto';
import { IsInt, IsOptional, Max, Min, ValidateIf } from 'class-validator';

export class UpdateItemDto extends PartialType(CreateItemDto) {
  @IsOptional()
  @ValidateIf((_, v) => v !== null) // null допускаем для сброса оценки
  @IsInt()
  @Min(0)
  @Max(10)
  rating?: number | null;
}
