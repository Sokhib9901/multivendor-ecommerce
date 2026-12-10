import { IsInt, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AddToCartDto {
  @IsString()
  productId!: string;

  @Type(() => Number)
  @IsInt({ message: 'Miqdor butun son bo‘lishi kerak' })
  @Min(1, { message: 'Miqdor kamida 1 bo‘lishi kerak' })
  quantity!: number;
}