import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { BooksController } from './books/books.controller';
import { BooksService } from './books/books.service';
import { GenresController } from './genres/genres.controller';
import { GenresService } from './genres/genres.service';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';
import { AuthModule } from './auth/auth.module';
import { BorrowModule } from './borrow/borrow.module';
import { BookingModule } from './booking/booking.module';

@Module({
  imports: [AuthModule, BorrowModule, BookingModule],
  controllers: [
    AppController,
    BooksController,
    GenresController,
    UsersController,
  ],
  providers: [
    AppService,
    PrismaService,
    BooksService,
    GenresService,
    UsersService,
  ],
})
export class AppModule {}
