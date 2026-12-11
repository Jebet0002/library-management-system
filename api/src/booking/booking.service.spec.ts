import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingService } from './booking.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BookingService', () => {
  let service: BookingService;
  const prismaMock = {
    space: { findUnique: vi.fn(), create: vi.fn(), findMany: vi.fn() },
    booking: {
      findFirst: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<BookingService>(BookingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('throws ConflictException when an overlapping booking exists', async () => {
    prismaMock.space.findUnique.mockResolvedValue({ id: 1, name: 'Study Room A' });
    prismaMock.booking.findFirst.mockResolvedValue({ id: 10 });

    await expect(
      service.create({
        userId: 1,
        spaceId: 1,
        date: '2026-12-15',
        startTime: '10:00',
        endTime: '11:30',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
