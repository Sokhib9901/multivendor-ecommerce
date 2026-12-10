import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateCartItemDto {
  @Type(() => Number)
  @IsInt({ message: 'Miqdor butun son bo‘lishi kerak' })
  @Min(1, { message: 'Miqdor kamida 1 bo‘lishi kerak' })
  quantity!: number;
}