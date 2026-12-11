import { Injectable, NotFoundException } from '@nestjs/common';
import { Book, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

export interface FindBooksQuery {
  genreId?: string | number;
  search?: string;
  page?: string | number;
  limit?: string | number;
}

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: FindBooksQuery = {}): Promise<Book[]> {
    const where: Prisma.BookWhereInput = {};

    if (query.genreId !== undefined && query.genreId !== '') {
      const parsedGenreId = Number(query.genreId);
      if (!Number.isNaN(parsedGenreId)) {
        where.genreId = parsedGenreId;
      }
    }

    if (query.search && query.search.trim().length > 0) {
      const term = query.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
        { isbn: { contains: term, mode: 'insensitive' } },
      ];
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Number(query.limit) || 10);
    const skip = (page - 1) * limit;

    return this.prisma.book.findMany({
      where,
      skip,
      take: limit,
      orderBy: { id: 'asc' },
      include: { genre: true },
    });
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book #${id} not found`);
    }
    return book;
  }

  async create(data: CreateBookDto): Promise<Book> {
    return this.prisma.book.create({
      data: {
        title: data.title,
        author: data.author,
        isbn: data.isbn,
        totalCopies: data.totalCopies,
        availableCopies: data.availableCopies ?? data.totalCopies,
        genreId: data.genreId,
      },
      include: { genre: true },
    });
  }

  async update(id: number, data: UpdateBookDto): Promise<Book> {
    await this.findOne(id);
    return this.prisma.book.update({
      where: { id },
      data,
      include: { genre: true },
    });
  }

  async remove(id: number): Promise<Book> {
    await this.findOne(id);
    return this.prisma.book.delete({
      where: { id },
    });
  }
}
