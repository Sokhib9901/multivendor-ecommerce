import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { OrdersService } from './orders.service.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthRequest extends Request {
  user: { id: string; email: string; role: string };
}

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  checkout(@Req() req: AuthRequest, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(req.user.id, dto);
  }

  @Get()
  findMyOrders(@Req() req: AuthRequest) {
    return this.ordersService.findMyOrders(req.user.id);
  }

  @Get('vendor')
  @UseGuards(RolesGuard)
  @Roles('VENDOR', 'ADMIN')
  findVendorOrders(@Req() req: AuthRequest) {
    return this.ordersService.findVendorOrders(req.user.id, req.user.role);
  }

  @Get(':id')
  findOne(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.ordersService.findOne(req.user.id, req.user.role, id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('VENDOR', 'ADMIN')
  updateStatus(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(
      id,
      req.user.id,
      req.user.role,
      dto,
    );
  }
}