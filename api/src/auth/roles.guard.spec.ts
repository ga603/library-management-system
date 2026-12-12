import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { describe, expect, it } from '@jest/globals';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

class TestController {
  @Roles(Role.LIBRARIAN)
  librariansOnly() {}

  anyone() {}
}

function canActivate(method: keyof TestController, user?: { role: Role }): boolean {
  const context = {
    getHandler: () => TestController.prototype[method],
    getClass: () => TestController,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
  return new RolesGuard(new Reflector()).canActivate(context);
}

describe('RolesGuard', () => {
  it('allows a user with the required role', () => {
    expect(canActivate('librariansOnly', { role: Role.LIBRARIAN })).toBe(true);
  });

  it('blocks a user with a different role', () => {
    expect(canActivate('librariansOnly', { role: Role.PATRON })).toBe(false);
  });

  it('blocks a request without a user', () => {
    expect(canActivate('librariansOnly')).toBe(false);
  });

  it('allows any role when the route does not require one', () => {
    expect(canActivate('anyone', { role: Role.PATRON })).toBe(true);
  });
});
