import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma, Role } from '@prisma/client';
import { AuthUser } from '../auth/current-user.decorator';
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

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: INCLUDE,
      orderBy: { startTime: 'asc' },
    });
  }

  /** Patrons can cancel their own bookings. Librarians can cancel any. */
  async cancel(id: number, user: AuthUser) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    // Someone else's booking gets the same answer as a missing one, so the
    // response doesn't reveal which bookings exist.
    if (!booking || (booking.userId !== user.id && user.role !== Role.LIBRARIAN)) {
      throw new NotFoundException(`Booking ${id} not found`);
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException('This booking is already cancelled');
    }
    if (booking.startTime <= new Date()) {
      throw new ConflictException('This booking has already started');
    }
    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: INCLUDE,
    });
  }
}
