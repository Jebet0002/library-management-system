import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GenresService {
  constructor(private prisma: PrismaService) {}

  private toSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  create(data: { name: string }) {
    return this.prisma.genre.create({
      data: {
        ...data,
        slug: this.toSlug(data.name),
      },
    });
  }

  findAll() {
    return this.prisma.genre.findMany({ include: { books: true } });
  }

  async findOne(id: number) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });
    if (!genre) throw new NotFoundException(`Genre with ID ${id} not found`);
    return genre;
  }

  async update(id: number, data: { name?: string }) {
    await this.findOne(id); // Ensures it exists
    const updateData: { name?: string; slug?: string } = { ...data };
    if (data.name) {
      updateData.slug = this.toSlug(data.name);
    }
    return this.prisma.genre.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Ensures it exists
    return this.prisma.genre.delete({ where: { id } });
  }
}