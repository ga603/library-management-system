import { INestApplication } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createBook, createUser, startApp, TestUser } from './helpers';

describe('Reviews (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    ({ app, prisma } = await startApp());
  });
  afterAll(() => app.close());

  const review = (user: TestUser, bookId: number, data: object) =>
    request(app.getHttpServer()).put(`/books/${bookId}/reviews/mine`).set(user.auth).send(data);

  const addLoan = (user: TestUser, bookId: number, status: BorrowStatus) =>
    prisma.borrowRequest.create({ data: { userId: user.id, bookId, status } });

  it('only lets someone who returned the book review it', async () => {
    const book = await createBook(prisma, 'Reviewed');
    const reader = await createUser(app);
    await review(reader, book.id, { rating: 5 }).expect(403);

    const loan = await addLoan(reader, book.id, BorrowStatus.APPROVED);
    await review(reader, book.id, { rating: 5 }).expect(403);

    await prisma.borrowRequest.update({
      where: { id: loan.id },
      data: { status: BorrowStatus.RETURNED },
    });
    await review(reader, book.id, { rating: 5 }).expect(200);
  });

  it('keeps one review per person and averages the ratings', async () => {
    const book = await createBook(prisma, 'Averaged');
    const readers = [await createUser(app), await createUser(app)];
    for (const reader of readers) await addLoan(reader, book.id, BorrowStatus.RETURNED);

    await review(readers[0], book.id, { rating: 1 }).expect(200);
    await review(readers[0], book.id, { rating: 4, comment: 'Better the second time' }).expect(200);
    await review(readers[1], book.id, { rating: 5 }).expect(200);

    const { body } = await request(app.getHttpServer()).get(`/books/${book.id}`).expect(200);
    expect(body).toMatchObject({ averageRating: 4.5, reviewCount: 2 });
  });

  it('shows only the first name of reviewers', async () => {
    const book = await createBook(prisma, 'Private');
    const reader = await createUser(app);
    await addLoan(reader, book.id, BorrowStatus.RETURNED);
    await review(reader, book.id, { rating: 3 }).expect(200);

    const { body } = await request(app.getHttpServer()).get(`/books/${book.id}/reviews`).expect(200);
    expect(body[0].reviewer).toMatch(/^Reader\d+$/);
    expect(JSON.stringify(body)).not.toContain('@example.com');
  });

  it.each([0, 6, 2.5])('rejects a rating of %s', async (rating) => {
    const book = await createBook(prisma, `Rating ${rating}`);
    const reader = await createUser(app);
    await addLoan(reader, book.id, BorrowStatus.RETURNED);
    await review(reader, book.id, { rating }).expect(400);
  });
});
