import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @MinLength(2, { message: 'Mahsulot nomi kamida 2 belgidan iborat bo‘lishi kerak' })
  name!: string;

  @IsString()
  @MinLength(2, { message: 'Tavsif kiritilishi shart' })
  description!: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Narx son bo‘lishi kerak' })
  @Min(0, { message: 'Narx manfiy bo‘lishi mumkin emas' })
  price!: number;

  @Type(() => Number)
  @IsInt({ message: 'Qoldiq butun son bo‘lishi kerak' })
  @Min(0, { message: 'Qoldiq manfiy bo‘lishi mumkin emas' })
  stock!: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10, {
    message: 'Bitta mahsulotga eng ko‘pi bilan 10 ta rasm qo‘shish mumkin',
  })
  images?: string[];

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}