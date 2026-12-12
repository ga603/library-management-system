import { ArgumentsHost, Catch, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

const ERRORS: Record<string, { statusCode: number; message: string }> = {
  P2002: {
    statusCode: HttpStatus.CONFLICT,
    message: 'A record with this value already exists',
  },
  P2025: { statusCode: HttpStatus.NOT_FOUND, message: 'Record not found' },
};

/** Turns common database errors into 404/409 responses instead of a 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost): void {
    const body = ERRORS[error.code];
    if (!body) {
      super.catch(error, host);
      return;
    }
    host.switchToHttp().getResponse<Response>().status(body.statusCode).json(body);
  }
}
