import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBorrowRequestDto) {
    const [user, book] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: dto.userId } }),
      this.prisma.book.findUnique({ where: { id: dto.bookId } }),
    ]);

    if (!user) {
      throw new NotFoundException(`User #${dto.userId} not found`);
    }

    if (!book) {
      throw new NotFoundException(`Book #${dto.bookId} not found`);
    }

    if (book.availableCopies <= 0) {
      throw new BadRequestException('No available copies for this book');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId: dto.userId,
        bookId: dto.bookId,
        bookTitle: dto.bookTitle ?? book.title,
        bookAuthor: dto.bookAuthor ?? book.author,
        status: BorrowStatus.REQUESTED,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      },
      include: {
        user: true,
        book: true,
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestDate: 'desc' },
      include: {
        user: true,
        book: true,
      },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowStatusDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!existing) {
      throw new NotFoundException(`BorrowRequest #${id} not found`);
    }

    const now = new Date();
    const isActivating =
      (dto.status === BorrowStatus.APPROVED ||
        dto.status === BorrowStatus.BORROWED) &&
      existing.status === BorrowStatus.REQUESTED;

    const isReturning =
      dto.status === BorrowStatus.RETURNED &&
      existing.status !== BorrowStatus.RETURNED;

    const effectiveDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : existing.dueDate ??
        (isActivating
          ? new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
          : null);

    let effectiveReturnDate = existing.returnDate;
    let fineAmount = existing.fineAmount;

    if (isReturning) {
      effectiveReturnDate = dto.returnDate ? new Date(dto.returnDate) : now;
      fineAmount = effectiveDueDate
        ? calculateFine(effectiveDueDate, effectiveReturnDate)
        : 0;
    }

    return this.prisma.$transaction(async (tx) => {
      if (isActivating) {
        if (existing.book.availableCopies <= 0) {
          throw new BadRequestException('No available copies left to issue');
        }
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      if (
        isReturning &&
        (existing.status === BorrowStatus.APPROVED ||
          existing.status === BorrowStatus.BORROWED ||
          existing.status === BorrowStatus.OVERDUE)
      ) {
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          dueDate: effectiveDueDate,
          returnDate: effectiveReturnDate,
          fineAmount,
        },
        include: {
          user: true,
          book: true,
        },
      });
    });
  }
}
