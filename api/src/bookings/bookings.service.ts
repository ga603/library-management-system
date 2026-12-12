import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const INCLUDE = {
  space: true,
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.BookingInclude;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const { spaceId } = dto;
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);
    if (endTime <= startTime) {
      throw new BadRequestException('endTime must be after startTime');
    }
    if (startTime <= new Date()) {
      throw new BadRequestException('startTime must be in the future');
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the space until the transaction ends. Without this, two requests
      // at the same moment could both pass the check below.
      const spaces = await tx.$queryRaw<unknown[]>`
        SELECT id FROM "Space" WHERE id = ${spaceId} FOR UPDATE`;
      if (spaces.length === 0) {
        throw new BadRequestException(`Space ${spaceId} does not exist`);
      }

      // Two bookings overlap when each one starts before the other ends.
      const conflict = await tx.booking.findFirst({
        where: {
          spaceId,
          status: { not: BookingStatus.CANCELLED },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });
      if (conflict) {
        throw new ConflictException('This space is already booked for that time');
      }

      return tx.booking.create({
        data: { userId, spaceId, startTime, endTime },
        include: INCLUDE,
      });
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: INCLUDE,
      orderBy: { startTime: 'asc' },
    });
  }
}
