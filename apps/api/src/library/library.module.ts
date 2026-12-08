import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';
import { BooksModule } from 'src/books/books.module';

import { LibraryController, LibraryEntryController } from './library.controller';
import { LibraryService } from './library.service';

@Module({
  imports: [AuthModule, BooksModule],
  controllers: [LibraryController, LibraryEntryController],
  providers: [LibraryService],
})
export class LibraryModule {}
