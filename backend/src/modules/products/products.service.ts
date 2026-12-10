import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, role: string, dto: CreateProductDto) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new ForbiddenException(
        role === 'ADMIN'
          ? 'Admin uchun ham avval Vendor profili yaratilgan bo‘lishi kerak'
          : 'Mahsulot qo‘shish uchun avval do‘kon ochishingiz kerak',
      );
    }

    const imageList =
      dto.images && dto.images.length > 0
        ? dto.images
        : dto.image
          ? [dto.image]
          : [];

    return this.prisma.product.create({
      data: {
        vendorId: vendor.id,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        stock: dto.stock,
        image: dto.image ?? imageList[0] ?? null,
        category: dto.category,
        isActive: dto.isActive ?? true,
        ...(imageList.length > 0
          ? {
              images: {
                create: imageList.map((url, index) => ({
                  url,
                  sortOrder: index,
                })),
              },
            }
          : {}),
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        vendor: {
          select: { id: true, storeName: true, status: true },
        },
      },
    });
  }

  async findAll(search?: string, category?: string) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        ...(category ? { category } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        vendor: {
          select: { id: true, storeName: true, status: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        vendor: {
          select: { id: true, storeName: true, status: true },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    return product;
  }

  async update(
    id: string,
    userId: string,
    role: string,
    dto: UpdateProductDto,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { vendor: true },
    });

    if (!product) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    if (role !== 'ADMIN' && product.vendor.userId !== userId) {
      throw new ForbiddenException('Bu mahsulotni tahrirlash huquqingiz yo‘q');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.stock !== undefined && { stock: dto.stock }),
        ...(dto.image !== undefined && { image: dto.image }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        vendor: {
          select: { id: true, storeName: true, status: true },
        },
      },
    });
  }

  async remove(id: string, userId: string, role: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { vendor: true },
    });

    if (!product) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    if (role !== 'ADMIN' && product.vendor.userId !== userId) {
      throw new ForbiddenException('Bu mahsulotni o‘chirish huquqingiz yo‘q');
    }

    await this.prisma.product.delete({ where: { id } });
    return { message: 'Mahsulot o‘chirildi' };
  }
}