import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { VendorsService } from './vendors.service.js';
import { CreateVendorDto } from './dto/create-vendor.dto.js';
import { UpdateVendorDto } from './dto/update-vendor.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthRequest extends Request {
  user: { id: string; email: string; role: string };
}

@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Get()
  findAll() {
    return this.vendorsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMyVendor(@Req() req: AuthRequest) {
    return this.vendorsService.getMyVendor(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req: AuthRequest, @Body() dto: CreateVendorDto) {
    return this.vendorsService.create(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  updateMyVendor(@Req() req: AuthRequest, @Body() dto: UpdateVendorDto) {
    return this.vendorsService.updateMyVendor(req.user.id, dto);
  }
}