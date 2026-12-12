import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Starts the real app with an empty database, set up the same way as main.ts. */
export async function startApp() {
  // This function deletes all data, so refuse to use a real database.
  if (!process.env.DATABASE_URL?.endsWith('/library_test')) {
    throw new Error('The e2e tests must use the temporary test database');
  }
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = module.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(0); // any free port

  const prisma = app.get(PrismaService);
  await prisma.$transaction([
    prisma.review.deleteMany(),
    prisma.borrowRequest.deleteMany(),
    prisma.booking.deleteMany(),
    prisma.book.deleteMany(),
    prisma.genre.deleteMany(),
    prisma.space.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  return { app, prisma };
}

let userCount = 0;

/** Registers a user through the API and returns their login token. */
export async function createUser(app: INestApplication, role: Role = Role.PATRON) {
  userCount += 1;
  const email = `user${userCount}@example.com`;
  const response = await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email, name: `Reader${userCount} Surname`, password: 'password123' })
    .expect(201);

  // Registering only creates patrons, so change the role in the database.
  if (role !== Role.PATRON) {
    await app.get(PrismaService).user.update({ where: { email }, data: { role } });
  }
  return {
    id: response.body.user.id as number,
    email,
    auth: { Authorization: `Bearer ${response.body.accessToken}` },
  };
}

export type TestUser = Awaited<ReturnType<typeof createUser>>;

export function createBook(prisma: PrismaService, title: string, totalCopies = 1) {
  return prisma.book.create({
    data: {
      title,
      author: `${title} Author`,
      isbn: `TEST-${title}`,
      totalCopies,
      genre: { connectOrCreate: { where: { name: 'Fiction' }, create: { name: 'Fiction' } } },
    },
  });
}

/** An ISO date and time a number of days from now. Negative means the past. */
export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}
