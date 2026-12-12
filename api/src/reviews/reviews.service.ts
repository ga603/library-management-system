import { ForbiddenException, Injectable } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SaveReviewDto } from './dto/save-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findForBook(bookId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: { user: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    // Reviews are public, so only show the reviewer's first name.
    return reviews.map(({ id, rating, comment, updatedAt, user }) => ({
      id,
      rating,
      comment,
      updatedAt,
      reviewer: user.name.trim().split(/\s+/)[0],
    }));
  }

  /** The user's own review, and whether they are allowed to write one. */
  async findMine(userId: number, bookId: number) {
    const [review, canReview] = await Promise.all([
      this.prisma.review.findUnique({ where: { userId_bookId: { userId, bookId } } }),
      this.hasReturnedBook(userId, bookId),
    ]);
    return { review, canReview };
  }

  /** Creates the user's review, or replaces it if they already wrote one. */
  async save(userId: number, bookId: number, dto: SaveReviewDto) {
    if (!(await this.hasReturnedBook(userId, bookId))) {
      throw new ForbiddenException('You can review a book after you borrow and return it');
    }
    const data = { rating: dto.rating, comment: dto.comment?.trim() ?? '' };
    return this.prisma.review.upsert({
      where: { userId_bookId: { userId, bookId } },
      update: data,
      create: { ...data, userId, bookId },
    });
  }

  remove(userId: number, bookId: number) {
    return this.prisma.review.delete({ where: { userId_bookId: { userId, bookId } } });
  }

  private async hasReturnedBook(userId: number, bookId: number): Promise<boolean> {
    const request = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId, status: BorrowStatus.RETURNED },
    });
    return request !== null;
  }
}
