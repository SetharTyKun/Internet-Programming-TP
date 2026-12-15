import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Booking } from '../generated/prisma/client.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Booking[]> {
    return this.prisma.booking.findMany({ orderBy: { createdAt: 'desc' } });
  }

  // C1: one transaction. The seats are added only if they fit, in ONE SQL statement:
  //   UPDATE "Event" SET booked = booked + n WHERE id = ? AND booked <= capacity - n
  // The database locks the row while it runs, so two students can never both pass the check.
  async create(eventId: number, dto: CreateBookingDto): Promise<Booking> {
    return this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) throw new NotFoundException(`Event ${eventId} not found`);

      const { count } = await tx.event.updateMany({
        where: { id: eventId, booked: { lte: event.capacity - dto.seats } },
        data: { booked: { increment: dto.seats } },
      });

      if (count === 0) {
        // Read the fresh number so the message is right even under load
        const fresh = await tx.event.findUnique({ where: { id: eventId } });
        const left = fresh ? fresh.capacity - fresh.booked : 0;
        throw new ConflictException(`Only ${left} seat(s) left`);
      }

      return tx.booking.create({
        data: { eventId, name: dto.name, email: dto.email, seats: dto.seats },
      });
    });
  }

  // C2: delete the booking and give its seats back, both or neither (array form).
  async remove(id: number): Promise<void> {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);

    await this.prisma.$transaction([
      this.prisma.booking.delete({ where: { id } }),
      this.prisma.event.update({
        where: { id: booking.eventId },
        data: { booked: { decrement: booking.seats } },
      }),
    ]);
  }
}