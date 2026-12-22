import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { memoryStorage } from 'multer';
import { RATE_LIMITS } from 'src/common/rate-limit';

import { UploadService } from './upload.service';
import { UploadProfileImageResponseDto } from './dto/upload-profile-image-response.dto';

@Controller('upload')
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @Post('profile-image')
  @Throttle({ default: RATE_LIMITS.uploadProfileImage })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async uploadProfileImage(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadProfileImageResponseDto> {
    if (!file) throw new BadRequestException('파일이 없습니다.');
    const url = await this.uploadService.uploadProfileImage(file);
    return { url };
  }
}
