import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(userId: string, dto: CheckoutDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const cartItems = await tx.cartItem.findMany({
          where: { userId },
          include: { product: true },
        });

        if (cartItems.length === 0) {
          throw new BadRequestException('Savatingiz bo‘sh');
        }

        let totalAmount = 0;

        for (const item of cartItems) {
          if (!item.product.isActive) {
            throw new BadRequestException(
              `"${item.product.name}" mahsuloti hozir sotuvda emas`,
            );
          }
          if (item.product.stock < item.quantity) {
            throw new BadRequestException(
              `"${item.product.name}" mahsulotidan omborda yetarli miqdor yo‘q`,
            );
          }
          totalAmount += item.product.price * item.quantity;
        }

        const order = await tx.order.create({
          data: {
            userId,
            totalAmount,
            status: 'PENDING',
            shippingAddress: dto.shippingAddress,
            phone: dto.phone,
            paymentMethod: dto.paymentMethod ?? 'CASH',
            items: {
              create: cartItems.map((item) => ({
                productId: item.productId,
                vendorId: item.product.vendorId,
                quantity: item.quantity,
                price: item.product.price,
                status: 'PENDING',
              })),
            },
          },
          include: {
            items: {
              include: {
                product: {
                  select: { id: true, name: true },
                },
                vendor: {
                  select: { id: true, storeName: true },
                },
              },
            },
          },
        });

        await Promise.all([
          ...cartItems.map((item) =>
            tx.product.update({
              where: { id: item.productId },
              data: {
                stock: { decrement: item.quantity },
              },
            }),
          ),
          tx.cartItem.deleteMany({
            where: { userId },
          }),
        ]);

        return order;
      },
      {
        maxWait: 10000,
        timeout: 20000,
      },
    );
  }

  async findMyOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true },
            },
            vendor: {
              select: { id: true, storeName: true },
            },
          },
        },
      },
    });
  }

  async findOne(userId: string, role: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true },
            },
            vendor: {
              select: { id: true, storeName: true },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    if (role !== 'ADMIN' && order.userId !== userId) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    return order;
  }
  async findVendorOrders(userId: string, role: string) {
    if (role === 'ADMIN') {
      return this.prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, fullName: true, email: true, phone: true },
          },
          items: {
            include: {
              product: {
                select: { id: true, name: true, image: true },
              },
              vendor: {
                select: { id: true, storeName: true },
              },
            },
          },
        },
      });
    }

    const vendor = await this.prisma.vendor.findUnique({
      where: { userId },
    });

    if (!vendor) {
      throw new NotFoundException('Sizga biriktirilgan do‘kon topilmadi');
    }

    return this.prisma.order.findMany({
      where: {
        items: {
          some: { vendorId: vendor.id },
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        items: {
          where: { vendorId: vendor.id },
          include: {
            product: {
              select: { id: true, name: true, image: true },
            },
            vendor: {
              select: { id: true, storeName: true },
            },
          },
        },
      },
    });
  }

  async updateOrderStatus(
    orderId: string,
    userId: string,
    role: string,
    dto: UpdateOrderStatusDto,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    if (role !== 'ADMIN') {
      const vendor = await this.prisma.vendor.findUnique({
        where: { userId },
      });

      const hasVendorItem =
        vendor && order.items.some((item) => item.vendorId === vendor.id);

      if (!hasVendorItem) {
        throw new BadRequestException(
          'Bu buyurtma sizning do‘koningizga tegishli emas',
        );
      }
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: dto.status },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true },
            },
            vendor: {
              select: { id: true, storeName: true },
            },
          },
        },
      },
    });
  }
}