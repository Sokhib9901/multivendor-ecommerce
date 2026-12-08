import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Email formati noto‘g‘ri' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'Parol kamida 6 belgidan iborat bo‘lishi kerak' })
  password!: string;

  @IsString()
  @MinLength(2, { message: 'Ism-familiya kamida 2 belgidan iborat bo‘lishi kerak' })
  fullName!: string;

  @IsOptional()
  @IsString()
  phone?: string;
}