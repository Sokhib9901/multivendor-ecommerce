import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateVendorDto {
  @IsString()
  @MinLength(2, { message: 'Do‘kon nomi kamida 2 belgidan iborat bo‘lishi kerak' })
  storeName!: string;

  @IsOptional()
  @IsString()
  description?: string;
}