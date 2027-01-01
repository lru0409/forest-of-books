import { Module } from '@nestjs/common';

import { AuthModule } from 'src/auth/auth.module';
import { PostsModule } from 'src/community/posts/posts.module';

import { BooksController } from './books.controller';
import { BookGenreService } from './book-genre.service';
import { BooksService } from './books.service';

@Module({
  imports: [AuthModule, PostsModule],
  controllers: [BooksController],
  providers: [BooksService, BookGenreService],
  exports: [BooksService, BookGenreService],
})
export class BooksModule {}
