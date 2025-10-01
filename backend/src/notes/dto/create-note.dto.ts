import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateNoteDto {
  @IsString() itemId: string;
  @IsOptional() @IsString() @MaxLength(120) title?: string;
  @IsString() content: string; // markdown или json от WYSIWYG
}
