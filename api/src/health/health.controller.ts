import { Controller, Get } from '@nestjs/common';

// The hosting service calls this to check that the API is running. It doesn't
// use the database, so the checks don't keep the database awake.
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
