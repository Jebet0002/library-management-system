import { Controller, Get, Post, Body } from '@nestjs/common';
import { BooksService } from './books.service';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  getAllBooks() {
    return this.booksService.findAll();
  }

  @Post()
  createBook(
    @Body()
    body: {
      title: string;
      author: string;
      isbn: string;
      totalCopies: number;
      genreId: number;
    },
  ) {
    return this.booksService.create(body);
  }
}