import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateVendorDto } from './dto/create-vendor.dto.js';
import { UpdateVendorDto } from './dto/update-vendor.dto.js';

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateVendorDto) {
    const existingByUser = await this.prisma.vendor.findUnique({
      where: { userId },
    });

    if (existingByUser) {
      throw new ConflictException('Sizda allaqachon do‘kon mavjud');
    }

    const existingByName = await this.prisma.vendor.findUnique({
      where: { storeName: dto.storeName },
    });

    if (existingByName) {
      throw new ConflictException('Bu do‘kon nomi allaqachon band');
    }

    return this.prisma.$transaction(async (tx) => {
      const vendor = await tx.vendor.create({
        data: {
          userId,
          storeName: dto.storeName,
          description: dto.description,
        },
      });

      const currentUser = await tx.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      if (currentUser && currentUser.role === 'CUSTOMER') {
        await tx.user.update({
          where: { id: userId },
          data: { role: 'VENDOR' },
        });
      }

      return vendor;
    });
  }

  async findAll() {
    return this.prisma.vendor.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
    });
  }

  async getMyVendor(userId: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new NotFoundException('Sizda hali do‘kon ochilmagan');
    }

    return vendor;
  }

  async updateMyVendor(userId: string, dto: UpdateVendorDto) {
    const vendor = await this.getMyVendor(userId);

    if (dto.storeName && dto.storeName !== vendor.storeName) {
      const nameTaken = await this.prisma.vendor.findUnique({
        where: { storeName: dto.storeName },
      });
      if (nameTaken) {
        throw new ConflictException('Bu do‘kon nomi allaqachon band');
      }
    }

    return this.prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        ...(dto.storeName !== undefined && { storeName: dto.storeName }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
    });
  }
}