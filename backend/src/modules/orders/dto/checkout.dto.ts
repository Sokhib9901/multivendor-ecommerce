import { IsOptional, IsString, MinLength } from 'class-validator';

export class CheckoutDto {
  @IsString()
  @MinLength(4, { message: 'Yetkazib berish manzili kiritilishi shart' })
  shippingAddress!: string;

  @IsString()
  @MinLength(7, { message: 'Telefon raqam kiritilishi shart' })
  phone!: string;

  @IsOptional()
  @IsString()
  paymentMethod?: string;
}