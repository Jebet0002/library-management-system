import { Test, TestingModule } from '@nestjs/testing';
import { BorrowStatus } from '@prisma/client';
import { BorrowService } from './borrow.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BorrowService', () => {
  let service: BorrowService;
  const txMock = {
    book: {
      update: vi.fn(),
    },
    borrowRequest: {
      update: vi.fn(),
    },
  };
  const prismaMock = {
    user: { findUnique: vi.fn() },
    book: { findUnique: vi.fn(), update: vi.fn() },
    borrowRequest: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn((cb: (tx: typeof txMock) => unknown) => cb(txMock)),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<BorrowService>(BorrowService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('calculates fine using calculateFine when returned late', async () => {
    const dueDate = new Date('2026-12-01T00:00:00.000Z');
    const returnDate = new Date('2026-12-04T00:00:00.000Z'); // 3 days late * 10 = 30

    prismaMock.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      userId: 1,
      bookId: 2,
      status: BorrowStatus.BORROWED,
      dueDate,
      returnDate: null,
      fineAmount: 0,
      book: { id: 2, availableCopies: 1 },
    });
    txMock.book.update.mockResolvedValue({});
    txMock.borrowRequest.update.mockImplementation(async ({ data }) => ({
      id: 1,
      ...data,
    }));

    const updated = await service.updateStatus(1, {
      status: BorrowStatus.RETURNED,
      returnDate: returnDate.toISOString(),
    });

    expect(updated.fineAmount).toBe(30);
    expect(txMock.book.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { availableCopies: { increment: 1 } },
    });
  });
});
