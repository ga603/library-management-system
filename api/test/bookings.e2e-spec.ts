import { INestApplication } from '@nestjs/common';
import { Role, Space } from '@prisma/client';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createUser, daysFromNow, startApp, TestUser } from './helpers';

const DATE = daysFromNow(30).slice(0, 10);

describe('Bookings (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patron: TestUser;
  let librarian: TestUser;
  let room: Space;
  let otherRoom: Space;

  beforeAll(async () => {
    ({ app, prisma } = await startApp());
    patron = await createUser(app);
    librarian = await createUser(app, Role.LIBRARIAN);
    room = await prisma.space.create({ data: { name: 'Room' } });
    otherRoom = await prisma.space.create({ data: { name: 'Other room' } });
  });
  beforeEach(async () => {
    await prisma.booking.deleteMany();
  });
  afterAll(() => app.close());

  const book = (start: string, end: string, spaceId = room.id, user = patron) =>
    request(app.getHttpServer())
      .post('/bookings')
      .set(user.auth)
      .send({ spaceId, startTime: `${DATE}T${start}:00Z`, endTime: `${DATE}T${end}:00Z` });

  it.each([
    ['the same time', '10:00', '12:00'],
    ['a time overlapping the start', '09:00', '11:00'],
    ['a time overlapping the end', '11:00', '13:00'],
    ['a time inside it', '10:30', '11:30'],
    ['a time around it', '09:00', '13:00'],
  ])('rejects %s as an existing booking', async (_name, start, end) => {
    await book('10:00', '12:00').expect(201);
    await book(start, end).expect(409);
  });

  it('allows back-to-back bookings and other spaces', async () => {
    await book('10:00', '12:00').expect(201);
    await book('09:00', '10:00').expect(201);
    await book('12:00', '13:00').expect(201);
    await book('10:00', '12:00', otherRoom.id).expect(201);
  });

  it('accepts only one of several bookings made at the same moment', async () => {
    const responses = await Promise.all([1, 2, 3, 4].map(() => book('14:00', '15:00')));
    expect(responses.map((response) => response.status).sort()).toEqual([201, 409, 409, 409]);
  });

  it('rejects times that are in the past or the wrong way round', async () => {
    await book('12:00', '10:00').expect(400);
    await request(app.getHttpServer())
      .post('/bookings')
      .set(patron.auth)
      .send({ spaceId: room.id, startTime: daysFromNow(-2), endTime: daysFromNow(-1) })
      .expect(400);
  });

  it('frees the time when the owner cancels, and hides it from other patrons', async () => {
    const { body } = await book('10:00', '12:00').expect(201);
    const stranger = await createUser(app);
    const cancel = (user: TestUser) =>
      request(app.getHttpServer()).patch(`/bookings/${body.id}/cancel`).set(user.auth);

    await cancel(stranger).expect(404);
    await cancel(patron).expect(200);
    await book('10:00', '12:00', room.id, stranger).expect(201);
  });

  it('only lets librarians see every booking', async () => {
    await request(app.getHttpServer()).get('/bookings').expect(401);
    await request(app.getHttpServer()).get('/bookings').set(patron.auth).expect(403);
    await request(app.getHttpServer()).get('/bookings').set(librarian.auth).expect(200);
  });
});
