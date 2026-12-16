import { Controller, Get } from '@nestjs/common';

import type { HealthResponseDto } from './dto';
import { HealthService } from './health.service';

// 배포 플랫폼이 서버와 DB 상태를 확인하는 용도
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  check(): Promise<HealthResponseDto> {
    return this.healthService.check();
  }
}
