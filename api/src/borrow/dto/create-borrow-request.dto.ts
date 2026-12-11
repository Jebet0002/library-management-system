import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsInt()
  @Min(1)
  userId: number;

  @IsInt()
  @Min(1)
  bookId: number;

  @IsOptional()
  @IsString()
  bookTitle?: string;

  @IsOptional()
  @IsString()
  bookAuthor?: string;

  @IsOptional()
  @IsString()
  dueDate?: string;
}
