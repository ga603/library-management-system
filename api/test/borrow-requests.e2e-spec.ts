import { INestApplication } from '@nestjs/common';
import { Role } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createBook, createUser, daysFromNow, startApp, TestUser } from './helpers';

describe('Borrow requests (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patron: TestUser;
  let librarian: TestUser;

  beforeAll(async () => {
    ({ app, prisma } = await startApp());
    patron = await createUser(app);
    librarian = await createUser(app, Role.LIBRARIAN);
  });
  afterAll(() => app.close());

  const borrow = (user: TestUser, ...bookIds: number[]) =>
    request(app.getHttpServer()).post('/borrow-requests').set(user.auth).send({ bookIds });

  const update = (id: number, data: object, user = librarian) =>
    request(app.getHttpServer()).patch(`/borrow-requests/${id}`).set(user.auth).send(data);

  it('creates one pending request for each book in the reading list', async () => {
    const first = await createBook(prisma, 'First');
    const second = await createBook(prisma, 'Second');
    const { body } = await borrow(patron, first.id, second.id).expect(201);

    expect(body).toHaveLength(2);
    expect(body[0]).toMatchObject({ status: 'PENDING', user: { id: patron.id } });
    await borrow(patron, first.id).expect(409); // already requested
  });

  it('stops patrons from listing or approving requests', async () => {
    const book = await createBook(prisma, 'Guarded');
    const { body } = await borrow(patron, book.id).expect(201);
    await request(app.getHttpServer()).get('/borrow-requests').set(patron.auth).expect(403);
    await update(body[0].id, { status: 'APPROVED' }, patron).expect(403);
  });

  it('charges nothing when a book is returned on time', async () => {
    const book = await createBook(prisma, 'On time');
    const { body } = await borrow(patron, book.id).expect(201);
    await update(body[0].id, { status: 'APPROVED' }).expect(200);
    const returned = await update(body[0].id, { status: 'RETURNED' }).expect(200);
    expect(Number(returned.body.fineAmount)).toBe(0);
  });

  it('charges 0.50 for each day late, counting part of a day as a full day', async () => {
    const book = await createBook(prisma, 'Late');
    const { body } = await borrow(patron, book.id).expect(201);
    await update(body[0].id, { status: 'APPROVED', dueDate: daysFromNow(-2.5) }).expect(200);
    const returned = await update(body[0].id, { status: 'RETURNED' }).expect(200);
    expect(Number(returned.body.fineAmount)).toBe(1.5);
  });

  it('only allows status changes in the right order', async () => {
    const book = await createBook(prisma, 'Order');
    const { body } = await borrow(patron, book.id).expect(201);
    await update(body[0].id, { status: 'RETURNED' }).expect(409);
    await update(body[0].id, { status: 'REJECTED' }).expect(200);
    await update(body[0].id, { status: 'APPROVED' }).expect(409);
  });

  it('never lends more copies than the library has, even at the same moment', async () => {
    const book = await createBook(prisma, 'Popular', 1);
    const ids: number[] = [];
    for (let i = 0; i < 3; i += 1) {
      const { body } = await borrow(await createUser(app), book.id).expect(201);
      ids.push(body[0].id);
    }
    const responses = await Promise.all(ids.map((id) => update(id, { status: 'APPROVED' })));
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409, 409]);
  });

  it('shows patrons only their own requests', async () => {
    const other = await createUser(app);
    const { body } = await request(app.getHttpServer())
      .get('/borrow-requests/mine')
      .set(other.auth)
      .expect(200);
    expect(body).toEqual([]);
  });
});
