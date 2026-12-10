import { IsIn, IsString } from 'class-validator';

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export class UpdateOrderStatusDto {
  @IsString()
  @IsIn(ORDER_STATUSES, {
    message:
      'Status quyidagilardan biri bo‘lishi kerak: PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED',
  })
  status!: OrderStatus;
}