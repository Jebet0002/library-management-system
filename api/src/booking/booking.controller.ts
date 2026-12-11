import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateSpaceDto } from './dto/create-space.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller()
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post('spaces')
  createSpace(@Body() dto: CreateSpaceDto) {
    return this.bookingService.createSpace(dto);
  }

  @Get('spaces')
  findAllSpaces() {
    return this.bookingService.findAllSpaces();
  }

  @Post('bookings')
  createBooking(@Body() dto: CreateBookingDto) {
    return this.bookingService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  @Get('admin/bookings')
  findAllBookingsForAdmin() {
    return this.bookingService.findAllForAdmin();
  }
}
