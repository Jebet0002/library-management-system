import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Get all users
  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany();
  }

  // Create a new user (Patron or Librarian)
  async create(data: {
    email: string;
    name: string;
    role?: Role;
  }): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }
}