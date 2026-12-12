import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

const MAX_LIMIT = 100;

export interface FindBooksOptions {
  genreId?: number;
  search?: string;
  page: number;
  limit: number;
}

// Missing and duplicate records are handled by PrismaExceptionFilter.
@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    await this.assertGenreExists(dto.genreId);
    return this.prisma.book.create({ data: dto, include: { genre: true } });
  }

  async findAll(options: FindBooksOptions) {
    const page = Math.max(options.page, 1);
    const limit = Math.min(Math.max(options.limit, 1), MAX_LIMIT);
    const search = options.search?.trim();

    const where: Prisma.BookWhereInput = {};
    if (options.genreId !== undefined) {
      where.genreId = options.genreId;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [books, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: await this.addRatings(books),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }
    const onLoan = await this.prisma.borrowRequest.count({
      where: { bookId: id, status: BorrowStatus.APPROVED },
    });
    const [bookWithRating] = await this.addRatings([book]);
    return { ...bookWithRating, availableCopies: Math.max(book.totalCopies - onLoan, 0) };
  }

  async update(id: number, dto: UpdateBookDto) {
    if (dto.genreId !== undefined) {
      await this.assertGenreExists(dto.genreId);
    }
    return this.prisma.book.update({
      where: { id },
      data: dto,
      include: { genre: true },
    });
  }

  async remove(id: number) {
    const requestCount = await this.prisma.borrowRequest.count({ where: { bookId: id } });
    if (requestCount > 0) {
      throw new ConflictException(`Book ${id} has borrow requests and cannot be deleted`);
    }
    return this.prisma.book.delete({ where: { id } });
  }

  /** Adds each book's average rating (null without reviews) and review count. */
  private async addRatings<T extends { id: number }>(books: T[]) {
    const ratings = await this.prisma.review.groupBy({
      by: ['bookId'],
      where: { bookId: { in: books.map((book) => book.id) } },
      _avg: { rating: true },
      _count: true,
    });
    return books.map((book) => {
      const rating = ratings.find((row) => row.bookId === book.id);
      return {
        ...book,
        averageRating: rating?._avg.rating ?? null,
        reviewCount: rating?._count ?? 0,
      };
    });
  }

  private async assertGenreExists(id: number): Promise<void> {
    if (!(await this.prisma.genre.findUnique({ where: { id } }))) {
      throw new BadRequestException(`Genre ${id} does not exist`);
    }
  }
}
