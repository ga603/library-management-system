import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_RATE_PER_DAY = 0.5;

// The status a request must have before it can change to each new status.
const REQUIRED_STATUS: Partial<Record<BorrowStatus, BorrowStatus>> = {
  APPROVED: BorrowStatus.PENDING,
  REJECTED: BorrowStatus.PENDING,
  RETURNED: BorrowStatus.APPROVED,
};

const INCLUDE = {
  book: { select: { id: true, title: true, author: true } },
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.BorrowRequestInclude;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Creates one request per book, so each has its own due date and fine. */
  async create(userId: number, { bookIds }: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    });
    const missing = bookIds.filter((id) => !books.some((book) => book.id === id));
    if (missing.length > 0) {
      throw new BadRequestException(
        `These books are not in the catalog: ${missing.join(', ')}`,
      );
    }

    const open = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: bookIds },
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED] },
      },
      include: INCLUDE,
    });
    if (open.length > 0) {
      const titles = open.map((request) => request.book.title).join(', ');
      throw new ConflictException(`You already requested or borrowed: ${titles}`);
    }

    // A transaction, so either every request is created or none are.
    return this.prisma.$transaction(
      bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({ data: { userId, bookId }, include: INCLUDE }),
      ),
    );
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: { status },
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }
    if (request.status !== REQUIRED_STATUS[dto.status]) {
      throw new ConflictException(
        `A ${request.status} request cannot be changed to ${dto.status}`,
      );
    }

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };
    if (dto.status === BorrowStatus.APPROVED) {
      data.dueDate = dto.dueDate ? new Date(dto.dueDate) : this.getDefaultDueDate();
    }
    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      if (returnDate > new Date()) {
        throw new BadRequestException('returnDate cannot be in the future');
      }
      data.returnDate = returnDate;
      // Approved requests always have a due date.
      data.fineAmount = calculateFine(request.dueDate!, returnDate, FINE_RATE_PER_DAY);
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.status === BorrowStatus.APPROVED) {
        await this.assertCopyAvailable(tx, request.bookId);
      }
      // Checking the old status again stops two librarians from both
      // processing the same request.
      const { count } = await tx.borrowRequest.updateMany({
        where: { id, status: request.status },
        data,
      });
      if (count === 0) {
        throw new ConflictException('This request was just changed by someone else');
      }
      return tx.borrowRequest.findUniqueOrThrow({ where: { id }, include: INCLUDE });
    });
  }

  private getDefaultDueDate(): Date {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_DAYS);
    return dueDate;
  }

  private async assertCopyAvailable(tx: Prisma.TransactionClient, bookId: number) {
    // Lock the book until the transaction ends, so two approvals at the same
    // moment can't both take the last copy.
    await tx.$queryRaw`SELECT id FROM "Book" WHERE id = ${bookId} FOR UPDATE`;
    const book = await tx.book.findUniqueOrThrow({ where: { id: bookId } });
    const onLoan = await tx.borrowRequest.count({
      where: { bookId, status: BorrowStatus.APPROVED },
    });
    if (onLoan >= book.totalCopies) {
      throw new ConflictException(`All copies of "${book.title}" are on loan`);
    }
  }
}
