import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateComicProgressDto {
  @IsString() itemId: string;
  @IsOptional() @IsInt() @Min(0) volume?: number;
  @IsOptional() @IsInt() @Min(0) chapter?: number;
  @IsOptional() @IsString() note?: string;
}
