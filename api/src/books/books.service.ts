import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Book } from '@prisma/client';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  // Get all books in the library
  async findAll(): Promise<Book[]> {
    return this.prisma.book.findMany({
      include: { genre: true }, // Include genre details automatically
    });
  }

  // Create a new book
  async create(data: {
    title: string;
    author: string;
    isbn: string;
    totalCopies: number;
    genreId: number;
  }): Promise<Book> {
    return this.prisma.book.create({
      data: {
        ...data,
        availableCopies: data.totalCopies, // Set available copies equal to total initially
      },
    });
  }
}