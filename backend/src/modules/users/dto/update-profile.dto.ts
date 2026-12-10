import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Ism-familiya kamida 2 belgidan iborat bo‘lishi kerak' })
  fullName?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}