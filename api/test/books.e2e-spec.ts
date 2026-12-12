import { INestApplication } from '@nestjs/common';
import { Genre, Role } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createBook, createUser, startApp, TestUser } from './helpers';

describe('Books (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let genre: Genre;
  let patron: TestUser;
  let librarian: TestUser;

  beforeAll(async () => {
    ({ app, prisma } = await startApp());
    patron = await createUser(app);
    librarian = await createUser(app, Role.LIBRARIAN);
    for (const title of ['Dune', 'Emma', 'Kindred']) await createBook(prisma, title);
    genre = await prisma.genre.create({ data: { name: 'Mystery' } });
  });
  afterAll(() => app.close());

  const newBook = (isbn: string) => ({
    title: 'New Book',
    author: 'Someone',
    isbn,
    totalCopies: 2,
    genreId: genre.id,
  });

  it('searches by title or author, ignoring case', async () => {
    const { body } = await request(app.getHttpServer()).get('/books?search=dUnE').expect(200);
    expect(body.data.map((book: { title: string }) => book.title)).toEqual(['Dune']);
  });

  it('splits the books into pages', async () => {
    const { body } = await request(app.getHttpServer()).get('/books?page=2&limit=2').expect(200);
    expect(body.data).toHaveLength(1);
    expect(body.meta).toEqual({ total: 3, page: 2, limit: 2, totalPages: 2 });
  });

  it('only lets librarians create books', async () => {
    const server = app.getHttpServer();
    await request(server).post('/books').send(newBook('A')).expect(401);
    await request(server).post('/books').set(patron.auth).send(newBook('A')).expect(403);
    await request(server).post('/books').set(librarian.auth).send(newBook('A')).expect(201);
  });

  it('only lets librarians update and delete books', async () => {
    const server = app.getHttpServer();
    const { id } = await createBook(prisma, 'Temporary');
    await request(server).patch(`/books/${id}`).set(patron.auth).send({ title: 'X' }).expect(403);
    await request(server).delete(`/books/${id}`).set(patron.auth).expect(403);
    await request(server).patch(`/books/${id}`).set(librarian.auth).send({ title: 'X' }).expect(200);
    await request(server).delete(`/books/${id}`).set(librarian.auth).expect(200);
    await request(server).get(`/books/${id}`).expect(404);
  });

  it('rejects an invalid book', async () => {
    await request(app.getHttpServer())
      .post('/books')
      .set(librarian.auth)
      .send({ ...newBook('B'), title: '', totalCopies: 0 })
      .expect(400);
  });
});
