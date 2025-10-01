import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { MediaType, TermType } from '@prisma/client';

export class CreateTermDto {
  @IsEnum(TermType)
  type!: TermType; // STATUS | TAG | CATEGORY

  @IsString()
  @MaxLength(64)
  name!: string;

  @IsOptional()
  @IsString()
  slug?: string; // если не передан — сгенерируем из name

  @IsOptional()
  @IsArray()
  media?: MediaType[]; // ограничить применимость термина по типу медиа

  @IsOptional()
  @IsString()
  parentId?: string; // только для CATEGORY
}
